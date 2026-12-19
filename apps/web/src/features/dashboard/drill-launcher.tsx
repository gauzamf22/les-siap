"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SUBTESTS, type DrillPayload } from "@lessiap/shared";
import { api, ApiError } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/section";
import { KecaMascot } from "@/components/characters/keca";
import { cn } from "@/lib/cn";

interface Chapter {
  id: string;
  subtest: string;
  number: number;
  title: string;
  priority: string;
  questionCount: number;
}

type Subtest = "PK" | "PM" | "PU";

export function DrillLauncher({ chapters, initialChapter }: { chapters: Chapter[]; initialChapter?: string }) {
  const router = useRouter();
  const initial = chapters.find((chapter) => chapter.id === initialChapter);
  const [subtest, setSubtest] = useState<Subtest>((initial?.subtest as Subtest) ?? "PK");
  const [chapterId, setChapterId] = useState<string | null>(initial?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => chapters.filter((chapter) => chapter.subtest === subtest), [chapters, subtest]);
  const selected = chapters.find((chapter) => chapter.id === chapterId) ?? null;
  const meta = SUBTESTS[subtest];

  async function start() {
    setBusy(true);
    setError(null);
    try {
      const body = chapterId ? { chapterId } : { subtest };
      const payload = await api.post<DrillPayload>("/student/drills", body);
      router.push(`/dashboard/latihan/${payload.attempt.id}`);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Latihan gagal dimulai. Coba lagi.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mono-label">Latihan</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold">Pilih satu fokus.</h1>
        <p className="mt-2 max-w-xl text-[0.94rem] leading-relaxed text-ink-soft">
          Setiap sesi berisi 12 soal acak. Pilih satu bab untuk fokus, atau campur seluruh subtes untuk simulasi kecil.
        </p>
      </div>

      {error ? <Alert tone="danger">{error}</Alert> : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_0.6fr]">
        <div className="space-y-4">
          <div className="card p-5">
            <p className="mono-label">Subtes</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {(["PK", "PM", "PU"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setSubtest(code);
                    setChapterId(null);
                  }}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors",
                    subtest === code ? "border-brand-deep bg-brand-deep text-paper" : "border-line bg-surface hover:border-brand/40",
                  )}
                >
                  <span className={cn("font-mono text-[0.62rem]", subtest === code ? "text-lime" : "text-brand")}>{code}</span>
                  <p className="mt-1 text-[0.84rem] font-semibold leading-tight">{SUBTESTS[code].name}</p>
                  <p className={cn("mt-1 text-[0.68rem]", subtest === code ? "text-paper/65" : "text-ink-soft")}>{chapters.filter((c) => c.subtest === code).length} bab</p>
                </button>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <p className="mono-label">Bab</p>
              <button type="button" onClick={() => setChapterId(null)} className={cn("rounded-full px-3 py-1 text-[0.72rem] font-semibold", chapterId === null ? "bg-lime/40 text-brand-deep" : "text-ink-soft hover:bg-ink/5")}>
                Campur subtes
              </button>
            </div>
            <div className="mt-3 grid max-h-80 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {filtered.map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => setChapterId(chapter.id)}
                  aria-pressed={chapterId === chapter.id}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors",
                    chapterId === chapter.id ? "border-brand-deep bg-lime/20" : "border-line bg-surface hover:border-brand/40",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[0.58rem] text-ink-soft">{chapter.id}</span>
                    {chapter.priority === "high" ? <Badge tone="amber">Prioritas</Badge> : null}
                  </div>
                  <p className="mt-1 text-[0.84rem] font-medium leading-snug">{chapter.title}</p>
                  <p className="mt-1 text-[0.66rem] text-ink-soft">{chapter.questionCount} soal</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="card h-fit p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="mono-label">Siap mulai</p>
              <p className="mt-1 font-display text-lg font-semibold leading-tight">{selected ? selected.title : `Campuran ${subtest}`}</p>
            </div>
            <KecaMascot size={64} mood="thinking" />
          </div>
          <dl className="mt-4 space-y-2 border-t border-line pt-3 text-[0.8rem]">
            <div className="flex justify-between"><dt className="text-ink-soft">Jumlah soal</dt><dd className="font-mono">12</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft">Waktu per soal</dt><dd className="font-mono">{meta.secondsPerQuestion} detik</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft">Total waktu</dt><dd className="font-mono">{Math.ceil((12 * meta.secondsPerQuestion) / 60)} menit</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft">XP per benar</dt><dd className="font-mono">10</dd></div>
          </dl>
          <Button size="lg" className="mt-4 w-full" onClick={() => void start()} loading={busy}>
            {busy ? "Menyiapkan" : "Mulai latihan"}
          </Button>
          <p className="mt-2 text-center text-[0.7rem] text-ink-soft">Timer berjalan di server. Menutup tab tidak menghentikan waktu.</p>
        </aside>
      </div>
    </div>
  );
}
