import type { Metadata } from "next";
import { ContentManager } from "@/features/admin/content-manager";

export const metadata: Metadata = { title: "Kelola pengumuman" };

export default function AdminAnnouncementsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="mono-label">Admin · Pengumuman</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Kabar untuk siswa.</h1>
        <p className="mt-2 text-[0.92rem] text-ink-soft">Muncul di ringkasan siswa. Tulis singkat dan sertakan tanggal bila perlu.</p>
      </div>
      <ContentManager entity="announcements" />
    </div>
  );
}
