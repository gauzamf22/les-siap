"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { DrillPayload, ReviewPayload } from "@lessiap/shared";
import { api, ApiError } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { Alert, EmptyState } from "@/components/ui/section";
import { cn } from "@/lib/cn";
import { mmss, timeLeft } from "@/lib/format";

type Answer = { selectedIndex?: number; selectedText?: string };

const DIFFICULTY: Record<string, string> = { easy: "Mudah", medium: "Sedang", hard: "Sulit" };

export function DrillRunner({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const [data, setData] = useState<DrillPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoSubmitted = useRef(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get<DrillPayload | ReviewPayload>(`/student/drills/${attemptId}`)
      .then((payload) => {
        if (cancelled) return;
        if (payload.attempt.status !== "in_progress") {
          router.replace(`/dashboard/latihan/${attemptId}/hasil`);
          return;
        }
        setData(payload as DrillPayload);
        try {
          const saved = sessionStorage.getItem(`lessiap.drill.${attemptId}`);
          if (saved) setAnswers(JSON.parse(saved) as Record<string, Answer>);
        } catch {
          // Ignore malformed local saves.
        }
        setRemaining(timeLeft(payload.attempt.expiresAt));
      })
      .catch((caught) => {
        if (!cancelled) setError(caught instanceof ApiError ? caught.message : "Latihan gagal dimuat.");
      });
    return () => {
      cancelled = true;
    };
  }, [attemptId, router]);

  useEffect(() => {
    try {
      sessionStorage.setItem(`lessiap.drill.${attemptId}`, JSON.stringify(answers));
    } catch {
      // Storage can be full or blocked.
    }
  }, [answers, attemptId]);

  const submit = useCallback(
    async (force = false) => {
      if (!data || busy) return;
      const unanswered = data.items.filter((item) => {
        const answer = answers[item.questionId];
        return item.type === "multiple_choice" ? answer?.selectedIndex === undefined : (answer?.selectedText ?? "").trim() === "";
      }).length;
      if (!force && unanswered > 0 && !window.confirm(`Masih ada ${unanswered} soal belum dijawab. Kumpulkan sekarang?`)) return;
      setBusy(true);
      setError(null);
      try {
        const payload = {
          answers: data.items.map((item) => {
            const answer = answers[item.questionId] ?? {};
            return {
              itemId: item.itemId,
              ...(item.type === "multiple_choice"
                ? { selectedIndex: answer.selectedIndex ?? null }
                : { selectedText: (answer.selectedText ?? "").trim() || null }),
            };
          }),
        };
        await api.post<ReviewPayload>(`/student/drills/${attemptId}/submit`, payload);
        try {
          sessionStorage.removeItem(`lessiap.drill.${attemptId}`);
        } catch {
          // Ignore cleanup failures.
        }
        router.push(`/dashboard/latihan/${attemptId}/hasil`);
      } catch (caught) {
        setError(caught instanceof ApiError ? caught.message : "Jawaban gagal dikumpulkan.");
        setBusy(false);
      }
    },
    [answers, attemptId, busy, data, router],
  );

  useEffect(() => {
    if (!data) return;
    const timer = window.setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [data]);

  useEffect(() => {
    if (!data || remaining > 0 || autoSubmitted.current) return;
    autoSubmitted.current = true;
    void submit(true);
  }, [data, remaining, submit]);

  const question = data?.items[index] ?? null;
  const answer = question ? (answers[question.questionId] ?? {}) : {};
  const answeredCount = useMemo(() => {
    if (!data) return 0;
    return data.items.filter((item) => {
      const value = answers[item.questionId];
      return item.type === "multiple_choice" ? value?.selectedIndex !== undefined : (value?.selectedText ?? "").trim() !== "";
    }).length;
  }, [answers, data]);

  useEffect(() => {
    if (!question || question.type !== "multiple_choice") return;
    const onKey = (event: KeyboardEvent) => {
      const numeric = Number(event.key);
      if (!Number.isInteger(numeric) || numeric < 1 || numeric > question.options.length) return;
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      event.preventDefault();
      setAnswers((current) => ({ ...current, [question.questionId]: { selectedIndex: numeric - 1 } }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [question]);

  if (error && !data) {
    return <EmptyState title="Latihan tidak bisa dibuka" body={error} action={<Button size="sm" onClick={() => router.refresh()}>Coba lagi</Button>} />;
  }
  if (!data || !question) {
    return (
      <div className="card p-8 text-center">
        <p className="font-mono text-[0.7rem] tracking-[0.14em] text-ink-soft">MEMUAT LATIHAN</p>
        <div className="mx-auto mt-4 h-1.5 w-40 overflow-hidden rounded-full bg-line"><div className="h-full w-1/2 animate-pulse rounded-full bg-brand" /></div>
      </div>
    );
  }

  const low = remaining < 60;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="mono-label">Latihan · {data.attempt.totalQuestions} soal</p>
          <h1 className="mt-1 font-display text-xl font-semibold">Soal {index + 1} dari {data.items.length}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("rounded-full px-4 py-2 font-mono text-[0.86rem]", low ? "bg-danger text-white" : "bg-brand-deep text-lime")} role="timer">
            {mmss(remaining)}
          </span>
          <Button size="sm" variant="secondary" onClick={() => void submit()} loading={busy}>Kumpulkan</Button>
        </div>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${Math.round(((index + 1) / data.items.length) * 100)}%` }} />
      </div>

      {error ? <Alert tone="danger">{error}</Alert> : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_15rem]">
        <article className="card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[0.6rem] tracking-[0.14em] text-ink-soft">SOAL {String(index + 1).padStart(2, "0")}</span>
            <Badge tone={question.difficulty === "hard" ? "amber" : question.difficulty === "easy" ? "lime" : "muted"}>{DIFFICULTY[question.difficulty]}</Badge>
          </div>

          {question.stimulusHtml ? <div className="mt-4 rounded-xl border border-line bg-paper p-4"><RichText html={question.stimulusHtml} /></div> : null}
          <div className="mt-4 text-[1.02rem] font-medium leading-relaxed"><RichText html={question.promptHtml} /></div>

          {question.type === "multiple_choice" ? (
            <div className="mt-5 grid gap-2" role="radiogroup" aria-label="Pilihan jawaban">
              {question.options.map((option, optionIndex) => {
                const selected = answer.selectedIndex === optionIndex;
                return (
                  <button
                    key={option.label}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setAnswers((current) => ({ ...current, [question.questionId]: { selectedIndex: optionIndex } }))}
                    className={cn("flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors", selected ? "border-brand-deep bg-brand/10" : "border-line bg-surface hover:border-brand/40")}
                  >
                    <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border font-mono text-[0.7rem]", selected ? "border-brand-deep bg-brand-deep text-paper" : "border-line bg-paper")}>{option.label}</span>
                    <span className="pt-0.5 text-[0.92rem]"><RichText html={option.html} /></span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-5">
              <label htmlFor="jawaban" className="mono-label">Jawaban singkat</label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="jawaban"
                  value={answer.selectedText ?? ""}
                  onChange={(event) => setAnswers((current) => ({ ...current, [question.questionId]: { selectedText: event.target.value } }))}
                  inputMode="decimal"
                  autoComplete="off"
                  className="min-h-12 w-full rounded-xl border border-line bg-surface px-4 font-mono outline-none focus:border-brand"
                  placeholder="Tulis jawaban"
                />
                {question.answerUnit ? <span className="shrink-0 rounded-lg bg-paper px-3 py-2 font-mono text-[0.8rem] text-ink-soft">{question.answerUnit}</span> : null}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-2 border-t border-line pt-4">
            <Button variant="secondary" size="sm" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0}>Sebelumnya</Button>
            {index < data.items.length - 1 ? (
              <Button size="sm" onClick={() => setIndex((value) => Math.min(data.items.length - 1, value + 1))}>Berikutnya</Button>
            ) : (
              <Button size="sm" onClick={() => void submit()} loading={busy}>Kumpulkan</Button>
            )}
          </div>
        </article>

        <aside className="card h-fit p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="mono-label">Navigasi</p>
            <span className="font-mono text-[0.7rem]">{answeredCount}/{data.items.length}</span>
          </div>
          <div className="mt-4 grid grid-cols-6 gap-3 sm:grid-cols-8 lg:grid-cols-4">
            {data.items.map((item, itemIndex) => {
              const value = answers[item.questionId];
              const filled = item.type === "multiple_choice" ? value?.selectedIndex !== undefined : (value?.selectedText ?? "").trim() !== "";
              return (
                <button
                  key={item.itemId}
                  type="button"
                  onClick={() => setIndex(itemIndex)}
                  aria-label={`Soal ${itemIndex + 1}${filled ? ", sudah dijawab" : ""}`}
                  aria-current={itemIndex === index ? "true" : undefined}
                  className={cn(
                    "grid aspect-square w-full place-items-center rounded-xl border font-mono text-[0.8rem] transition-colors hover:border-brand/50",
                    itemIndex === index
                      ? "border-brand-deep bg-brand-deep text-paper"
                      : filled
                        ? "border-brand/30 bg-lime/30 text-brand-deep"
                        : "border-line bg-paper text-ink-soft",
                  )}
                >
                  {itemIndex + 1}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-[0.66rem] leading-relaxed text-ink-soft">Jawaban tersimpan di perangkat. Kumpulkan sebelum waktu habis.</p>
        </aside>
      </div>
    </div>
  );
}
