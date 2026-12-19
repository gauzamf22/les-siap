"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SUBTESTS, type QuestionOption } from "@lessiap/shared";
import { api, ApiError } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { Alert } from "@/components/ui/section";
import { KecaMascot, Pena } from "@/components/characters/keca";
import { formatNumber, mmss } from "@/lib/format";
import { cn } from "@/lib/cn";

type Subtest = "PK" | "PM" | "PU";

interface TrialQuestion {
  id: string;
  type: "multiple_choice" | "short_answer";
  promptHtml: string;
  stimulusHtml: string | null;
  options: QuestionOption[];
  difficulty: "easy" | "medium" | "hard";
  answerUnit: string | null;
}

interface TrialStart {
  token: string;
  subtest: Subtest;
  questions: TrialQuestion[];
}

interface TrialReviewItem extends TrialQuestion {
  selectedIndex: number | null;
  selectedText: string | null;
  answerIndex: number | null;
  answerText: string | null;
  explanationHtml: string | null;
  isCorrect: boolean;
}

interface TrialResult {
  total: number;
  correct: number;
  score: number;
  items: TrialReviewItem[];
  subtest: Subtest;
}

type Answer = { selectedIndex?: number; selectedText?: string };
type Stage = "lobby" | "loading" | "run" | "result";

const DIFFICULTY: Record<string, string> = { easy: "Mudah", medium: "Sedang", hard: "Sulit" };

