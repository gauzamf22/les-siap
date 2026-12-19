import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/api/server";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { formatDate, formatDuration } from "@/lib/format";

export const metadata: Metadata = { title: "Riwayat" };

interface HistoryItem {
  id: string;
  chapterId: string | null;
  chapterTitle: string | null;
  chapterSubtest: string | null;
  status: "in_progress" | "submitted" | "expired";
  totalQuestions: number;
  correctCount: number | null;
  score: number | null;
  xpAwarded: number | null;
  startedAt: string;
  durationSeconds: number | null;
}

interface HistoryPayload {
  items: HistoryItem[];
  page: number;
  totalPages: number;
  total: number;
}

export default async function RiwayatPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page } = await searchParams;
  const current = Math.max(1, Number(page ?? "1") || 1);
  const data = await serverApi<HistoryPayload>(`/student/attempts?page=${current}`);
  if (!data) return <EmptyState title="Riwayat belum bisa dimuat" body="Coba muat ulang halaman ini." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mono-label">Riwayat</p>
          <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Jejak latihanmu.</h1>
          <p className="mt-2 text-[0.92rem] text-ink-soft">{data.total} latihan tersimpan. Klik pembahasan untuk membaca ulang alasan jawaban.</p>
        </div>
        <ButtonLink href="/dashboard/latihan" size="sm">Latihan baru</ButtonLink>
      </div>

      {data.items.length === 0 ? (
        <EmptyState title="Belum ada latihan" body="Mulai 12 soal pertama. Hasil dan pembahasan akan muncul di sini." action={<ButtonLink href="/dashboard/latihan" size="sm">Mulai latihan</ButtonLink>} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] text-left text-[0.84rem]">
              <thead className="bg-paper text-[0.64rem] uppercase tracking-[0.12em] text-ink-soft">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Tanggal</th>
                  <th scope="col" className="px-3 py-3 font-medium">Bab</th>
                  <th scope="col" className="px-3 py-3 font-medium">Status</th>
                  <th scope="col" className="px-3 py-3 font-medium">Benar</th>
                  <th scope="col" className="px-3 py-3 font-medium">Skor</th>
                  <th scope="col" className="px-3 py-3 font-medium">Durasi</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((item) => (
                  <tr key={item.id} className="hover:bg-lime/10">
                    <td className="px-5 py-3">{formatDate(item.startedAt)}</td>
                    <td className="px-3 py-3">
                      <p className="font-medium">{item.chapterTitle ?? "Campuran"}</p>
                      <p className="font-mono text-[0.62rem] text-ink-soft">{item.chapterSubtest ?? "PK/PM/PU"}</p>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={item.status === "in_progress" ? "amber" : item.status === "expired" ? "muted" : "lime"}>
                        {item.status === "in_progress" ? "Berjalan" : item.status === "expired" ? "Waktu habis" : "Selesai"}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 font-mono">{item.correctCount ?? "—"}/{item.totalQuestions}</td>
                    <td className="px-3 py-3 font-mono">{item.score ?? "—"}</td>
                    <td className="px-3 py-3 text-ink-soft">{formatDuration(item.durationSeconds)}</td>
                    <td className="px-5 py-3 text-right">
                      <Link href={`/dashboard/latihan/${item.id}${item.status === "in_progress" ? "" : "/hasil"}`} className="font-semibold text-brand-deep underline underline-offset-2">
                        {item.status === "in_progress" ? "Lanjutkan" : "Pembahasan"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data.totalPages > 1 ? (
        <nav aria-label="Halaman riwayat" className="flex items-center justify-between">
          <Link
            href={`/dashboard/riwayat?page=${Math.max(1, data.page - 1)}`}
            aria-disabled={data.page === 1}
            className={`rounded-full border border-line px-4 py-2 text-[0.8rem] font-semibold ${data.page === 1 ? "pointer-events-none opacity-40" : "hover:border-brand/40"}`}
          >
            Sebelumnya
          </Link>
          <span className="font-mono text-[0.72rem] text-ink-soft">HALAMAN {data.page} / {data.totalPages}</span>
          <Link
            href={`/dashboard/riwayat?page=${Math.min(data.totalPages, data.page + 1)}`}
            aria-disabled={data.page === data.totalPages}
            className={`rounded-full border border-line px-4 py-2 text-[0.8rem] font-semibold ${data.page === data.totalPages ? "pointer-events-none opacity-40" : "hover:border-brand/40"}`}
          >
            Berikutnya
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
