"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const OPTIONS = [
  { label: "A", text: "2/3" },
  { label: "B", text: "3/4" },
  { label: "C", text: "4/5" },
];

const ANSWER = "4/5";

export function HeroDemoCard() {
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked === ANSWER;

  return (
    <div className="card gloss relative z-10 overflow-hidden p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="mono-label">Latihan hari ini</p>
          <p className="mt-1 font-display text-xl font-bold">Bilangan &amp; operasi</p>
        </div>
        <span className="rounded-full bg-brand/10 px-2.5 py-1 font-mono text-[0.65rem] text-brand-deep">12 SOAL</span>
      </div>

      <p className="mt-4 text-[0.82rem] text-ink-soft">Pecahan mana yang paling besar? Klik salah satu.</p>

      <div className="mt-3 space-y-2.5" role="radiogroup" aria-label="Contoh soal latihan bilangan">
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
                isPicked && isAnswer && "border-brand bg-lime/30",
                isPicked && !isAnswer && "border-amber bg-amber/20",
                picked !== null && !isPicked && isAnswer && "border-brand/40 bg-brand/5",
              )}
            >
              <span className="grid size-7 place-items-center rounded-lg border border-line bg-paper font-mono text-[0.7rem]">
                {option.label}
              </span>
              <span className="text-[0.9rem] font-medium">{option.text}</span>
              {isPicked ? (
                <span
                  className={cn(
                    "ml-auto text-[0.7rem] font-semibold",
                    isAnswer ? "text-brand" : "text-ink-soft",
                  )}
                >
                  {isAnswer ? "Benar" : "Coba lagi"}
                </span>
              ) : picked !== null && isAnswer ? (
                <span className="ml-auto text-[0.7rem] font-semibold text-brand">Kunci</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {picked ? (
        <div className="mt-4 rounded-xl bg-brand-deep p-3.5 text-paper">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[0.58rem] tracking-[0.16em] text-lime">KENAPA</p>
            <span className="font-mono text-[0.55rem] text-paper/60">{correct ? "JAWABANMU TEPAT" : "LIHAT KUNCI"}</span>
          </div>
          <p className="mt-1 text-[0.82rem] leading-relaxed text-paper/85">
            Samakan penyebut dulu: 2/3 = 10/15, 3/4 = 11,25/15, 4/5 = 12/15. Jadi 4/5 paling besar.
          </p>
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-line bg-paper px-3.5 py-3 text-[0.78rem] text-ink-soft">
          Pembahasan muncul setelah kamu memilih jawaban.
        </p>
      )}
    </div>
  );
}
