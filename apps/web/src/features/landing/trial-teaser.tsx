"use client";

import { useState } from "react";
import { KecaMascot } from "@/components/characters/keca";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

const OPTIONS = ["2/3", "3/4", "4/5"];
const ANSWER = "4/5";

export function TrialTeaser() {
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked === ANSWER;

  return (
    <section className="py-20 sm:py-28">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[28px] border border-brand-deep/20 bg-brand-deep px-6 py-10 text-paper sm:px-10 sm:py-14">
          <div aria-hidden="true" className="absolute -right-10 -top-10 size-56 rounded-full bg-lime/20 blur-2xl" />
          <div aria-hidden="true" className="grid-paper absolute inset-0 opacity-10" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div>
              <p className="font-mono text-[0.66rem] tracking-[0.18em] text-lime uppercase">Gratis, tanpa akun</p>
              <h2 className="mt-4 text-[clamp(2rem,4vw,3.2rem)] font-bold text-paper">Coba 10 soal dulu. Baru putuskan.</h2>
              <p className="mt-4 max-w-lg text-[0.98rem] leading-relaxed text-paper/80">
                Pilih PK, PM, atau PU. Timer mengikuti waktu resmi. Setelah selesai, setiap soal menunjukkan jawabanmu, kunci, dan alasannya.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/coba" variant="lime" size="lg">Mulai kuis gratis <span aria-hidden="true">→</span></ButtonLink>
                <ButtonLink href="/daftar" variant="secondary" size="lg" className="border-paper/25 bg-transparent text-paper hover:bg-paper/10 hover:text-paper">
                  Daftar akun
                </ButtonLink>
              </div>
            </div>

            <div className="relative rounded-2xl border border-paper/15 bg-paper p-5 text-ink shadow-lift">
              <div className="flex items-center justify-between">
                <Badge tone="brand">PK · Contoh</Badge>
                <span className="font-mono text-[0.66rem] text-ink-soft">01:00</span>
              </div>
              <p className="mt-4 font-display text-[1.05rem] font-semibold leading-snug">Manakah pecahan yang paling besar?</p>
              <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Contoh soal pecahan">
                {OPTIONS.map((option) => {
                  const isAnswer = option === ANSWER;
                  const isPicked = option === picked;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={isPicked}
                      onClick={() => setPicked(option)}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-center font-mono text-[0.8rem] transition-colors",
                        "cursor-pointer hover:border-brand/50",
                        !isPicked && "border-line bg-surface",
                        isPicked && isAnswer && "border-brand bg-lime/40 text-brand-deep",
                        isPicked && !isAnswer && "border-amber bg-amber/30",
                        picked !== null && !isPicked && isAnswer && "border-brand/50 bg-brand/10 text-brand-deep",
                      )}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {picked ? (
                <div className="mt-4 rounded-xl bg-paper p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[0.55rem] tracking-[0.16em] text-brand">KENAPA</p>
                    <span className="font-mono text-[0.55rem] text-ink-soft">{correct ? "JAWABANMU TEPAT" : "LIHAT KUNCI"}</span>
                  </div>
                  <p className="mt-1 text-[0.8rem] leading-relaxed text-ink-soft">Samakan penyebut: 2/3 = 10/15, 3/4 = 11,25/15, 4/5 = 12/15. Jadi 4/5 paling besar.</p>
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-line px-3 py-2 text-[0.78rem] text-ink-soft">
                  Pembahasan muncul setelah kamu memilih jawaban.
                </p>
              )}
              <div className="absolute -bottom-6 -right-3 hidden sm:block"><KecaMascot size={92} mood="pointing" /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
