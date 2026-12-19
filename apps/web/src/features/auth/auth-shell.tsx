import Link from "next/link";
import type { ReactNode } from "react";
import { LogoLockup } from "@/components/brand/logo";
import { KecaMascot } from "@/components/characters/keca";
import { WHATSAPP_NUMBER_DISPLAY, whatsappHref } from "@/content/contact";

export function AuthShell({ children, title, lead }: { children: ReactNode; title: string; lead: string }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[0.95fr_1.05fr]">
      <section className="relative hidden overflow-hidden bg-brand-deep p-10 text-paper lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="grid-paper absolute inset-0 opacity-10" />
        <div aria-hidden="true" className="absolute -left-20 bottom-0 size-80 rounded-full bg-lime/15 blur-3xl" />
        <Link href="/" className="relative inline-flex" aria-label="Kembali ke beranda">
          <span className="rounded-2xl bg-paper/95 p-2"><LogoLockup /></span>
        </Link>
        <div className="relative">
          <p className="font-mono text-[0.66rem] tracking-[0.2em] text-lime uppercase">Les SIAP UTBK</p>
          <h2 className="mt-4 max-w-md text-[clamp(2rem,3.6vw,3.2rem)] font-bold text-paper">Belajar yang nyantol, bukan cuma numpuk.</h2>
          <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-paper/75">
            629 soal berkunci. Setiap jawaban punya alasan. Mulai dari 10 soal gratis, lanjut saat sudah siap.
          </p>
          <div className="mt-8 flex items-end gap-4">
            <KecaMascot size={120} mood="happy" />
            <div className="mb-2 rounded-2xl rounded-bl-sm bg-paper/10 p-3 text-[0.82rem] leading-relaxed text-paper/85 backdrop-blur">
              “Satu soal dulu. Nanti kelihatan ritmenya.”
            </div>
          </div>
        </div>
        <p className="relative text-[0.74rem] text-paper/60">Admin Fikri · {WHATSAPP_NUMBER_DISPLAY}</p>
      </section>

      <section className="flex flex-col">
        <div className="flex items-center justify-between p-5 lg:hidden">
          <Link href="/" aria-label="Beranda"><LogoLockup /></Link>
          <a href={whatsappHref()} target="_blank" rel="noreferrer noopener" className="text-[0.78rem] font-semibold text-ink-soft">Butuh bantuan?</a>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10 sm:px-8">
          <h1 className="text-[clamp(2rem,4vw,2.7rem)] font-bold">{title}</h1>
          <p className="mt-2 text-[0.94rem] leading-relaxed text-ink-soft">{lead}</p>
          <div className="mt-7">{children}</div>
          <p className="mt-8 text-center text-[0.72rem] text-ink-soft">
            Dengan masuk, kamu setuju data dipakai untuk menjalankan akun belajar.{" "}
            <Link href="/#faq" className="underline underline-offset-2">Baca FAQ</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}
