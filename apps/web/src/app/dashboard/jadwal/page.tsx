import type { Metadata } from "next";
import { serverApi } from "@/lib/api/server";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { KecaMascot } from "@/components/characters/keca";
import { formatDate, formatTime } from "@/lib/format";
import { whatsappHref } from "@/content/contact";

export const metadata: Metadata = { title: "Jadwal" };

interface ClassItem {
  id: string;
  title: string;
  mode: "online" | "offline";
  startsAt: string;
  durationMinutes: number;
  location: string | null;
  meetingUrl: string | null;
}

export default async function JadwalPage() {
  const classes = await serverApi<ClassItem[]>("/student/classes");
  if (!classes) return <EmptyState title="Jadwal belum bisa dimuat" body="Coba muat ulang halaman ini." />;

  return (
    <div className="space-y-6">
      <div>
        <p className="mono-label">Jadwal</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Kelas terdekat.</h1>
        <p className="mt-2 text-[0.92rem] text-ink-soft">Waktu dalam WIB. Datang 10 menit lebih awal supaya tidak ketinggalan pembuka.</p>
      </div>

      {classes.length === 0 ? (
        <EmptyState title="Belum ada kelas terjadwal" body="Jadwal baru akan muncul di sini. Sementara itu, latihan mandiri tetap bisa dikerjakan." action={<ButtonLink href="/dashboard/latihan" size="sm">Mulai latihan</ButtonLink>} />
      ) : (
        <div className="grid gap-3">
          {classes.map((item) => (
            <article key={item.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="grid min-w-16 place-items-center rounded-xl bg-brand-deep px-3 py-2 text-paper">
                  <span className="font-mono text-[0.58rem] tracking-[0.1em] text-lime uppercase">{item.mode}</span>
                  <span className="mt-1 font-display text-lg font-bold leading-none">{formatDayShort(item.startsAt)}</span>
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold">{item.title}</h2>
                  <p className="mt-1 text-[0.82rem] text-ink-soft">{formatDate(item.startsAt)} · {formatTime(item.startsAt)} · {item.durationMinutes} menit</p>
                  <p className="mt-1 text-[0.8rem] text-ink-soft">{item.mode === "online" ? "Online, tautan meeting dikirim di kelas" : item.location ?? "Jogja"}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge tone={item.mode === "online" ? "brand" : "amber"}>{item.mode === "online" ? "Online" : "Offline"}</Badge>
                {item.meetingUrl ? (
                  <a href={item.meetingUrl} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-[0.8rem] font-semibold hover:border-brand/40">Buka meeting</a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
        <KecaMascot size={60} mood="thinking" />
        <div>
          <p className="text-[0.86rem] font-semibold">Jadwal bentrok atau ingin ganti sesi?</p>
          <p className="mt-0.5 text-[0.78rem] text-ink-soft">Hubungi admin Fikri. Perubahan sesi diatur manual supaya tetap adil.</p>
          <a href={whatsappHref("Halo Kak Fikri, saya mau tanya jadwal kelas Les SIAP UTBK.")} target="_blank" rel="noreferrer noopener" className="mt-1 inline-flex text-[0.78rem] font-semibold text-brand-deep underline underline-offset-2">Chat WhatsApp</a>
        </div>
      </div>
    </div>
  );
}

function formatDayShort(value: string): string {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" }).format(new Date(value));
}
