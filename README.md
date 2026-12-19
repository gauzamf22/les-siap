# Les SIAP UTBK

Halaman landing, latihan mandiri 629 soal berkunci, dan dashboard siswa serta admin untuk **Les SIAP UTBK 2027**.

**Belajar yang nyantol, bukan cuma numpuk.**

## Isi

- Intro 3D sekali per sesi dengan tombol lewati dan poster cadangan.
- Landing lengkap: hero, program, tabel subtes, tantangan, pilihan paket, jadwal, tutorial, foto tutor, testimoni, FAQ, dan CTA.
- Trial 10 soal gratis tanpa akun, punya timer, skor, kunci, dan pembahasan.
- Registrasi dengan persetujuan admin dulu, halaman status menunggu, login email atau username.
- Email otomatis saat pendaftaran masuk dan saat admin mengaktifkan akun (Resend).
- Dashboard siswa: ringkasan XP, streak, akurasi per subtes, latihan 12 soal per bab atau subtes, pembahasan tiap soal, riwayat, peringkat, jadwal, paket, profil.
- Dashboard admin: persetujuan pengguna, reset password, progres siswa, bank soal, paket, jadwal, testimoni, pengumuman.
- Chat Keca berbasis RAG yang menjawab dari modul dan data Les SIAP, memakai OVHcloud AI Endpoints gratis tanpa API key.

## Arsitektur

- [docs/architecture.md](docs/architecture.md): gambaran sistem, alur integrasi, prinsip, dan deployment.
- [docs/backend.md](docs/backend.md): struktur API, request lifecycle, sesi, skema data, endpoint, penilaian, keamanan, dan chat RAG.
- [docs/frontend.md](docs/frontend.md): struktur App Router, peta rute, gate autentikasi, data fetching, komponen reusable, dan integrasi.

Ringkasnya: Next.js merender halaman dan memanggil Fastify lewat rewrite `/api`; Fastify memegang otorisasi, penilaian, dan audit di atas Postgres. Tipe dan skema dibagi lewat `@lessiap/shared`.

## Tumpukan

- Web: Next.js 16 App Router, React 19, Tailwind v4, Three.js, Lenis, GSAP, Motion.
- API: Fastify 5, Drizzle ORM, Postgres 17, Zod, Argon2id.
- Bersama: `@lessiap/shared` untuk tipe, skema, dan aturan jawaban.
- Monorepo pnpm.

## Mulai cepat

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
# isi COOKIE_SECRET minimal 32 karakter dan SEED_*_PASSWORD
pnpm install
pnpm db:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Buka `http://localhost:3000`. API di `http://localhost:3001` dengan health check `http://localhost:3001/api/health`.

Panduan lengkap ada di [docs/running.md](docs/running.md), [docs/deployment.md](docs/deployment.md), dan [docs/env.md](docs/env.md).

## Akun seed

Password tidak ditulis di sini. Nilainya dari environment `SEED_*_PASSWORD`.

| Peran | Nama | Email | Username |
|---|---|---|---|
| Admin | Admin Les SIAP | `admin@lessiap.id` | `siap.root` |
| Siswa | Fikri | `fikri@lessiap.id` | `fikri.siap` |
| Siswa | Fadhil | `fadhil@lessiap.id` | `fadhil.siap` |

## Perintah

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | API dan web |
| `pnpm build` | Build semua paket |
| `pnpm typecheck` | Typecheck |
| `pnpm lint` | Typecheck dan lint |
| `pnpm test` | Unit test |
| `pnpm test:e2e` | Playwright |
| `pnpm db:up` / `db:down` | Postgres lokal |
| `pnpm db:migrate` / `db:seed` | Migrasi dan seed |
| `pnpm extract` | Ekstrak modul ke `content` |
| `pnpm check:copy` | Cek copy tanpa tanda hubung |

## Konten dan media

629 soal dan 53 paket berasal dari modul di root, diekstrak offline ke `content`. Foto tutor berasal dari modul. Foto testimoni adalah potret dummy dan bisa diganti; lihat [docs/credits.md](docs/credits.md). Chat Keca memakai rotasi delapan model OVHcloud AI Endpoints gratis.

## Keamanan

Lihat [SECURITY.md](SECURITY.md). Jangan pernah mengumpulkan `.env`, `.env.deploy`, atau password seed ke git.

## Lisensi

Kode proyek ini berlisensi [MIT](LICENSE).

Copyright (c) 2026 Les SIAP UTBK.

## Deployment

| Layanan | URL |
|---|---|
| Web | https://les-siap-web.vercel.app |
| API | https://les-siap-api.vercel.app |
| Health | https://les-siap-api.vercel.app/api/health |
| Repositori | https://github.com/gauzamf22/les-siap |

Keduanya terpasang di Vercel dengan database Neon. Browser memanggil `/api` pada origin web dan Next menulis ulang ke API, jadi cookie sesi tetap same site.

