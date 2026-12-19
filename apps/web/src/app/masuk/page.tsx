import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/features/auth/auth-shell";
import { LoginForm } from "@/features/auth/login-form";
import { ApiWarmup } from "@/features/auth/api-warmup";
import { currentUser } from "@/lib/api/server";

export const metadata: Metadata = { title: "Masuk" };

export default async function MasukPage() {
  const me = await currentUser();
  if (me?.user.status === "active") redirect("/dashboard");
  if (me) redirect("/menunggu");
  return (
    <AuthShell title="Masuk lagi." lead="Lanjutkan latihan dan lihat progresmu. Kalau lupa password, hubungi admin Fikri.">
      <ApiWarmup />
      <LoginForm />
    </AuthShell>
  );
}
