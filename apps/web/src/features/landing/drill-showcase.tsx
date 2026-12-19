"use client";

import { useState } from "react";
import { SectionHeading } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { Pena } from "@/components/characters/keca";
import { cn } from "@/lib/cn";

const ITEMS = [
  { n: "01", label: "Pilih jawaban", detail: "Klik opsi atau tekan angka 1 sampai 5. Jawaban tersimpan di perangkat sebelum dikumpulkan." },
  { n: "02", label: "Kumpulkan", detail: "Timer berhenti. Skor dan XP dihitung sekali, di server, dalam satu transaksi." },
  { n: "03", label: "Baca kenapa", detail: "Jawabanmu, kunci, dan pembahasan tampil berdampingan untuk setiap soal." },
];

const OPTIONS = [
  { label: "A", text: "17" },
  { label: "B", text: "19" },
  { label: "C", text: "21" },
  { label: "D", text: "23" },
];

const ANSWER = "19";

export function DrillShowcase() {
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked === ANSWER;

  return (
    <section className="bg-surface py-20 sm:py-28">
      <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <SectionHeading
            eyebrow="Latihan"
            title={<>Bukan cuma nilai. Ada alasannya.</>}
            lead="Antarmuka latihan dibuat tenang: satu fokus, timer jelas, dan pembahasan yang bisa dibaca tanpa scroll jauh."
          />
          <div className="mt-8 grid gap-3">
            {ITEMS.map((item) => (
              <div key={item.n} className="flex gap-4 rounded-2xl border border-line bg-paper p-4">
                <span className="font-mono text-[0.68rem] text-brand">{item.n}</span>
                <div>
                  <p className="font-semibold">{item.label}</p>
                  <p className="mt-1 text-[0.84rem] leading-relaxed text-ink-soft">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-3">
            <Pena size={54} />
            <p className="text-[0.8rem] text-ink-soft">Tekan 1 sampai 5 untuk menjawab lebih cepat di desktop. Contoh di samping bisa kamu klik.</p>
          </div>
        </div>

        <div className="card relative overflow-hidden p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-danger" aria-hidden="true" />
              <span className="font-mono text-[0.62rem] tracking-[0.12em] text-ink-soft">LATIHAN · PK03</span>
            </div>
            <span className="rounded-full bg-brand-deep px-3 py-1 font-mono text-[0.66rem] text-lime">08:42</span>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <Badge tone="brand">Soal 4 dari 12</Badge>
            <span className="font-mono text-[0.62rem] text-ink-soft">Bilangan</span>
          </div>

          <p className="mt-4 font-display text-[1.12rem] font-semibold leading-snug">
            Jika x = 2 dan y = 3, berapakah nilai dari (x + y)² − xy?
          </p>

          <div className="mt-4 grid gap-2" role="radiogroup" aria-label="Contoh soal latihan">
            {OPTIONS.map((option) => {
              const isAnswer = option.text === ANSWER;
              const isPicked = option.text === picked;
              return (
                <button
                  key={option.label}
                  type="button"
                  role="radio"
                  aria-checked={isPicked}
                  onClick={() => setPicked(option.text)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                    "cursor-pointer hover:border-brand/40 hover:bg-paper",
                    !isPicked && "border-line bg-surface",
                    isPicked && isAnswer && "border-brand/50 bg-lime/25",
                    isPicked && !isAnswer && "border-amber bg-amber/20",
                    picked !== null && !isPicked && isAnswer && "border-brand/40 bg-lime/10",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-7 place-items-center rounded-lg border font-mono text-[0.7rem]",
                      isPicked && isAnswer ? "border-brand-deep bg-brand-deep text-paper" : "border-line bg-paper",
                    )}
                  >
                    {option.label}
                  </span>
                  <span className="text-[0.9rem]">{option.text}</span>
                  {isPicked ? (
                    <span className={cn("ml-auto text-[0.7rem] font-semibold", isAnswer ? "text-brand-deep" : "text-ink-soft")}>
                      {isAnswer ? "Benar" : "Coba lagi"}
                    </span>
                  ) : picked !== null && isAnswer ? (
                    <span className="ml-auto text-[0.7rem] font-semibold text-brand-deep">Kunci</span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {picked ? (
            <div className="mt-4 rounded-2xl bg-brand-deep p-4 text-paper">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[0.55rem] tracking-[0.16em] text-lime">KENAPA</p>
                <span className="font-mono text-[0.55rem] text-paper/50">
                  {correct ? "JAWABANMU TEPAT" : "LIHAT KUNCI"}
                </span>
              </div>
              <p className="mt-2 text-[0.84rem] leading-relaxed text-paper/85">
                (2 + 3)² − 2×3 = 25 − 6 = 19. Kerjakan tanda kurung dulu, lalu perkalian, baru pengurangan.
              </p>
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-line bg-paper px-4 py-3 text-[0.8rem] text-ink-soft">
              Pembahasan muncul setelah kamu memilih jawaban.
            </p>
          )}

          <div className="mt-4 flex items-center justify-between">
            <span className="font-mono text-[0.58rem] text-ink-soft">4 / 12</span>
            <div className="h-1.5 w-32 overflow-hidden rounded-full bg-line"><div className="h-full w-1/3 rounded-full bg-brand" /></div>
            <span className="font-mono text-[0.58rem] text-ink-soft">TERJAWAB</span>
          </div>
        </div>
      </div>
    </section>
  );
}
