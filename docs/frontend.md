# Arsitektur frontend

## Struktur App Router

```text
apps/web/src/
├─ app/
│  ├─ layout.tsx              font, metadata, provider
│  ├─ page.tsx                landing server component
│  ├─ globals.css             token Tailwind v4, grid, utilitas
│  ├─ coba/                   trial tanpa akun
│  ├─ masuk/ daftar/          autentikasi
│  ├─ menunggu/              status persetujuan admin
│  └─ dashboard/
│     ├─ layout.tsx           gate sesi dan status
│     ├─ page.tsx             ringkasan siswa atau admin
│     ├─ latihan/             pilih bab, runner, hasil
│     ├─ riwayat/ peringkat/ jadwal/ paket/ profil/
│     └─ admin/              pengguna, progres, soal, konten
├─ components/
│  ├─ ui/                     tombol, badge, field, akordeon, stat, rich text
│  ├─ brand/                  LogoMark dan LogoLockup
│  ├─ characters/             Keca, mata, maskot SVG
│  ├─ chat/                   widget Keca, tombol dan ikon WhatsApp
│  ├─ dashboard/              shell, heatmap, logout
│  └─ three/                  intro 3D dan poster
├─ features/
│  ├─ landing/                satu berkas per seksi landing
│  ├─ auth/                   form masuk, daftar, status pending
│  ├─ trial/                  lobby, runner, hasil trial
│  ├─ dashboard/              launcher, runner, review, profil
│  └─ admin/                  tabel pengguna, progres, soal, konten
├─ content/                   copy landing, fallback, kontak
├─ lib/
│  ├─ api/client.ts           fetch browser, ApiError
│  ├─ api/server.ts           fetch server dengan cookie
│  ├─ format.ts               tanggal, durasi, angka
│  └─ cn.ts                   penggabung kelas
└─ middleware.ts              nonce CSP per permintaan
```

Aturan pemisahan:

- `app/**` hanya menyusun halaman, metadata, dan pemanggilan server.
- `features/**` memiliki logika dan tampilan per domain.
- `components/ui/**` tidak tahu domain; semua prop generik dan dapat dipakai ulang.
- `components/brand`, `characters`, `chat`, `three` adalah visual lintas halaman.
- `lib` tidak menyimpan state; hanya fungsi murni dan klien HTTP.

## Peta rute

| Rute | Tipe | Gate | Isi |
|---|---|---|---|
| `/` | server | publik | landing dan intro 3D |
| `/coba` | server + client | publik | trial 10 soal |
| `/masuk`, `/daftar` | server + client | publik | autentikasi |
| `/menunggu` | server + client | sesi | status dan polling |
| `/dashboard` | server | aktif | ringkasan |
| `/dashboard/latihan` | server | aktif | pilih bab atau subtes |
| `/dashboard/latihan/[id]` | client | aktif | runner 12 soal |
| `/dashboard/latihan/[id]/hasil` | client | aktif | review dan alasan |
| `/dashboard/riwayat` | server | aktif | riwayat halaman |
| `/dashboard/peringkat` | server | aktif | papan peringkat |
| `/dashboard/jadwal` | server | aktif | kelas |
| `/dashboard/paket` | server | aktif | paket dan sesi |
| `/dashboard/profil` | server + client | aktif | profil dan password |
| `/dashboard/admin/pengguna` | client | admin | verifikasi dengan centang |
| `/dashboard/admin/progres` | client | admin | daftar progres |
| `/dashboard/admin/progres/[userId]` | server | admin | detail siswa |
| `/dashboard/admin/soal` | client | admin | bank soal |
| `/dashboard/admin/soal/baru`, `/[id]` | client | admin | editor soal |
| `/dashboard/admin/paket`, `jadwal`, `testimoni`, `pengumuman` | client | admin | pengelolaan konten |

## Gate autentikasi

```mermaid
flowchart TD
  R[/dashboard] --> L[layout server]
  L -->|tanpa cookie| M[/masuk]
  L -->|status pending, rejected, suspended| W[/menunggu]
  L -->|aktif| S[shell dan halaman]
  S -->|role admin| A[navigasi admin]
  S -->|role student| U[navigasi siswa]
```

- `dashboard/layout.tsx` memanggil `currentUser()` dari server helper; hasil null berarti redirect ke `/masuk`.
- Status bukan `active` diarahkan ke `/menunggu`. Halaman ini melakukan polling `/auth/me` tiap 15 detik dan langsung pindah ke dashboard saat admin mencentang verifikasi.
- Admin dan siswa memakai shell yang sama; menu admin hanya muncul untuk `role === "admin"`.
- Ini gate UX. Penegakan sebenarnya ada di API lewat `requireActive` dan `requireAdmin`.

