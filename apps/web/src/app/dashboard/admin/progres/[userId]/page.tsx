import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/api/server";
import { Badge } from "@/components/ui/badge";
import { ProgressBar, StatCard } from "@/components/ui/stat";
import { EmptyState } from "@/components/ui/section";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Detail progres" };

interface Detail {
  student: {
    id: string;
    name: string;
    email: string;
    status: string;
    school: string | null;
    targetCampus: string | null;
    targetMajor: string | null;
    xp: number;
    createdAt: string;
  };
  enrollment: {
    packageName: string;
    sessionsPerMonth: number;
    minutesPerSession: number;
    sessionsUsed: number;
    expiresAt: string | null;
    status: string;
  } | null;
  stats: { attempts: number; accuracy: number; streak: number; lastActiveAt: string | null };
  perSubtest: Array<{ subtest: string; accuracy: number; answered: number }>;
  recentAttempts: Array<{ id: string; status: string; chapterId: string | null; correctCount: number | null; totalQuestions: number; score: number | null; startedAt: string }>;
  classes: Array<{ id: string; title: string; mode: string; startsAt: string; location: string | null }>;
}

export default async function AdminProgressDetailPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const data = await serverApi<Detail>(`/admin/progress/${userId}`);
  if (!data) return <EmptyState title="Detail tidak ditemukan" body="Siswa ini mungkin sudah dihapus atau server sedang sibuk." />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link href="/dashboard/admin/progres" className="text-[0.76rem] font-semibold text-ink-soft hover:text-ink">← Semua progres</Link>
          <h1 className="mt-2 text-[clamp(1.8rem,4vw,2.6rem)] font-bold">{data.student.name}</h1>
          <p className="mt-1 text-[0.86rem] text-ink-soft">{data.student.email} · {data.student.school ?? "Sekolah belum diisi"}</p>
        </div>
        <Badge tone={data.student.status === "active" ? "lime" : "muted"}>{data.student.status}</Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="XP" value={data.student.xp} accent="brand" />
        <StatCard label="Latihan" value={data.stats.attempts} accent="lime" />
        <StatCard label="Akurasi" value={`${data.stats.accuracy}%`} accent="amber" />
        <StatCard label="Streak" value={`${data.stats.streak} hari`} accent="brand" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="card p-5">
          <h2 className="font-display text-lg font-semibold">Akurasi per subtes</h2>
          <div className="mt-4 space-y-3">
            {data.perSubtest.map((row) => <ProgressBar key={row.subtest} value={row.accuracy} label={`${row.subtest} · ${row.answered} soal`} />)}
          </div>
          <dl className="mt-5 grid gap-3 border-t border-line pt-4 text-[0.82rem] sm:grid-cols-2">
            <div><dt className="mono-label">Target kampus</dt><dd className="mt-1">{data.student.targetCampus ?? "—"}</dd></div>
            <div><dt className="mono-label">Target jurusan</dt><dd className="mt-1">{data.student.targetMajor ?? "—"}</dd></div>
            <div><dt className="mono-label">Terakhir aktif</dt><dd className="mt-1">{data.stats.lastActiveAt ? formatDate(data.stats.lastActiveAt) : "Belum ada"}</dd></div>
            <div><dt className="mono-label">Terdaftar</dt><dd className="mt-1">{formatDate(data.student.createdAt)}</dd></div>
          </dl>
        </section>

        <section className="card p-5">
          <h2 className="font-display text-lg font-semibold">Paket</h2>
          {data.enrollment ? (
            <div className="mt-3 space-y-2 text-[0.84rem]">
              <p className="font-display text-xl font-semibold">{data.enrollment.packageName}</p>
              <p className="text-ink-soft">{data.enrollment.minutesPerSession} menit per sesi · {data.enrollment.sessionsPerMonth} sesi per bulan</p>
              <ProgressBar value={Math.min(100, Math.round((data.enrollment.sessionsUsed / Math.max(1, data.enrollment.sessionsPerMonth)) * 100))} label={`Sesi ${data.enrollment.sessionsUsed}/${data.enrollment.sessionsPerMonth}`} />
              <p className="text-ink-soft">Berakhir: {data.enrollment.expiresAt ? formatDate(data.enrollment.expiresAt) : "—"}</p>
            </div>
          ) : <p className="mt-3 text-[0.84rem] text-ink-soft">Belum ada paket aktif.</p>}

          <h3 className="mt-5 font-display text-base font-semibold">Kelas terdekat</h3>
          {data.classes.length === 0 ? <p className="mt-2 text-[0.8rem] text-ink-soft">Belum ada kelas.</p> : (
            <ul className="mt-2 divide-y divide-line">
              {data.classes.map((item) => (
                <li key={item.id} className="py-2 text-[0.8rem]">
                  <p className="font-medium">{item.title}</p>
                  <p className="text-[0.72rem] text-ink-soft">{formatDate(item.startsAt)} · {item.mode}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-line px-5 py-4"><h2 className="font-display text-lg font-semibold">Latihan terakhir</h2></div>
        {data.recentAttempts.length === 0 ? (
          <p className="px-5 py-6 text-[0.84rem] text-ink-soft">Siswa ini belum menyelesaikan latihan.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-[0.82rem]">
              <thead className="bg-paper text-[0.6rem] uppercase tracking-[0.12em] text-ink-soft">
                <tr><th scope="col" className="px-5 py-2.5 font-medium">Tanggal</th><th scope="col" className="px-3 py-2.5 font-medium">Bab</th><th scope="col" className="px-3 py-2.5 font-medium">Status</th><th scope="col" className="px-3 py-2.5 font-medium">Benar</th><th scope="col" className="px-5 py-2.5 text-right font-medium">Skor</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.recentAttempts.map((attempt) => (
                  <tr key={attempt.id}>
                    <td className="px-5 py-3">{formatDate(attempt.startedAt)}</td>
                    <td className="px-3 py-3 font-mono text-[0.72rem]">{attempt.chapterId ?? "Campuran"}</td>
                    <td className="px-3 py-3"><Badge tone={attempt.status === "submitted" ? "lime" : "muted"}>{attempt.status}</Badge></td>
                    <td className="px-3 py-3 font-mono">{attempt.correctCount ?? "—"}/{attempt.totalQuestions}</td>
                    <td className="px-5 py-3 text-right font-mono">{attempt.score ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
