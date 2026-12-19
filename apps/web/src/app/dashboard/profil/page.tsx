import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/api/server";
import { ProfileForms } from "@/features/dashboard/profile-forms";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { whatsappHref } from "@/content/contact";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilPage() {
  const me = await currentUser();
  if (!me) redirect("/masuk");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mono-label">Profil</p>
          <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Atur datamu.</h1>
          <p className="mt-2 text-[0.92rem] text-ink-soft">Nama dan target boleh berubah. Email dan username hanya bisa diubah admin.</p>
        </div>
        <LogoutButton />
      </div>
      <ProfileForms user={me.user} />
      <div className="rounded-2xl border border-line bg-surface p-4">
        <p className="text-[0.86rem] font-semibold">Lupa password atau kendala akun?</p>
        <p className="mt-0.5 text-[0.8rem] text-ink-soft">Admin bisa mengatur ulang password. Semua sesi lama akan keluar setelahnya.</p>
        <a href={whatsappHref()} target="_blank" rel="noreferrer noopener" className="mt-2 inline-flex text-[0.8rem] font-semibold text-brand-deep underline underline-offset-2">Hubungi admin Fikri</a>
      </div>
    </div>
  );
}
