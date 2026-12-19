import type { Metadata } from "next";
import { serverApi } from "@/lib/api/server";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/section";
import { ProgressBar } from "@/components/ui/stat";
import { KecaMascot } from "@/components/characters/keca";
import { formatDate, formatIdr } from "@/lib/format";
import { whatsappHref } from "@/content/contact";

export const metadata: Metadata = { title: "Paket" };

interface Enrollment {
  id: string;
  status: "active" | "expired" | "paused";
  startedAt: string;
  expiresAt: string | null;
  sessionsUsed: number;
  packageName: string;
  mode: "online" | "offline";
  sessionsPerMonth: number;
  minutesPerSession: number;
  priceIdr: number;
  features: string[];
}

export default async function PaketPage() {
  const rows = await serverApi<Enrollment[]>("/student/package");
  if (!rows) return <EmptyState title="Paket belum bisa dimuat" body="Coba muat ulang halaman ini." />;
  const active = rows.find((row) => row.status === "active") ?? rows[0] ?? null;

  return (
    <div className="space-y-6">
      <div>
        <p className="mono-label">Paket</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Paket dan sesi.</h1>
        <p className="mt-2 text-[0.92rem] text-ink-soft">Pembayaran dan perpanjangan diatur bersama admin Fikri lewat WhatsApp.</p>
      </div>

      {!active ? (
        <EmptyState
          title="Belum ada paket aktif"
          body="Kamu tetap bisa memakai latihan gratis. Untuk kelas dan pendampingan, tanya paket yang cocok dulu."
          action={<ButtonLink href={whatsappHref()} target="_blank" rel="noreferrer noopener" size="sm">Tanya admin</ButtonLink>}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <article className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Badge tone={active.status === "active" ? "lime" : "muted"}>{active.status === "active" ? "Aktif" : active.status}</Badge>
                <h2 className="mt-3 font-display text-3xl font-bold">{active.packageName}</h2>
                <p className="mt-1 text-[0.86rem] text-ink-soft">{active.mode === "online" ? "Online" : "Offline Jogja"} · {active.minutesPerSession} menit per sesi</p>
              </div>
              <p className="font-display text-xl font-bold">{formatIdr(active.priceIdr)}<span className="text-[0.72rem] font-normal text-ink-soft"> / bulan</span></p>
            </div>

            <div className="mt-6">
              <ProgressBar value={Math.min(100, Math.round((active.sessionsUsed / Math.max(1, active.sessionsPerMonth)) * 100))} label={`Sesi terpakai ${active.sessionsUsed} dari ${active.sessionsPerMonth}`} />
            </div>

            <dl className="mt-6 grid gap-3 border-t border-line pt-4 text-[0.84rem] sm:grid-cols-3">
              <div><dt className="mono-label">Mulai</dt><dd className="mt-1">{formatDate(active.startedAt)}</dd></div>
              <div><dt className="mono-label">Berakhir</dt><dd className="mt-1">{active.expiresAt ? formatDate(active.expiresAt) : "—"}</dd></div>
              <div><dt className="mono-label">Sesi per bulan</dt><dd className="mt-1 font-mono">{active.sessionsPerMonth}</dd></div>
            </dl>

            <ul className="mt-4 flex flex-wrap gap-2">
              {active.features.map((feature) => (
                <li key={feature} className="rounded-full bg-paper px-3 py-1 text-[0.74rem] text-ink-soft">{feature}</li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-2">
              <ButtonLink href={whatsappHref(`Halo Kak Fikri, saya mau tanya perpanjangan paket ${active.packageName}.`)} target="_blank" rel="noreferrer noopener" size="sm">Perpanjang</ButtonLink>
              <ButtonLink href="/dashboard/jadwal" variant="secondary" size="sm">Lihat jadwal</ButtonLink>
            </div>
          </article>

          <aside className="card flex flex-col items-start gap-3 p-6">
            <KecaMascot size={96} mood="happy" />
            <p className="font-display text-lg font-semibold">Sesi dihitung manual</p>
            <p className="text-[0.84rem] leading-relaxed text-ink-soft">Admin memperbarui jumlah sesi setelah kelas selesai. Kalau ada selisih, kirim pesan ke Fikri dengan tanggal kelasnya.</p>
            <a href={whatsappHref()} target="_blank" rel="noreferrer noopener" className="mt-auto inline-flex text-[0.8rem] font-semibold text-brand-deep underline underline-offset-2">Tanya soal sesi</a>
          </aside>
        </div>
      )}
    </div>
  );
}
