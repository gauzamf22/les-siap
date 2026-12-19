import type { Metadata } from "next";
import { ContentManager } from "@/features/admin/content-manager";

export const metadata: Metadata = { title: "Kelola testimoni" };

export default function AdminTestimonialsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="mono-label">Admin · Testimoni</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Cerita yang tampil.</h1>
        <p className="mt-2 text-[0.92rem] text-ink-soft">Gunakan foto asli hanya dengan izin. Foto dummy sebaiknya diberi keterangan di konten.</p>
      </div>
      <ContentManager entity="testimonials" />
    </div>
  );
}
