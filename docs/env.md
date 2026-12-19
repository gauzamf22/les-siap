# Environment variables

## API (`apps/api/.env`, Vercel API project)

| Variabel | Wajib | Cakupan | Keterangan |
|---|---|---|---|
| `NODE_ENV` | tidak | API | `development`, `test`, atau `production` |
| `PORT` | tidak | API | Default `3001` |
| `DATABASE_URL` | ya | API | URL Postgres runtime, pooled dengan `prepare: false` |
| `DIRECT_URL` | produksi | API | URL langsung untuk migrasi |
| `DATABASE_URL_UNPOOLED` | produksi | API | Alternatif `DIRECT_URL` |
| `DATABASE_SCHEMA` | tidak | API | Default `public` |
| `DATABASE_SSL` | tidak | API | `auto` mewajibkan SSL di produksi, `disable` untuk Postgres Docker lokal |
| `TRUST_PROXY` | tidak | API | `auto` hanya percaya header platform saat berjalan di Vercel, `true` atau `false` memaksa |
| `COOKIE_SECRET` | ya | API | Minimal 32 karakter, untuk HMAC token trial |
| `CORS_ORIGIN` | ya | API | Daftar origin dipisah koma, harus sama dengan origin web |
| `SESSION_TTL_DAYS` | tidak | API | Default `7` |
| `SESSION_ABSOLUTE_TTL_DAYS` | tidak | API | Default `30` |
| `RATE_LIMIT_LOGIN` | tidak | API | Default `10/15m` |
| `RATE_LIMIT_REGISTER` | tidak | API | Default `5/h` |
| `RATE_LIMIT_TRIAL` | tidak | API | Default `20/h` |
| `LOG_LEVEL` | tidak | API | Default `info` |
| `RESEND_API_KEY` | email | API | Kunci Resend untuk email verifikasi akun |
| `MAIL_FROM` | tidak | API | Pengirim email, default `Les SIAP UTBK <onboarding@resend.dev>` |
| `MAIL_REDIRECT_TO` | tidak | API | Alihkan semua email ke satu alamat saat pengujian |
| `CHAT_PROVIDER` | tidak | API | `ovh` atau `openai`, default `ovh` |
| `CHAT_API_URL` | tidak | API | Endpoint kompatibel OpenAI untuk fallback |
| `CHAT_API_KEY` | tidak | API | Kosong untuk mode gratis OVH |
| `CHAT_MODEL` | tidak | API | Model fallback OpenAI |
| `SEED_ADMIN_EMAIL` | tidak | API | Default `admin@lessiap.id` |
| `SEED_ADMIN_USERNAME` | tidak | API | Default `siap.root` |
| `SEED_ADMIN_PASSWORD` | seed | API | Hanya untuk seed, wajib di produksi |
| `SEED_FIKRI_EMAIL` / `_USERNAME` / `_PASSWORD` | seed | API | Akun siswa Fikri |
| `SEED_FADHIL_EMAIL` / `_USERNAME` / `_PASSWORD` | seed | API | Akun siswa Fadhil |

## Web (`apps/web/.env.local`, Vercel web project)

| Variabel | Wajib | Cakupan | Keterangan |
|---|---|---|---|
| `API_INTERNAL_URL` | ya | server | URL API untuk rewrite `/api` dan fetch server |
| `NEXT_PUBLIC_SITE_URL` | ya | publik | Origin web untuk metadata dan absolute URL |
| `NEXT_PUBLIC_API_BASE` | tidak | publik | Default `/api` |

Tidak ada rahasia di variabel `NEXT_PUBLIC_*`.

## Compose (`.env.compose`)

| Variabel | Keterangan |
|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Kredensial Postgres lokal |
| `POSTGRES_PORT` | Default `5437` |
| `API_PORT` | Default `3001` |
| `COOKIE_SECRET` | Minimal 32 karakter |
| `CORS_ORIGIN` | Origin web |

## Generate rahasia

```bash
openssl rand -base64 48
```

Aturan umum:

- Simpan `.env*` hanya di mesin lokal atau dashboard platform. Hanya file contoh yang masuk git.
- `SEED_*_PASSWORD` cukup dipakai saat seed pertama. Setelah itu boleh dihapus dari runtime bila tidak menjalankan seed lagi.
- Token Vercel hanya di `.env.deploy` lokal dan tidak pernah di-commit.
