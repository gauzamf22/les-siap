# Arsitektur sistem

## Gambaran

```mermaid
flowchart LR
  U[Browser] -->|HTML, RSC, aset| W[Next.js 16 web]
  W -->|rewrite /api, cookie sesi| A[Fastify 5 API]
  A -->|Drizzle, prepared false| P[(Postgres 17)]
  A -->|RAG retrieval| K[(knowledge_chunks)]
  A -->|delapan model gratis| O[OVHcloud AI Endpoints]
  A -->|email verifikasi| R[Resend]
  A -->|audit dan sesi| P
```

- **Web** merender halaman dan memanggil API. Semua mutasi dari browser memakai `/api` relatif sehingga cookie sesi ikut.
- **API** memegang aturan bisnis, otorisasi, penilaian, dan audit. Tidak ada akses database dari browser.
- **Postgres** menyimpan pengguna, soal, percobaan, progres, paket, kelas, testimoni, pengumuman, audit, dan korpus chat.
- **OVHcloud AI Endpoints** menjawab chat Keca tanpa kunci API dengan rotasi delapan model. **Resend** mengirim email status akun.

## Pembagian tanggung jawab

| Lapisan | Tanggung jawab | Tidak boleh |
|---|---|---|
| `apps/web` | Render, navigasi, form, state UI, gate halaman | Menyimpan rahasia, menilai jawaban, mempercayai peran dari klien |
| `apps/api` | Autentikasi, otorisasi, validasi, penilaian, XP, audit, RAG | Merender HTML halaman |
| `packages/shared` | Skema Zod, tipe DTO, konstanta subtes, kanonikalisasi jawaban | Menyentuh database atau jaringan |
| `content` | Hasil ekstraksi modul, sumber seed | Dibaca langsung oleh web saat runtime |

## Alur integrasi utama

```mermaid
sequenceDiagram
  participant B as Browser
  participant W as Next.js
  participant A as Fastify
  participant D as Postgres
  B->>W: GET /dashboard
  W->>A: GET /api/auth/me (cookie diteruskan)
  A->>D: baca sesi dan pengguna
  A-->>W: user atau 401
  W-->>B: redirect /masuk atau render dashboard
  B->>W: POST /api/student/drills (cookie)
  W->>A: rewrite ke API
  A->>A: validasi Zod, requireActive
  A->>D: pilih 12 soal, buat attempt
  A-->>B: soal tanpa kunci dan tanpa pembahasan
```

## Prinsip yang dijaga

1. **Satu sumber kebenaran tipe.** `@lessiap/shared` dipakai web dan API; perubahan kontrak memecahkan typecheck keduanya.
2. **Jawaban tidak pernah bocor sebelum submit.** DTO publik soal tidak memuat `answerIndex`, `answerText`, atau `explanationHtml`.
3. **Otorisasi di API, bukan di UI.** Halaman admin boleh dirender, tetapi setiap endpoint admin memanggil `requireAdmin`.
4. **Sesi hanya di cookie HttpOnly.** Tidak ada token di localStorage atau URL.
5. **Mutasi wajib origin tepercaya.** Guard global menolak POST, PATCH, PUT, dan DELETE tanpa origin yang diizinkan.
6. **Semua waktu dinilai di server.** Timer latihan disimpan sebagai `expiresAt`, bukan dihitung di klien.
7. **Konten soal dari database.** Bank soal, trial, dan latihan membaca tabel `questions`, bukan file JSON saat runtime.

## Deployment

```mermaid
flowchart TB
  G[GitHub main] --> CI[CI: typecheck, lint, test, build, migrate, seed]
  CI --> DA[Workflow deploy API]
  CI --> DW[Workflow deploy web]
  DA --> VA[Vercel fungsi API]
  DW --> VW[Vercel Next.js]
  VA --> N[(Neon Postgres)]
  VW -->|API_INTERNAL_URL| VA
```

- API dibundel esbuild ke satu fungsi serverless `api/index.js`, lalu Vercel menyajikannya di `/api/*`.
- Web memakai `output: "standalone"` dan rewrite `/api/:path*` ke `API_INTERNAL_URL`.
- Migrasi dijalankan sebelum deploy API. Seed idempoten dijalankan sekali atau lewat workflow manual.
- Detail langkah ada di [deployment.md](deployment.md); variabel ada di [env.md](env.md).

## Dokumen terkait

- [backend.md](backend.md): modul, request lifecycle, skema data, endpoint, keamanan, chat RAG.
- [frontend.md](frontend.md): struktur App Router, fitur, komponen, data fetching, motion, pengujian.
- [design.md](design.md): token, tipografi, karakter, aturan gerak.
- [running.md](running.md): menjalankan lokal dan troubleshooting.
