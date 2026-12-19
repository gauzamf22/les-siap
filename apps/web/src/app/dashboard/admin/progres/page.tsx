import type { Metadata } from "next";
import { ProgressTable } from "@/features/admin/progress-table";

export const metadata: Metadata = { title: "Progres siswa" };

export default function AdminProgressPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="mono-label">Admin · Progres</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Lihat siapa yang perlu dibantu.</h1>
        <p className="mt-2 text-[0.92rem] text-ink-soft">Akurasi per subtes membantu menentukan sesi berikutnya. Klik nama untuk detail.</p>
      </div>
      <ProgressTable />
    </div>
  );
}
