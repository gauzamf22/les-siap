# Arsitektur backend

## Struktur folder

```text
apps/api/
├─ api/index.js              entry serverless Vercel, membungkus build esbuild
├─ drizzle/                  SQL migrasi berurutan
├─ scripts/build-vercel.mjs  bundel esbuild ke api/index.js
├─ test/                     unit test Vitest
├─ drizzle.config.ts
├─ vercel.json
└─ src/
   ├─ app.ts                 buildApp: plugin, hook, error handler, registrasi modul
   ├─ server.ts              listen, graceful shutdown, hanya lokal
   ├─ env.ts                 validasi environment dengan Zod
   ├─ db/
   │  ├─ client.ts           pool postgres, max 3, prepare false
   │  ├─ schema.ts           tabel, enum, index, check
   │  └─ migrate.ts          runner migrasi SQL
   ├─ plugins/auth.ts        dekorasi request.user dan request.sessionId
   ├─ lib/
   │  ├─ auth.ts             Argon2id, token sesi, cookie, sliding expiry
   │  ├─ guards.ts           requireUser, requireActive, requireAdmin
   │  ├─ origin.ts           guard Origin untuk mutasi
   │  ├─ client-ip.ts        IP tepercaya untuk rate limit dan audit
   │  ├─ bot-guard.ts        blokir user agent bot pada mutasi
   │  ├─ rate.ts             parser aturan rate limit dari env
   │  ├─ errors.ts           AppError, parse Zod, helper 401/403/404/409
   │  ├─ audit.ts            tulis audit log, validasi IP
   │  ├─ sanitize.ts         sanitize-html untuk soal dan pembahasan
   │  ├─ scoring.ts          gradeAnswer dan computeXp
   │  ├─ trial-token.ts      HMAC token trial
   │  ├─ stats.ts            streak, akurasi, tanggal Jakarta
   │  ├─ mail.ts             email Resend, redirect pengujian
   │  └─ rag.ts, ovh.ts      retrieval dan rotasi model gratis
   ├─ modules/
   │  ├─ auth/routes.ts      register, login, logout, me, password
   │  ├─ public/routes.ts    landing, trial, trial submit, pengumuman, chat
   │  ├─ public/chat.ts      endpoint chat
   │  ├─ student/routes.ts   overview, leaderboard, riwayat, kelas, paket, profil
   │  ├─ student/drills.ts   buat, ambil, submit, review latihan
   │  └─ admin/*.ts          users, progress, questions, content, overview
   └─ scripts/seed.ts        seed idempoten
```

## Request lifecycle

```mermaid
flowchart TD
  R[Request] --> H[onRequest: bot guard, origin guard]
  H --> RL[rate limit global dan per route]
  RL --> C[preHandler auth: baca cookie, hash token, cek expiry]
  C --> V[Validasi Zod strict di route]
  V --> G{Guard}
  G -->|requireActive| S[Modul siswa]
  G -->|requireAdmin| A[Modul admin]
  G -->|publik| P[Modul publik]
  S --> D[(Drizzle query)]
  A --> D
  P --> D
  D --> E[DTO, sanitasi, redaksi jawaban]
  E --> X[Response JSON atau AppError]
```

Urutan plugin di `app.ts`:

1. `registerAuth` mendekorasi request dan membaca sesi.
2. Hook `onRequest`: blokir bot pada metode mutasi, lalu `assertOrigin`.
3. Helmet, CORS allowlist, rate limit global.
4. Route publik, auth, siswa, admin.
5. `setErrorHandler` memetakan `AppError` ke kode dan status.

## Autentikasi dan sesi

