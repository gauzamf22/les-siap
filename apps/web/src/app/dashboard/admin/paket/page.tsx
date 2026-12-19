import type { Metadata } from "next";
import { ContentManager } from "@/features/admin/content-manager";

export const metadata: Metadata = { title: "Kelola paket" };

export default function AdminPackagesPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="mono-label">Admin · Paket</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Paket dan harga.</h1>
        <p className="mt-2 text-[0.92rem] text-ink-soft">Perubahan langsung tampil di landing setelah cache 60 detik. Pembayaran tetap lewat admin.</p>
      </div>
      <ContentManager entity="packages" />
    </div>
  );
}
