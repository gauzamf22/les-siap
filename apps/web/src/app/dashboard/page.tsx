import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { AdminOverview, StudentOverview } from "@lessiap/shared";
import { currentUser, serverApi } from "@/lib/api/server";
import { StatCard, ProgressBar } from "@/components/ui/stat";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Eyebrow } from "@/components/ui/section";
import { Heatmap } from "@/components/dashboard/heatmap";
import { KecaMascot, Pena } from "@/components/characters/keca";
import { formatDate, formatNumber, formatTime } from "@/lib/format";
import { whatsappHref } from "@/content/contact";

export const metadata: Metadata = { title: "Ringkasan" };

function greeting(): string {
  const hour = Number(new Intl.DateTimeFormat("id-ID", { hour: "numeric", hour12: false, timeZone: "Asia/Jakarta" }).format(new Date()));
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export default async function DashboardPage() {
  const me = await currentUser();
  if (!me) redirect("/masuk");

  if (me.user.role === "admin") {
    const data = await serverApi<AdminOverview>("/admin/overview");
    if (!data) {
      return <EmptyState title="Ikhtisar belum bisa dimuat" body="Server sedang sibuk. Muat ulang halaman ini." />;
    }
    const max = Math.max(1, ...data.chart.map((d) => d.count));
    return (
      <div className="space-y-6">
        <div>
          <Eyebrow>Admin · Ikhtisar</Eyebrow>
          <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.8rem)] font-bold">{greeting()}, {me.user.name.split(" ")[0]}.</h1>
          <p className="mt-2 text-[0.92rem] text-ink-soft">Pantau pendaftaran, aktivitas latihan, dan kualitas bank soal.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Menunggu verifikasi" value={data.counts.pending} hint="Perlu diperiksa" accent="amber" />
          <StatCard label="Siswa aktif" value={data.counts.activeStudents} hint="Akun yang sudah disetujui" accent="brand" />
          <StatCard label="Soal aktif" value={formatNumber(data.counts.questions)} hint="Bank soal" accent="lime" />
          <StatCard label="Latihan hari ini" value={data.counts.attemptsToday} hint={`Akurasi keseluruhan ${data.counts.averageAccuracy}%`} accent="brand" />
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Latihan 14 hari</h2>
              <span className="font-mono text-[0.64rem] text-ink-soft">PER HARI</span>
            </div>
            <div className="mt-5 flex h-40 items-end gap-1.5" role="img" aria-label="Grafik latihan 14 hari terakhir">
              {data.chart.map((point) => (
                <div key={point.date} className="group flex flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-[0.55rem] text-ink-soft opacity-0 transition-opacity group-hover:opacity-100">{point.count}</span>
                  <div className="w-full rounded-t-md bg-brand/80 transition-colors group-hover:bg-brand-deep" style={{ height: `${Math.max(3, (point.count / max) * 100)}%` }} />
                  <span className="font-mono text-[0.48rem] text-ink-soft">{point.date.slice(8)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Perlu tindakan</h2>
              <Link href="/dashboard/admin/pengguna?status=pending" className="text-[0.72rem] font-semibold text-brand-deep underline underline-offset-2">Semua</Link>
            </div>
            {data.pendingUsers.length === 0 ? (
              <p className="mt-4 text-[0.84rem] text-ink-soft">Tidak ada akun menunggu. Semua sudah diperiksa.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {data.pendingUsers.map((user) => (
                  <li key={user.id} className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[0.84rem] font-medium">{user.name}</p>
                      <p className="truncate text-[0.7rem] text-ink-soft">{user.email}</p>
                    </div>
                    <Link href={`/dashboard/admin/pengguna?q=${encodeURIComponent(user.email)}`} className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[0.68rem] font-semibold">Periksa</Link>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-paper p-3">
              <Pena size={38} />
              <p className="text-[0.72rem] leading-relaxed text-ink-soft">Setujui akun hanya setelah data terlihat wajar. Aksi tercatat di audit log.</p>
            </div>
          </section>
        </div>

        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/dashboard/admin/soal/baru" size="sm">Tambah soal</ButtonLink>
          <ButtonLink href="/dashboard/admin/progres" variant="secondary" size="sm">Lihat progres siswa</ButtonLink>
          <ButtonLink href="/dashboard/admin/pengumuman" variant="secondary" size="sm">Buat pengumuman</ButtonLink>
        </div>
      </div>
    );
  }

  const data = await serverApi<StudentOverview>("/student/overview");
  if (!data) {
    return <EmptyState title="Ringkasan belum bisa dimuat" body="Server sedang sibuk. Coba muat ulang halaman ini." />;
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[22px] border border-line bg-brand-deep p-5 text-paper sm:p-7">
        <div aria-hidden="true" className="grid-paper absolute inset-0 opacity-10" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-lime uppercase">Dashboard siswa</p>
            <h1 className="mt-2 text-[clamp(1.8rem,4vw,2.8rem)] font-bold text-paper">{greeting()}, {me.user.name.split(" ")[0]}.</h1>
            <p className="mt-2 max-w-lg text-[0.9rem] leading-relaxed text-paper/75">
              {data.recommended ? `Rekomendasi berikutnya: ${data.recommended.title}.` : "Mulai latihan pertamamu hari ini."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {data.recommended ? (
                <ButtonLink href={`/dashboard/latihan?bab=${data.recommended.chapterId}`} variant="lime" size="sm">Mulai latihan</ButtonLink>
              ) : (
                <ButtonLink href="/dashboard/latihan" variant="lime" size="sm">Pilih latihan</ButtonLink>
              )}
              <ButtonLink href="/dashboard/peringkat" variant="secondary" size="sm" className="border-paper/25 bg-transparent text-paper hover:bg-paper/10 hover:text-paper">Lihat peringkat</ButtonLink>
            </div>
          </div>
          <div className="hidden sm:block"><KecaMascot size={108} mood="happy" /></div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-x-6 gap-y-1 border-t border-paper/15 pt-3 text-[0.76rem] text-paper/70">
          <span>Paket: <strong className="font-semibold text-paper">{data.package?.name ?? "Belum ada"}</strong></span>
          <span>Kelas berikutnya: <strong className="font-semibold text-paper">{data.nextClass ? `${formatDate(data.nextClass.startsAt)} · ${formatTime(data.nextClass.startsAt)}` : "Belum ada"}</strong></span>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="XP" value={formatNumber(data.stats.xp)} hint="Dari latihan yang selesai" accent="brand" />
        <StatCard label="Streak" value={`${data.stats.streak} hari`} hint="Latihan berturut turut" accent="lime" />
        <StatCard label="Akurasi" value={`${data.stats.accuracy}%`} hint={`${data.stats.correct} benar`} accent="amber" />
        <StatCard label="Peringkat" value={data.stats.rank ? `#${data.stats.rank}` : "—"} hint="Semua waktu" accent="brand" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Konsistensi</h2>
            <span className="font-mono text-[0.62rem] text-ink-soft">12 MINGGU</span>
          </div>
          <div className="mt-4"><Heatmap days={data.heatmap} /></div>
          <div className="mt-5 grid gap-3">
            {data.perSubtest.map((row) => (
              <ProgressBar key={row.subtest} value={row.accuracy} label={`${row.subtest} · ${row.answered} soal dijawab`} />
            ))}
          </div>
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Peringkat</h2>
            <Link href="/dashboard/peringkat" className="text-[0.72rem] font-semibold text-brand-deep underline underline-offset-2">Semua</Link>
          </div>
          {data.leaderboard.length === 0 ? (
            <p className="mt-4 text-[0.84rem] text-ink-soft">Belum ada peringkat. Selesaikan satu latihan untuk masuk.</p>
          ) : (
            <ol className="mt-3 divide-y divide-line">
              {data.leaderboard.map((row) => (
                <li key={`${row.rank}-${row.name}`} className={`flex items-center gap-3 py-2.5 ${row.isMe ? "rounded-lg bg-lime/20 px-2" : ""}`}>
                  <span className="w-6 font-mono text-[0.7rem] text-ink-soft">#{row.rank}</span>
                  <span className="min-w-0 flex-1 truncate text-[0.84rem] font-medium">{row.name}{row.isMe ? " (kamu)" : ""}</span>
                  <span className="font-mono text-[0.72rem]">{formatNumber(row.xp)} XP</span>
                </li>
              ))}
            </ol>
          )}
          <div className="mt-4 rounded-xl bg-paper p-3">
            <p className="mono-label">Rekomendasi</p>
            <p className="mt-1 text-[0.84rem] font-medium">{data.recommended?.title ?? "Semua bab sudah dicoba"}</p>
            <ButtonLink href="/dashboard/latihan" variant="secondary" size="sm" className="mt-2">Pilih bab lain</ButtonLink>
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-lg font-semibold">Latihan terakhir</h2>
            <Link href="/dashboard/riwayat" className="text-[0.72rem] font-semibold text-brand-deep underline underline-offset-2">Riwayat</Link>
          </div>
          {data.recentAttempts.length === 0 ? (
            <div className="p-5">
              <EmptyState title="Belum ada latihan" body="Mulai 12 soal pertama. Setiap jawaban punya pembahasan." action={<ButtonLink href="/dashboard/latihan" size="sm">Mulai latihan</ButtonLink>} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-[0.82rem]">
                <thead className="bg-paper text-[0.66rem] uppercase tracking-[0.1em] text-ink-soft">
                  <tr>
                    <th scope="col" className="px-5 py-2.5 font-medium">Tanggal</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Benar</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Skor</th>
                    <th scope="col" className="px-5 py-2.5 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.recentAttempts.map((attempt) => (
                    <tr key={attempt.id}>
                      <td className="px-5 py-3">{formatDate(attempt.startedAt)}</td>
                      <td className="px-3 py-3">
                        <Badge tone={attempt.status === "in_progress" ? "amber" : "lime"}>{attempt.status === "in_progress" ? "Berjalan" : attempt.status === "expired" ? "Waktu habis" : "Selesai"}</Badge>
                      </td>
                      <td className="px-3 py-3 font-mono">{attempt.correctCount ?? "—"}/{attempt.totalQuestions}</td>
                      <td className="px-3 py-3 font-mono">{attempt.score ?? "—"}</td>
                      <td className="px-5 py-3 text-right">
                        <Link href={`/dashboard/latihan/${attempt.id}${attempt.status === "in_progress" ? "" : "/hasil"}`} className="font-semibold text-brand-deep underline underline-offset-2">
                          {attempt.status === "in_progress" ? "Lanjutkan" : "Pembahasan"}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card p-5">
          <h2 className="font-display text-lg font-semibold">Pengumuman</h2>
          {data.announcements.length === 0 ? (
            <p className="mt-3 text-[0.84rem] text-ink-soft">Belum ada pengumuman baru.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {data.announcements.map((item) => (
                <li key={item.id} className="rounded-xl border border-line p-3">
                  <p className="text-[0.84rem] font-semibold">{item.title}</p>
                  <p className="mt-1 text-[0.78rem] leading-relaxed text-ink-soft">{item.body}</p>
                  {item.publishedAt ? <p className="mt-1.5 font-mono text-[0.56rem] text-ink-soft">{formatDate(item.publishedAt)}</p> : null}
                </li>
              ))}
            </ul>
          )}
          <a href={whatsappHref()} target="_blank" rel="noreferrer noopener" className="mt-4 inline-flex text-[0.74rem] font-semibold text-brand-deep underline underline-offset-2">Tanya admin</a>
        </section>
      </div>
    </div>
  );
}
