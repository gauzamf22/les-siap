import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoLockup } from "@/components/brand/logo";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { PendingStatus } from "@/features/auth/pending-status";
import { currentUser } from "@/lib/api/server";

export const metadata: Metadata = { title: "Status akun" };

export default async function MenungguPage() {
  const me = await currentUser();
  if (!me) redirect("/masuk");
  if (me.user.status === "active") redirect("/dashboard");
  return (
    <main className="min-h-dvh bg-paper">
      <header className="border-b border-line">
        <div className="container-x flex min-h-16 items-center justify-between">
          <Link href="/" aria-label="Beranda"><LogoLockup /></Link>
          <LogoutButton />
        </div>
      </header>
      <div className="container-x max-w-2xl py-12">
        <p className="mono-label">Langkah 3 dari 4</p>
        <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-bold">Tinggal satu centang dari admin.</h1>
        <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">
          Akun dibuat dengan aman. Admin memeriksa data pendaftaran sebelum membuka dashboard.
        </p>
        <div className="mt-8">
          <PendingStatus user={me.user} />
        </div>
        <p className="mt-6 text-[0.78rem] text-ink-soft">
          Salah memasukkan email? <Link href="/masuk" className="underline underline-offset-2">Masuk</Link> dengan akun lain, atau hubungi admin.
        </p>
      </div>
    </main>
  );
}
