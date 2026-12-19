import type { Metadata } from "next";
import { ContentManager } from "@/features/admin/content-manager";

export const metadata: Metadata = { title: "Kelola jadwal" };

export default function AdminClassesPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="mono-label">Admin · Jadwal</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Atur kelas.</h1>
        <p className="mt-2 text-[0.92rem] text-ink-soft">Waktu memakai zona Asia/Jakarta saat ditampilkan. Kelas mendatang muncul di dashboard siswa.</p>
      </div>
      <ContentManager entity="classes" />
    </div>
  );
}