- Hash password Argon2id, memori 19456 KiB, 2 iterasi, paralelisme 1, minimal 10 karakter dengan huruf dan angka.
- Login menerima email atau username, selalu lowercase.
- Token sesi 32 byte acak base64url; database hanya menyimpan SHA256.
- Cookie `lessiap_session` di pengembangan, `__Host-lessiap_session` di produksi; `HttpOnly`, `Secure` di produksi, `SameSite=Lax`, `Path=/`.
- Sliding 7 hari, absolut 30 hari, maksimal 5 sesi per pengguna; sesi kedaluwarsa dibersihkan saat login.
- Pengguna `pending` boleh punya sesi untuk halaman `/menunggu`, tetapi semua route siswa dan admin memakai `requireActive` dan menolak 403.
- Ganti password dan reset oleh admin mencabut sesi lain. Perubahan status ke nonaktif juga menghapus semua sesi.

## Skema data

| Tabel | Isi | Kunci dan aturan |
|---|---|---|
| `users` | akun, peran, status, profil, XP | email unik, username unik, check admin harus aktif |
| `auth_sessions` | sesi | token hash unik, FK cascade, index user dan expiry |
| `packages` | empat paket | slug unik, harga dan sesi per bulan |
| `enrollments` | paket siswa | status, sesi terpakai, masa berlaku |
| `chapters` | 33 bab | id teks seperti PK01, subtes, prioritas |
| `questions` | 629 soal dan tambahan admin | jawaban dan pembahasan, check kunci pilihan ganda |
| `class_sessions` | kelas online dan offline | waktu, lokasi, tautan meeting privat |
| `attempts` | latihan | status, skor, XP, expiresAt |
| `attempt_items` | soal dalam latihan | unik attempt dan posisi, jawaban siswa |
| `testimonials` | testimoni | publikasi dan urutan |
| `announcements` | pengumuman | audiens all, students, admins |
| `knowledge_chunks` | korpus chat | hanya FAQ, bab, paket; tanpa kunci soal |
| `audit_log` | jejak admin | aktor, aksi, target, metadata, IP tervalidasi |

Migrasi berada di `apps/api/drizzle` dan dijalankan berurutan. Runner membaca `DIRECT_URL`, lalu `DATABASE_URL_UNPOOLED`, lalu `DATABASE_URL`, dan mendukung `DATABASE_SCHEMA` non public.

## Endpoint

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| GET | `/api/health` | publik | cek DB dan versi |
| GET | `/api/public/landing` | publik | paket, testimoni, kelas, statistik |
| GET | `/api/public/trial` | publik | 10 soal tanpa kunci dan token HMAC |
| POST | `/api/public/trial/submit` | publik | nilai trial dan kembalikan pembahasan |
| GET | `/api/public/announcements` | publik | pengumuman audiens all |
| POST | `/api/public/chat` | publik | chat RAG Keca |
| POST | `/api/auth/register` | publik | buat akun pending, kirim email |
| POST | `/api/auth/login` | publik | sesi baru, cek status |
| POST | `/api/auth/logout` | sesi | hapus sesi |
| GET | `/api/auth/me` | sesi | profil, paket, pengumuman |
| POST | `/api/auth/password` | sesi | ganti password dan cabut sesi lain |
| GET | `/api/student/overview` | aktif | XP, streak, akurasi, kelas, peringkat |
| GET | `/api/student/leaderboard` | aktif | minggu ini atau semua waktu |
| GET | `/api/student/attempts` | aktif | riwayat halaman |
| GET | `/api/student/classes` | aktif | kelas terjadwal |
| GET | `/api/student/package` | aktif | paket dan sesi |
| POST | `/api/student/drills` | aktif | buat latihan 12 soal |
| GET | `/api/student/drills/:id` | pemilik | soal tanpa kunci |
| POST | `/api/student/drills/:id/submit` | pemilik | nilai, XP, review |
| GET | `/api/student/drills/:id/review` | pemilik | kunci dan pembahasan |
| PATCH | `/api/student/profile` | aktif | ubah profil dan privasi peringkat |
| GET | `/api/admin/overview` | admin | ringkasan dan grafik 14 hari |
| GET/PATCH | `/api/admin/users` | admin | daftar, setujui, tolak, bekukan, peran |
| POST | `/api/admin/users/:id/password` | admin | reset password, cabut sesi |
| GET | `/api/admin/progress` | admin | agregat progres siswa |
| GET | `/api/admin/progress/:userId` | admin | detail siswa |
| GET/POST/PATCH/DELETE | `/api/admin/questions` | admin | bank soal dan validasi kunci |
| GET | `/api/admin/chapters` | admin | opsi bab |
| CRUD | `/api/admin/packages` | admin | paket |
| CRUD | `/api/admin/classes` | admin | kelas |
| CRUD | `/api/admin/testimonials` | admin | testimoni |
| CRUD | `/api/admin/announcements` | admin | pengumuman |
| GET | `/api/admin/audit` | admin | 100 audit terakhir |