## Data fetching

| Kebutuhan | Helper | Perilaku |
|---|---|---|
| Halaman server dengan sesi | `serverApi` | meneruskan cookie, `cache: "no-store"`, null saat 401 atau error |
| Landing publik | `serverPublic` | tanpa cookie, revalidate 60 detik, fallback ke `content/fallback.ts` |
| Aksi browser | `api.get/post/patch/del` | same origin `/api`, credentials, timeout 15 detik, melempar `ApiError` |
| Polling status | `api.get("/auth/me")` | interval 15 detik, berhenti saat komponen dilepas |

`next.config.ts` menulis ulang `/api/:path*` ke `API_INTERNAL_URL` sehingga browser tidak pernah memanggil API lintas origin dan cookie tetap same site.

## Form dan error

- `FormField` menampilkan label, hint, error, `aria-invalid`, dan `aria-describedby`.
- Tombol submit memakai state loading dan disabled selama request.
- `ApiError` membawa `code`, `message`, dan `fields`; form menampilkan pesan field dari API.
- Setiap route group punya empty state, error state, dan loading state; tidak ada halaman kosong tanpa jalan keluar.
- Registrasi memakai honeypot tersembunyi; bot yang mengisi form langsung ditolak API.

## Komponen UI yang dapat dipakai ulang

| Komponen | Varian atau prop penting |
|---|---|
| `Button`, `ButtonLink` | `primary`, `secondary`, `ghost`, `danger`; ukuran `sm`, `md`, `lg`; `loading` |
| `Badge` | `brand`, `lime`, `amber`, `danger`, `muted` |
| `FormField`, `Input`, `Select` | label, hint, error, atribut native |
| `Accordion` | satu panel terbuka, navigasi keyboard |
| `StatCard`, `ProgressBar` | label, nilai, aksen, animasi angka |
| `RichText` | sanitasi ganda, KaTeX tanpa trust |
| `EmptyState`, `Alert` | nada info, sukses, peringatan, bahaya |
| `DashboardShell` | sidebar desktop, drawer dan bottom nav mobile |
| `ChatWidget` | panel Keca, saran pertanyaan, sumber |
| `WhatsAppFloat` | tautan langsung ke admin Fikri |

## Desain dan gerak

- Token Tailwind v4 di `globals.css`: paper, surface, ink, line, brand, lime, amber, danger.
- Font: Bricolage Grotesque untuk display, Instrument Sans untuk body, Martian Mono untuk angka.
- Intro 3D dimuat dinamis hanya di klien, sekali per sesi, dengan tombol lewati dan poster cadangan.
- Lenis dan GSAP hanya di landing; Motion React untuk tab dan akordeon; CSS untuk marquee dan ayunan foto.
- `prefers-reduced-motion` mematikan parallax, marquee, ayunan, hitungan angka, dan intro 3D.

## Integrasi dengan backend

```mermaid
sequenceDiagram
  participant C as Komponen klien
  participant N as Next rewrite
  participant F as Fastify
  C->>N: fetch /api/student/drills (cookie HttpOnly)
  N->>F: teruskan ke API_INTERNAL_URL
  F-->>N: 200 DTO atau error JSON
  N-->>C: respons sama origin
  C->>C: ApiError atau update state
```

- Tipe DTO diimpor dari `@lessiap/shared`, bukan didefinisikan ulang.
- Server component memakai `serverApi`; komponen klien memakai `api`. Tidak ada fetch langsung ke origin API dari browser.
- Cookie tidak pernah dibaca JavaScript; semua keputusan sesi berasal dari `/auth/me` atau data server.
- Setelah mutasi penting, halaman memanggil `router.refresh()` atau `router.push()` agar data server segar.

## Pengujian

- Unit test API di `apps/api/test` mencakup kanonikalisasi, skor, token trial, guard, skema soal, hash sesi, dan batas sesi.
- E2E Playwright di `apps/web/e2e` mencakup intro, landing, trial, registrasi sampai persetujuan admin, latihan 12 soal, review, peringkat, dan admin progres.
- Proyek `chromium` dan `mobile` dijalankan dengan Chrome sistem melalui `channel: "chrome"`.
- Screenshot hasil uji disimpan di `docs/screenshots`.
