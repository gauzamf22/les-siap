# Menjalankan lokal

## Kebutuhan

- Node.js 22 atau lebih baru
- pnpm 10 (`corepack enable`)
- Docker Desktop untuk Postgres lokal

## Langkah cepat

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm install
pnpm db:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Buka `http://localhost:3000`. API di `http://localhost:3001`, cek `http://localhost:3001/api/health`.

`apps/api/.env` dan `apps/web/.env.local` tidak ikut ke git. Isi `COOKIE_SECRET` minimal 32 karakter dan tiga password seed sebelum `pnpm db:seed`.

## Isi seed

- 33 bab dan 629 soal berkunci dari modul, termasuk pembahasan terenkripsi.
- Empat paket, enam kelas, enam testimoni, dua pengumuman.
- Akun admin `admin@lessiap.id` dengan username `siap.root`.
- Akun siswa `fikri@lessiap.id` dengan username `fikri.siap`, paket Online Privat.
- Akun siswa `fadhil@lessiap.id` dengan username `fadhil.siap`, paket Offline Privat.

Password tidak ditulis di repo. Nilainya berasal dari `SEED_ADMIN_PASSWORD`, `SEED_FIKRI_PASSWORD`, dan `SEED_FADHIL_PASSWORD` di `apps/api/.env`.

## Skrip root

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | API dan web bersamaan |
| `pnpm build` | Build semua paket |
| `pnpm typecheck` | Typecheck semua paket |
| `pnpm lint` | Typecheck dan lint |
| `pnpm test` | Unit test |
| `pnpm test:e2e` | Playwright |
| `pnpm db:up` / `pnpm db:down` | Postgres lokal |
| `pnpm db:migrate` | Terapkan migrasi |
| `pnpm db:seed` | Seed idempoten |
| `pnpm extract` | Regenerasi `content/*.json` dari modul |
| `pnpm check:copy` | Tolak tanda hubung di antara kata pada copy |

## Docker penuh

`docker compose up --build` menjalankan Postgres dan API. Setelah API sehat, jalankan `pnpm --filter @lessiap/web dev`.

## Kendala umum

- **Port 5437 atau 3001 sudah terpakai.** Ubah `POSTGRES_PORT` atau `API_PORT` di `.env.compose` atau hentikan proses lama.
- **Migrasi gagal.** Pastikan `pnpm db:up` sehat lalu ulangi `pnpm db:migrate`. Migrasi membaca `DIRECT_URL`, lalu `DATABASE_URL_UNPOOLED`, lalu `DATABASE_URL`.
- **Seed gagal di produksi.** Tiga password seed wajib lewat environment.
- **Docker di Windows.** Aktifkan WSL 2 backend dan pastikan drive proyek ikut di-share.
- **Ganti password seed.** Ubah variabel `SEED_*_PASSWORD`, jalankan ulang `pnpm db:seed`, lalu masuk dengan password baru.
- **Lupa `COOKIE_SECRET`.** Generate dengan `openssl rand -base64 48`.