export function TrialExperience() {
  const [stage, setStage] = useState<Stage>("lobby");
  const [subtest, setSubtest] = useState<Subtest>("PK");
  const [start, setStart] = useState<TrialStart | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [result, setResult] = useState<TrialResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const autoSubmitted = useRef(false);

  const question = start?.questions[index] ?? null;
  const total = start?.questions.length ?? 0;
  const answeredCount = useMemo(
    () => Object.values(answers).filter((answer) => answer.selectedIndex !== undefined || (answer.selectedText ?? "").trim() !== "").length,
    [answers],
  );

  const submit = useCallback(
    async (force = false) => {
      if (!start || busy) return;
      if (!force) {
        const missing = start.questions.length - answeredCount;
        if (missing > 0 && !window.confirm(`Masih ada ${missing} soal belum dijawab. Kumpulkan sekarang?`)) return;
      }
      setBusy(true);
      setError(null);
      try {
        const payload = {
          token: start.token,
          answers: start.questions.map((item) => {
            const answer = answers[item.id] ?? {};
            return {
              questionId: item.id,
              ...(item.type === "multiple_choice"
                ? { selectedIndex: answer.selectedIndex ?? null }
                : { selectedText: (answer.selectedText ?? "").trim() || null }),
            };
          }),
        };
        const response = await api.post<TrialResult>("/public/trial/submit", payload);
        setResult(response);
        setStage("result");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (caught) {
        setError(caught instanceof ApiError ? caught.message : "Jawaban gagal dikumpulkan. Coba lagi.");
      } finally {
        setBusy(false);
      }
    },
    [answeredCount, answers, busy, start],
  );

  useEffect(() => {
    if (stage !== "run") return;
    const timer = window.setInterval(() => {
      setRemaining((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== "run" || remaining > 0 || autoSubmitted.current) return;
    autoSubmitted.current = true;
    void submit(true);
  }, [remaining, stage, submit]);

  useEffect(() => {
    if (stage !== "run" || !question || question.type !== "multiple_choice") return;
    const onKey = (event: KeyboardEvent) => {
      const numeric = Number(event.key);
      if (!Number.isInteger(numeric) || numeric < 1 || numeric > question.options.length) return;
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      event.preventDefault();
      setAnswers((current) => ({ ...current, [question.id]: { selectedIndex: numeric - 1 } }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [question, stage]);

  async function begin() {
    setStage("loading");
    setError(null);
    setAnswers({});
    setIndex(0);
    setResult(null);
    autoSubmitted.current = false;
    try {
      const payload = await api.get<TrialStart>(`/public/trial?subtest=${subtest}`);
      setStart(payload);
      setRemaining(Math.ceil(payload.questions.length * SUBTESTS[payload.subtest].secondsPerQuestion));
      setStage("run");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Soal belum bisa dimuat. Coba lagi.");
      setStage("lobby");
    }
  }

  function reset() {
    setStage("lobby");
    setStart(null);
    setResult(null);
    setAnswers({});
    setIndex(0);
    setRemaining(0);
    setError(null);
  }

  if (stage === "lobby" || stage === "loading") {
    return (
      <div className="container-x max-w-4xl py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-center">
          <div>
            <p className="mono-label">Gratis · tanpa akun</p>
            <h1 className="mt-3 text-[clamp(2.2rem,5vw,3.8rem)] font-bold">Coba 10 soal dulu. Tanpa akun.</h1>
            <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-ink-soft">
              Pilih subtes, kerjakan 10 soal, lalu baca pembahasan setiap jawaban. Timer mengikuti waktu resmi per soal.
            </p>
            <div className="mt-6 flex items-center gap-3 text-[0.8rem] text-ink-soft">
              <Pena size={44} />
              <span>Tidak ada data yang disimpan. Hasil hanya tampil di perangkatmu.</span>
            </div>
          </div>
          <KecaMascot size={190} mood="pointing" className="mx-auto" />
        </div>

        {error ? <div className="mt-6"><Alert tone="danger">{error}</Alert></div> : null}

        <fieldset className="mt-8">
          <legend className="mono-label">Pilih subtes</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {(["PK", "PM", "PU"] as const).map((code) => {
              const meta = SUBTESTS[code];
              const active = subtest === code;
              return (
                <label
                  key={code}
                  className={cn(
                    "relative cursor-pointer rounded-2xl border p-4 transition-colors",
                    active ? "border-brand-deep bg-brand-deep text-paper" : "border-line bg-surface hover:border-brand/40",
                  )}
                >
                  <input
                    type="radio"
                    name="subtest"
                    value={code}
                    checked={active}
                    onChange={() => setSubtest(code)}
                    className="sr-only"
                  />
                  <div className="flex items-center justify-between">
                    <span className={cn("font-mono text-[0.62rem] tracking-[0.16em]", active ? "text-lime" : "text-brand")}>{code}</span>
                    <span className={cn("size-2 rounded-full", active ? "bg-lime" : "bg-line")} aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-display text-[1.05rem] font-semibold leading-tight">{meta.name}</p>
                  <p className={cn("mt-2 text-[0.74rem]", active ? "text-paper/70" : "text-ink-soft")}>
                    {meta.utbkQuestions} soal · {meta.utbkMinutes === 42.5 ? "42,5" : meta.utbkMinutes} menit
                  </p>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={() => void begin()} loading={stage === "loading"}>
            {stage === "loading" ? "Menyiapkan soal" : "Mulai kuis"}
          </Button>
          <span className="text-[0.78rem] text-ink-soft">10 soal acak dari bank soal aktif.</span>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {[
            ["01", "Jawab 10 soal", "Pilihan ganda atau isian singkat."],
            ["02", "Lihat hasil", "Skor, waktu, dan jawabanmu."],
            ["03", "Baca kenapa", "Setiap soal punya pembahasan."],
          ].map(([step, title, body]) => (
            <div key={step} className="rounded-2xl border border-line bg-surface p-4">
              <p className="font-mono text-[0.62rem] text-brand">{step}</p>
              <p className="mt-2 font-semibold">{title}</p>
              <p className="mt-1 text-[0.8rem] text-ink-soft">{body}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-[0.84rem] text-ink-soft">
          Sudah selesai? <Link href="/daftar" className="font-semibold text-brand-deep underline underline-offset-4">Daftar akun</Link> untuk menyimpan progres.
        </p>
      </div>
    );
  }

  if (stage === "run" && start && question) {
    const answer = answers[question.id] ?? {};
    const progress = total ? Math.round(((index + 1) / total) * 100) : 0;
    const low = remaining < 60;
    return (
      <div className="container-x max-w-5xl py-6 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge tone="brand">{start.subtest}</Badge>
            <span className="text-[0.8rem] text-ink-soft">Soal {index + 1} dari {total}</span>
          </div>
          <div className={cn("rounded-full px-4 py-2 font-mono text-[0.86rem]", low ? "bg-danger text-white" : "bg-brand-deep text-lime")} role="timer" aria-live="off">
            {mmss(remaining)}
          </div>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_13rem]">
          <article className="card p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.62rem] tracking-[0.14em] text-ink-soft">SOAL {String(index + 1).padStart(2, "0")}</span>
              <Badge tone={question.difficulty === "hard" ? "amber" : question.difficulty === "easy" ? "lime" : "muted"}>
                {DIFFICULTY[question.difficulty]}
              </Badge>
            </div>

            {question.stimulusHtml ? (
              <div className="mt-4 rounded-xl border border-line bg-paper p-4">
                <RichText html={question.stimulusHtml} />
              </div>
            ) : null}
            <div className="mt-4 text-[1.05rem] font-medium leading-relaxed">
              <RichText html={question.promptHtml} />
            </div>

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
                      onClick={() => setAnswers((current) => ({ ...current, [question.id]: { selectedIndex: optionIndex } }))}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors",
                        selected ? "border-brand-deep bg-brand/10" : "border-line bg-surface hover:border-brand/40",
                      )}
                    >
                      <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border font-mono text-[0.7rem]", selected ? "border-brand-deep bg-brand-deep text-paper" : "border-line bg-paper")}>
                        {option.label}
                      </span>
                      <span className="pt-0.5 text-[0.92rem]"><RichText html={option.html} /></span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5">
                <label htmlFor="jawaban-singkat" className="mono-label">Jawaban singkat</label>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    id="jawaban-singkat"
                    value={answer.selectedText ?? ""}
                    onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: { selectedText: event.target.value } }))}
                    inputMode="decimal"
                    autoComplete="off"
                    className="min-h-12 w-full rounded-xl border border-line bg-surface px-4 font-mono text-[1rem] outline-none focus:border-brand"
                    placeholder="Tulis jawaban"
                  />
                  {question.answerUnit ? <span className="shrink-0 rounded-lg bg-paper px-3 py-2 font-mono text-[0.8rem] text-ink-soft">{question.answerUnit}</span> : null}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
              <Button variant="secondary" size="sm" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0}>
                Sebelumnya
              </Button>
              <div className="flex gap-2">
                {index < total - 1 ? (
                  <Button size="sm" onClick={() => setIndex((value) => Math.min(total - 1, value + 1))}>Berikutnya</Button>
                ) : (
                  <Button size="sm" onClick={() => void submit()} loading={busy}>Kumpulkan</Button>
                )}
              </div>
            </div>
            {error ? <div className="mt-3"><Alert tone="danger">{error}</Alert></div> : null}
          </article>

          <aside className="card h-fit p-4">
            <div className="flex items-center justify-between">
              <p className="mono-label">Navigasi</p>
              <span className="font-mono text-[0.7rem]">{answeredCount}/{total}</span>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1.5">
              {start.questions.map((item, itemIndex) => {
                const filled = (answers[item.id]?.selectedIndex !== undefined) || (answers[item.id]?.selectedText ?? "").trim() !== "";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndex(itemIndex)}
                    aria-label={`Soal ${itemIndex + 1}${filled ? ", sudah dijawab" : ""}`}
                    aria-current={itemIndex === index ? "true" : undefined}
                    className={cn(
                      "grid size-9 place-items-center rounded-lg border font-mono text-[0.72rem]",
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
            <Button variant="secondary" size="sm" className="mt-4 w-full" onClick={() => void submit()} loading={busy}>
              Selesai
            </Button>
            <p className="mt-2 text-center text-[0.66rem] text-ink-soft">Jawaban belum dikirim ke server sampai kamu kumpulkan.</p>
          </aside>
        </div>
      </div>
    );
  }

  if (stage === "result" && result) {
    return (
      <div className="container-x max-w-4xl py-10">
        <div className="card relative overflow-hidden p-6 text-center sm:p-8">
          <div aria-hidden="true" className="absolute -right-8 -top-8 size-40 rounded-full bg-lime/30 blur-2xl" />
          <p className="mono-label">Hasil kuis {result.subtest}</p>
          <p className="mt-3 font-display text-[4.5rem] font-bold leading-none text-brand-deep">{result.score}</p>
          <p className="mt-1 text-[0.85rem] text-ink-soft">dari 100</p>
          <p className="mt-3 text-[1rem] font-medium">{result.correct} benar dari {formatNumber(result.total)} soal</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/daftar" variant="primary" size="md">Simpan progres dengan akun</ButtonLink>
            <Button variant="secondary" size="md" onClick={reset}>Coba subtes lain</Button>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Pembahasan setiap soal</h2>
          {result.items.map((item, itemIndex) => {
            const selectedLabel = item.type === "multiple_choice" ? item.options[item.selectedIndex ?? -1]?.label : item.selectedText;
            const correctLabel = item.type === "multiple_choice" ? item.options[item.answerIndex ?? -1]?.label : item.answerText;
            return (
              <article key={item.id} className={cn("card p-5", item.isCorrect ? "border-brand/30" : "border-amber/60")}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[0.62rem] tracking-[0.14em] text-ink-soft">SOAL {String(itemIndex + 1).padStart(2, "0")}</span>
                  <Badge tone={item.isCorrect ? "lime" : "amber"}>{item.isCorrect ? "Benar" : "Belum tepat"}</Badge>
                </div>
                {item.stimulusHtml ? <div className="mt-3 rounded-xl border border-line bg-paper p-4"><RichText html={item.stimulusHtml} /></div> : null}
                <div className="mt-3 text-[1rem] font-medium"><RichText html={item.promptHtml} /></div>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-xl bg-paper p-3">
                    <p className="mono-label">Jawabanmu</p>
                    <p className="mt-1 text-[0.92rem] font-medium">
                      {selectedLabel ? `${item.type === "multiple_choice" ? `${selectedLabel}. ` : ""}${item.type === "multiple_choice" ? "" : selectedLabel}` : "Tidak dijawab"}
                    </p>
                    {item.type === "multiple_choice" && item.selectedIndex != null ? (
                      <div className="mt-1 text-[0.84rem] text-ink-soft"><RichText html={item.options[item.selectedIndex]?.html ?? ""} /></div>
                    ) : null}
                  </div>
                  <div className="rounded-xl bg-brand/8 p-3">
                    <p className="mono-label text-brand-deep">Kunci</p>
                    <p className="mt-1 text-[0.92rem] font-medium">
                      {correctLabel ? `${item.type === "multiple_choice" ? `${correctLabel}. ` : ""}${item.type === "multiple_choice" ? "" : correctLabel}` : "—"}
                      {item.answerUnit ? ` ${item.answerUnit}` : ""}
                    </p>
                    {item.type === "multiple_choice" && item.answerIndex != null ? (
                      <div className="mt-1 text-[0.84rem] text-ink-soft"><RichText html={item.options[item.answerIndex]?.html ?? ""} /></div>
                    ) : null}
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-brand-deep p-4 text-paper">
                  <p className="font-mono text-[0.55rem] tracking-[0.16em] text-lime">KENAPA</p>
                  {item.explanationHtml ? (
                    <RichText html={item.explanationHtml} className="mt-1 text-paper/85 [&_*]:text-paper/85" />
                  ) : (
                    <p className="mt-1 text-[0.86rem] leading-relaxed text-paper/75">Pembahasan lengkap ada di sesi kelas. Kunci jawaban tetap bisa kamu pakai untuk mengecek ulang.</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-line bg-surface p-5 text-center">
          <p className="font-display text-xl font-semibold">Mau progresmu tersimpan?</p>
          <p className="mt-1 text-[0.86rem] text-ink-soft">Daftar akun, tunggu verifikasi admin, lalu lanjut latihan per bab.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/daftar" size="md">Daftar akun</ButtonLink>
            <ButtonLink href="/" variant="secondary" size="md">Kembali ke beranda</ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
