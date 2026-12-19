import type { Metadata } from "next";
import { UsersTable } from "@/features/admin/users-table";

export const metadata: Metadata = { title: "Pengguna" };

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status } = await searchParams;
  const active = status ?? "pending";
  return (
    <div className="space-y-5">
      <div>
        <p className="mono-label">Admin · Pengguna</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Kelola akses.</h1>
        <p className="mt-2 text-[0.92rem] text-ink-soft">Centang kolom verifikasi untuk mengaktifkan akun yang memang siswa Les SIAP. Bekukan yang melanggar atau atur ulang password bila perlu. Semua aksi tercatat.</p>
      </div>
      <UsersTable initialStatus={active} />
    </div>
  );
}
