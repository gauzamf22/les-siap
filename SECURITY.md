# Keamanan

## Kontrol yang diterapkan

- **Password**: Argon2id (`@node-rs/argon2`), memori 19456 KiB, 2 iterasi, paralelisme 1. Minimal 10 karakter, wajib huruf dan angka.
- **Sesi**: token acak 32 byte, hanya hash SHA256 yang disimpan, cookie `HttpOnly` dan `SameSite=Lax`, `Secure` di produksi, umur geser 7 hari dan absolut 30 hari, maksimal 5 sesi per pengguna. Ganti password mengeluarkan sesi lain.
- **Otorisasi**: `requireUser`, `requireActive`, dan `requireAdmin` di setiap route. Akun `pending`, `rejected`, `suspended` ditolak `403 ACCOUNT_PENDING` pada semua route siswa dan admin. Resource siswa selalu memakai `request.user.id`.
- **Origin guard**: semua `POST`, `PUT`, `PATCH`, `DELETE` wajib `Origin` yang ada di `CORS_ORIGIN`; tanpa origin ditolak kecuali internal smoke.
- **Bot guard**: user agent otomatis diblokir pada metode mutasi. Registrasi juga memakai honeypot `website`; isian terisi langsung ditolak `403 BOT_BLOCKED`.
- **IP tepercaya**: rate limit dan audit memakai IP socket, atau header platform hanya saat berjalan di Vercel. `X-Forwarded-For` dari klien tidak dipercaya.
- **Audit tahan gagal**: IP divalidasi sebelum masuk kolom `inet`; perubahan keanggotaan admin memakai advisory lock agar tidak bisa mengosongkan admin.
- **Email verifikasi**: pendaftaran dan persetujuan mengirim email lewat Resend. Kunci hanya di server; `MAIL_REDIRECT_TO` mengalihkan email saat pengujian.
- **CORS**: allowlist eksplisit, `credentials: true`, tanpa wildcard.
- **Rate limit**: global 300 per menit, login 10 per 15 menit, register 5 per jam, trial 20 per jam, mulai latihan 30 per jam.
- **Validasi**: semua body dan query lewat Zod `strict()`. Kunci soal pilihan ganda dibatasi indeks opsi; isian wajib punya kunci.
- **XSS**: HTML soal dan pembahasan disaring `sanitize-html` di extractor dan di API. Hanya komponen `RichText` yang merender HTML.
- **Kepala HTTP**: Helmet, HSTS, `X-Content-Type-Options`, frame deny, Referrer-Policy, Permissions-Policy, dan CSP berbasis nonce di web.
- **Log dan error**: cookie dan authorization diredaksi; error tak dikenal mengembalikan pesan generik dengan `requestId`.
- **SQL**: Drizzle parameterized, tanpa string SQL dari input pengguna.
- **Rahasia**: `.env*` diabaikan git kecuali contoh; tidak ada rahasia di variabel `NEXT_PUBLIC_*`.
- **Audit**: persetujuan akun, perubahan peran, reset password, dan perubahan konten tercatat di `audit_log`.

## Keputusan produk

- Registrasi mengembalikan `409 EMAIL_TAKEN` untuk email terdaftar. Ini batasan sadar karena cohort tertutup dan pendaftaran melewati persetujuan admin.
- Belum ada payment gateway. Paket bersifat informasi dan pembayaran lewat admin Fikri di WhatsApp.

## Batas yang diketahui

- Tidak ada unggahan file, jadi tidak ada permukaan path traversal atau validasi tipe file.
- Server tidak mengambil URL dari pengguna, jadi tidak ada SSRF.
- Lupa password mandiri belum ada; reset dilakukan admin dengan password sementara dan semua sesi lama keluar.

## Melapor

Hubungi admin Fikri lewat WhatsApp `+62 881 0107 88911` untuk temuan keamanan. Jangan buka issue publik berisi detail eksploit.