Format error konsisten:

```json
{ "error": { "code": "VALIDATION", "message": "Ada isian yang perlu diperbaiki.", "fields": { "email": "Format email belum benar." } }, "requestId": "req-1" }
```

## Penilaian latihan

```mermaid
sequenceDiagram
  participant S as Siswa
  participant A as API
  participant D as Postgres
  S->>A: POST /student/drills {chapterId}
  A->>D: pilih 12 soal aktif acak
  A->>D: insert attempt dan 12 item
  A-->>S: DTO tanpa kunci, expiresAt
  S->>A: POST /submit {answers}
  A->>D: transaction, SELECT FOR UPDATE
  A->>A: gradeAnswer per item, computeXp
  A->>D: update item, attempt, users.xp
  A-->>S: review berisi kunci dan pembahasan
```

- Pilihan ganda benar bila indeks sama dan berada dalam rentang opsi.
- Isian benar bila `canonicalAnswer` sama dan tidak kosong.
- XP = 10 per benar + 20 bonus selesai.
- Submit setelah `expiresAt` ditambah toleransi 30 detik menyimpan attempt sebagai `expired` tanpa menilai jawaban telat dan tanpa XP.
- Attempt yang sudah dikumpulkan mengembalikan 409.

## Keamanan

- Origin guard global untuk semua mutasi; CORS allowlist eksplisit dengan credentials.
- Rate limit global dan per route; kunci memakai IP tepercaya dari socket atau header platform, bukan XFF sembarang.
- Bot guard memblokir user agent otomatis pada POST, PUT, PATCH, dan DELETE.
- Honeypot `website` pada registrasi; isian terisi berarti ditolak.
- Semua skema Zod memakai `.strict()`, HTML disaring `sanitize-html`.
- Audit log mencatat aksi admin; IP divalidasi sebelum masuk kolom `inet`.
- Perubahan keanggotaan admin memakai advisory lock agar tidak bisa mengosongkan admin.
- Pemeriksaan terakhir: aturan CSP di web, tidak ada rahasia di bundel klien, dan `pnpm check:secrets`.

## Chat RAG

1. `POST /api/public/chat` memvalidasi maksimal 12 pesan dan 1200 karakter per pesan.
2. `retrieve()` mencari `knowledge_chunks` dengan `plainto_tsquery` dan fallback ILIKE.
3. Korpus hanya berisi FAQ, ringkasan bab, dan paket; soal serta pembahasan tidak pernah dimasukkan.
4. `askOvh()` mencoba hingga empat model dari delapan model gratis, dengan cooldown saat 429 atau 402.
5. Bila model gagal, jawaban fallback hanya mengutip potongan korpus publik dan sumbernya.
6. Respons selalu menyertakan daftar sumber yang bisa ditampilkan di widget.

## Operasional

- Health check `GET /api/health` mengembalikan 503 bila database tidak terjangkau.
- Log Pino meredaksi cookie, authorization, password, dan hash.
- Graceful shutdown menutup Fastify lalu pool database.
- Serverless: `api/index.js` membungkus `buildApp` tanpa listen; `VERCEL` terdeteksi di health.
- Seed idempoten: upsert bab, soal, paket, kelas, testimoni, pengumuman, akun, dan dua attempt contoh.
