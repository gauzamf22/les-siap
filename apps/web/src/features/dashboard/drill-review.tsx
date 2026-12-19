"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ReviewPayload } from "@lessiap/shared";
import { api, ApiError } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { EmptyState } from "@/components/ui/section";
import { StatCard } from "@/components/ui/stat";
import { KecaMascot } from "@/components/characters/keca";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/cn";

export function DrillReview({ attemptId }: { attemptId: string }) {
  const [data, setData] = useState<ReviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<ReviewPayload>(`/student/drills/${attemptId}/review`)
      .then((payload) => {
        if (!cancelled) setData(payload);
      })
      .catch((caught) => {
        if (!cancelled) setError(caught instanceof ApiError ? caught.message : "Pembahasan gagal dimuat.");
      });
    return () => {
      cancelled = true;
    };
  }, [attemptId]);

  if (error) {
    return (
      <EmptyState
        title="Pembahasan belum bisa dibuka"
        body={error}
        action={<ButtonLink href={`/dashboard/latihan/${attemptId}`} size="sm">Kembali ke latihan</ButtonLink>}
      />
    );
  }
  if (!data) {
    return <div className="card p-8 text-center font-mono text-[0.7rem] tracking-[0.14em] text-ink-soft">MEMUAT PEMBAHASAN</div>;
  }

  const correct = data.items.filter((item) => item.isCorrect).length;
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[22px] border border-line bg-brand-deep p-5 text-paper sm:p-7">
        <div aria-hidden="true" className="grid-paper absolute inset-0 opacity-10" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] text-lime uppercase">Hasil latihan</p>
            <p className="mt-2 font-display text-[3.4rem] font-bold leading-none">{data.attempt.score ?? 0}<span className="text-[1.1rem] text-paper/60"> / 100</span></p>
            <p className="mt-2 text-[0.88rem] text-paper/75">{correct} benar dari {data.items.length} soal · {formatDuration(data.attempt.durationSeconds)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-lime/20 px-3 py-1 font-mono text-[0.7rem] text-lime">+{data.attempt.xpAwarded ?? 0} XP</span>
              <span className="rounded-full bg-paper/10 px-3 py-1 font-mono text-[0.7rem] text-paper/75">{data.attempt.status === "expired" ? "Waktu habis" : "Dikumpulkan"}</span>
            </div>
          </div>
          <KecaMascot size={104} mood={correct > data.items.length / 2 ? "happy" : "thinking"} />
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Benar" value={correct} accent="brand" />
        <StatCard label="Belum tepat" value={data.items.length - correct} accent="amber" />
        <StatCard label="XP didapat" value={data.attempt.xpAwarded ?? 0} accent="lime" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-semibold">Pembahasan setiap soal</h2>
        <ButtonLink href="/dashboard/latihan" size="sm" variant="secondary">Latihan lagi</ButtonLink>
      </div>

      <div className="space-y-4">
        {data.items.map((item, itemIndex) => {
          const selected = item.type === "multiple_choice" ? item.options[item.selectedIndex ?? -1] : null;
          const key = item.type === "multiple_choice" ? item.options[item.answerIndex ?? -1] : null;
          return (
            <article key={item.itemId} className={cn("card p-5", item.isCorrect ? "border-brand/30" : "border-amber/60")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[0.62rem] tracking-[0.14em] text-ink-soft">SOAL {String(itemIndex + 1).padStart(2, "0")}</span>
                <Badge tone={item.isCorrect ? "lime" : "amber"}>{item.isCorrect ? "Benar" : "Belum tepat"}</Badge>
              </div>

              {item.stimulusHtml ? <div className="mt-3 rounded-xl border border-line bg-paper p-4"><RichText html={item.stimulusHtml} /></div> : null}
              <div className="mt-3 text-[1rem] font-medium"><RichText html={item.promptHtml} /></div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl bg-paper p-3">
                  <p className="mono-label">Jawabanmu</p>
                  <p className="mt-1 text-[0.9rem] font-medium">
                    {item.type === "multiple_choice"
                      ? selected
                        ? `${selected.label}. `
                        : "Tidak dijawab"
                      : item.selectedText || "Tidak dijawab"}
                    {item.type === "short_answer" && item.selectedText && item.answerUnit ? ` ${item.answerUnit}` : ""}
                  </p>
                  {selected ? <div className="mt-1 text-[0.84rem] text-ink-soft"><RichText html={selected.html} /></div> : null}
                </div>
                <div className="rounded-xl bg-brand/8 p-3">
                  <p className="mono-label text-brand-deep">Kunci</p>
                  <p className="mt-1 text-[0.9rem] font-medium">
                    {item.type === "multiple_choice" ? (key ? `${key.label}. ` : "—") : item.answerText || "—"}
                    {item.type === "short_answer" && item.answerUnit ? ` ${item.answerUnit}` : ""}
                  </p>
                  {key ? <div className="mt-1 text-[0.84rem] text-ink-soft"><RichText html={key.html} /></div> : null}
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-brand-deep p-4 text-paper">
                <p className="font-mono text-[0.55rem] tracking-[0.16em] text-lime">KENAPA</p>
                {item.explanationHtml ? (
                  <RichText html={item.explanationHtml} className="mt-1 text-paper/85 [&_*]:text-paper/85" />
                ) : (
                  <p className="mt-1 text-[0.86rem] leading-relaxed text-paper/75">Pembahasan lengkap ada di sesi kelas. Kunci jawaban tetap tersimpan di sini.</p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="rounded-2xl border border-line bg-surface p-5 text-center">
        <p className="font-display text-lg font-semibold">Mau lihat progresnya?</p>
        <p className="mt-1 text-[0.84rem] text-ink-soft">Riwayat dan akurasi per subtes diperbarui setelah latihan dikumpulkan.</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <ButtonLink href="/dashboard/riwayat" size="sm">Buka riwayat</ButtonLink>
          <Link href="/dashboard" className="inline-flex min-h-9 items-center rounded-full px-4 text-[0.82rem] font-semibold text-ink-soft">Ringkasan</Link>
        </div>
      </div>
    </div>
  );
}
