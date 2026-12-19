import type { Metadata } from "next";
import Link from "next/link";
import type { LeaderboardRow } from "@lessiap/shared";
import { serverApi } from "@/lib/api/server";
import { EmptyState } from "@/components/ui/section";
import { KecaMascot } from "@/components/characters/keca";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Peringkat" };

interface Board {
  rows: LeaderboardRow[];
  ownRank: number | null;
  range: "week" | "all";
}

export default async function PeringkatPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range } = await searchParams;
  const active = range === "all" ? "all" : "week";
  const data = await serverApi<Board>(`/student/leaderboard?range=${active}`);
  if (!data) return <EmptyState title="Peringkat belum bisa dimuat" body="Coba muat ulang halaman ini." />;

  const podium = data.rows.slice(0, 3);
  const rest = data.rows.slice(3);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mono-label">Peringkat</p>
          <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Belajar bareng, naik bareng.</h1>
          <p className="mt-2 text-[0.92rem] text-ink-soft">Nama tampil sebagai nama depan dan inisial. Atur privasi di Profil.</p>
        </div>
        <div className="inline-flex rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Rentang peringkat">
          {[
            { id: "week", label: "Minggu ini" },
            { id: "all", label: "Semua waktu" },
          ].map((tab) => (
            <Link
              key={tab.id}
              href={`/dashboard/peringkat?range=${tab.id}`}
              role="tab"
              aria-selected={active === tab.id}
              className={cn("rounded-full px-4 py-2 text-[0.8rem] font-semibold", active === tab.id ? "bg-brand-deep text-paper" : "text-ink-soft hover:text-ink")}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {data.rows.length === 0 ? (
        <EmptyState title="Belum ada peringkat" body="Selesaikan satu latihan untuk masuk papan peringkat." />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {podium.map((row) => (
              <article key={`${row.rank}-${row.name}`} className={cn("card relative overflow-hidden p-5 text-center", row.isMe && "border-brand/50 bg-lime/10")}>
                {row.rank === 1 ? <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-lime" /> : null}
                <p className="font-mono text-[0.64rem] text-ink-soft">#{row.rank}</p>
                <div className="mx-auto mt-2 grid size-14 place-items-center rounded-full bg-brand/10 font-display text-xl font-bold text-brand-deep">{row.name.slice(0, 1)}</div>
                <p className="mt-2 font-semibold">{row.name}{row.isMe ? " (kamu)" : ""}</p>
                <p className="font-mono text-[0.72rem] text-ink-soft">{formatNumber(row.xp)} XP</p>
                <div className="mt-2 flex justify-center gap-2 text-[0.68rem] text-ink-soft">
                  <span>{row.accuracy}% akurasi</span>
                  <span>·</span>
                  <span>{row.streak} hari</span>
                </div>
              </article>
            ))}
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-[0.86rem]">
                <thead className="bg-paper text-[0.64rem] uppercase tracking-[0.12em] text-ink-soft">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-medium">Peringkat</th>
                    <th scope="col" className="px-3 py-3 font-medium">Nama</th>
                    <th scope="col" className="px-3 py-3 font-medium">XP</th>
                    <th scope="col" className="px-3 py-3 font-medium">Akurasi</th>
                    <th scope="col" className="px-5 py-3 text-right font-medium">Streak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rest.map((row) => (
                    <tr key={`${row.rank}-${row.name}`} className={row.isMe ? "bg-lime/15" : undefined}>
                      <td className="px-5 py-3 font-mono text-[0.78rem]">#{row.rank}</td>
                      <td className="px-3 py-3 font-medium">{row.name}{row.isMe ? " (kamu)" : ""}</td>
                      <td className="px-3 py-3 font-mono">{formatNumber(row.xp)}</td>
                      <td className="px-3 py-3">{row.accuracy}%</td>
                      <td className="px-5 py-3 text-right">{row.streak} hari</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
        <KecaMascot size={64} mood="happy" />
        <div>
          <p className="text-[0.86rem] font-semibold">Peringkatmu {data.ownRank ? `#${data.ownRank}` : "belum muncul"}</p>
          <p className="mt-0.5 text-[0.78rem] text-ink-soft">XP dari 10 poin per jawaban benar dan 20 bonus menyelesaikan latihan.</p>
        </div>
      </div>
    </div>
  );
}
