# Sistem desain

## Warna

Token di `apps/web/src/app/globals.css` memakai `@theme` Tailwind v4:

| Token | Peran |
|---|---|
| `paper`, `surface` | Latar krem hangat dan kartu |
| `ink`, `ink-soft` | Teks utama dan teks sekunder |
| `line` | Garis kartu dan pemisah |
| `brand`, `brand-deep` | Hijau daun untuk aksi dan panel gelap |
| `lime` | Sorotan angka, XP, dan status benar |
| `amber` | Perhatian, prioritas bab, dan kesulitan tinggi |
| `danger` | Kesalahan dan timer rendah |

Tidak ada ungu, violet, atau biru sebagai warna utama. Warna subtes: PK `brand`, PM `lime`, PU `amber`.

## Tipografi

- Display: Bricolage Grotesque Variable.
- Body: Instrument Sans Variable.
- Angka dan label: Martian Mono Variable.
- Ukuran akar fluid `clamp(15px, 0.35vw + 14px, 17px)`.

## Bentuk

- Kartu radius 18px, satu border tipis, satu bayangan lembut.
- Kilau hanya pada kartu statistik hero dan kartu trial.
- Label kecil memakai `mono-label` dengan jarak huruf lebar.

## Gerak

- Intro 3D Three.js, sekali per sesi, bisa dilewati, punya poster bila WebGL gagal.
- Lenis dan GSAP ScrollTrigger hanya di landing.
- Motion React untuk akordeon, tab, dan kartu bertahap.
- Marquee dan ayunan foto tutor memakai CSS.
- `prefers-reduced-motion` mematikan parallax, marquee, ayunan, hitungan angka, dan intro 3D.

## Komponen

- UI dasar di `apps/web/src/components/ui`: tombol, badge, field, akordeon, stat, rich text, section.
- Merek di `components/brand/logo.tsx`; karakter di `components/characters`.
- Chat Keca dan tombol WhatsApp di `components/chat`.
- Fitur per halaman di `apps/web/src/features`: `landing`, `auth`, `trial`, `dashboard`, `admin`.

## Copy

Copy Indonesia tanpa tanda hubung di antara kata. Jalankan `pnpm check:copy` setiap kali mengubah copy di `apps/web/src/content`, `packages/shared/src/copy.ts`, atau `content/copy.json`.
