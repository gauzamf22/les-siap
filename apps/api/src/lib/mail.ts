import { env } from "../env.js";

interface MailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

async function sendMail(input: MailInput): Promise<boolean> {
  if (!env.RESEND_API_KEY) {
    console.info("email dilewati: RESEND_API_KEY belum diisi", input.subject);
    return false;
  }
  const to = env.MAIL_REDIRECT_TO || input.to;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error("email gagal", response.status, await response.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("email gagal", error);
    return false;
  }
}

const shell = (title: string, body: string) => `<!doctype html>
<html lang="id"><body style="margin:0;background:#fbf6e9;font-family:Arial,sans-serif;color:#123">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdf7;border:1px solid #d9ddc8;border-radius:16px">
<tr><td style="padding:28px 28px 8px"><p style="margin:0;font-size:12px;letter-spacing:2px;color:#0b3d2e">LES SIAP UTBK</p>
<h1 style="margin:8px 0 0;font-size:24px;line-height:1.25;color:#0b3d2e">${title}</h1></td></tr>
<tr><td style="padding:8px 28px 28px;font-size:15px;line-height:1.6">${body}</td></tr>
</table></td></tr></table></body></html>`;

export async function sendApprovalEmail(user: { name: string; email: string }): Promise<boolean> {
  const first = user.name.split(/\s+/)[0] || user.name;
  return sendMail({
    to: user.email,
    subject: "Akun Les SIAP UTBK sudah aktif",
    html: shell(
      `Halo ${first}, akunmu sudah aktif.`,
      `<p>Admin sudah memverifikasi akunmu. Sekarang kamu bisa masuk dan mulai latihan 12 soal per bab, melihat pembahasan tiap jawaban, dan memantau progres.</p>
<p><a href="https://les-siap.vercel.app/masuk" style="display:inline-block;background:#0b3d2e;color:#fbf6e9;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:bold">Masuk ke dashboard</a></p>
<p style="color:#556;font-size:13px">Kalau tombol tidak bekerja, buka halaman masuk di situs Les SIAP UTBK.</p>`,
    ),
    text: `Halo ${first}, akun Les SIAP UTBK kamu sudah aktif. Masuk lewat situs Les SIAP UTBK untuk mulai latihan.`,
  });
}

export async function sendPendingEmail(user: { name: string; email: string }): Promise<boolean> {
  const first = user.name.split(/\s+/)[0] || user.name;
  return sendMail({
    to: user.email,
    subject: "Pendaftaran Les SIAP UTBK diterima",
    html: shell(
      `Halo ${first}, pendaftaranmu sudah masuk.`,
      `<p>Admin akan memeriksa akunmu sebentar lagi. Kamu akan menerima email kedua saat akun sudah aktif dan dashboard bisa dibuka.</p>
<p style="color:#556;font-size:13px">Belum perlu melakukan apa pun. Kalau ada pertanyaan, balas email ini atau hubungi admin Fikri di WhatsApp.</p>`,
    ),
    text: `Halo ${first}, pendaftaran Les SIAP UTBK kamu sudah masuk. Kami akan mengirim email lagi setelah admin mengaktifkan akunmu.`,
  });
}
