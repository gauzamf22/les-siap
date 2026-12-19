import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/features/auth/auth-shell";
import { RegisterForm } from "@/features/auth/register-form";
import { currentUser } from "@/lib/api/server";

export const metadata: Metadata = { title: "Daftar" };

export default async function DaftarPage() {
  const me = await currentUser();
  if (me?.user.status === "active") redirect("/dashboard");
  if (me) redirect("/menunggu");
  return (
    <AuthShell title="Buat akun belajarmu." lead="Akun diverifikasi admin sebelum dashboard terbuka. Ini menjaga kelas tetap kecil dan tertib.">
      <RegisterForm />
    </AuthShell>
  );
}
