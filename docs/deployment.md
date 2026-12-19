# Deployment

## Alamat aktif

| Layanan | URL |
|---|---|
| Web | https://les-siap-web.vercel.app |
| API | https://les-siap-api.vercel.app |
| Health | https://les-siap-api.vercel.app/api/health |
| Repositori | https://github.com/gauzamf22/les-siap |

## Topologi

- Web Next.js 16 di Vercel, root directory `apps/web`.
- API Fastify di Vercel, root directory `apps/api`, dibundel dengan esbuild ke satu fungsi.
- Database Postgres lewat Neon, migrasi memakai URL langsung.

## Urutan

1. Buat project API Vercel `les-siap-api`, lalu sambungkan store Neon `lessiap-db` dan hubungkan ke project API supaya `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, dan `POSTGRES_URL_NON_POOLING` masuk environment production dan preview.
2. Set environment API: `DATABASE_URL`, `DIRECT_URL` (URL tanpa pooling), `COOKIE_SECRET`, `CORS_ORIGIN`, dan tiga `SEED_*_PASSWORD` hanya saat seed awal.
3. Jalankan migrasi dan seed terhadap database produksi dari mesin lokal:

```bash
pnpm --filter @lessiap/api exec node --max-old-space-size=2048 --import tsx src/db/migrate.ts
pnpm --filter @lessiap/api exec node --max-old-space-size=2048 --import tsx src/scripts/seed.ts
```

4. Deploy API dengan `vercel --prod`. Periksa `https://<api>/api/health` menghasilkan `{"ok":true,"db":true}`.
5. Buat project web `les-siap-web`, root `apps/web`. Set `API_INTERNAL_URL` ke origin API dan `NEXT_PUBLIC_SITE_URL` ke origin web. Deploy.
6. Set `CORS_ORIGIN` di API ke origin web final, lalu deploy ulang API.
7. Smoke test: intro 3D, landing, `/coba` 10 soal, daftar akun, setujui dari admin, latihan 12 soal, pembahasan, peringkat, progres admin.

## Perintah build

- API: `pnpm build:vercel` menghasilkan `api/index.js` untuk `vercel.json`.
- Web: `pnpm build` dengan `output: "standalone"` dan rewrite `/api/*` ke `API_INTERNAL_URL`.

## Header keamanan web

`middleware.ts` menyusun nonce CSP per permintaan; `next.config.ts` menambahkan HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, dan frame deny.

## Catatan

- Jangan pernah menaruh token Vercel atau password seed di repo.
- Setelah seed pertama di produksi, hapus `SEED_*_PASSWORD` dari environment runtime bila tidak diperlukan.
- Bila deploy gagal karena token ditolak, catat pesan error CLI dan jangan mengarang URL.
