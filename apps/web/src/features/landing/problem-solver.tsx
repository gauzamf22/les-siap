"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PROBLEMS } from "@/content/landing";
import { KecaMascot } from "@/components/characters/keca";
import { SectionHeading } from "@/components/ui/section";
import { cn } from "@/lib/cn";

export function ProblemSolver() {
  const [active, setActive] = useState(0);
  const current = PROBLEMS[active] ?? PROBLEMS[0]!;

  return (
    <section className="bg-surface py-20 sm:py-28" aria-labelledby="masalah-title">
      <div className="container-x">
        <SectionHeading
          eyebrow="Kalau kamu merasa begini"
          title={<span id="masalah-title">Masalahnya bukan malas. Masalahnya arah.</span>}
          lead="Pilih yang paling dekat dengan kondisi kamu. Keca akan menunjukkan bagian mana yang membantu."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-wrap content-start gap-2" role="tablist" aria-label="Pilih masalah">
            {PROBLEMS.map((problem, index) => (
              <button
                key={problem.id}
                role="tab"
                aria-selected={active === index}
                aria-controls="solusi-panel"
                id={`masalah-${problem.id}`}
                onClick={() => setActive(index)}
                className={cn(
                  "min-h-11 rounded-full border px-4 py-2 text-left text-[0.84rem] font-medium transition-colors",
                  active === index
                    ? "border-brand-deep bg-brand-deep text-paper"
                    : "border-line bg-paper text-ink-soft hover:border-brand/40 hover:text-ink",
                )}
              >
                {problem.chip}
              </button>
            ))}
          </div>

          <div id="solusi-panel" role="tabpanel" aria-labelledby={`masalah-${current.id}`} className="card relative min-h-64 overflow-hidden p-6">
            <div aria-hidden="true" className="absolute -right-6 -top-8 size-32 rounded-full bg-lime/30 blur-2xl" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="mono-label">Solusinya</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold leading-tight">{current.title}</h3>
                  </div>
                  <KecaMascot size={96} mood={current.mood} />
                </div>
                <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-soft">{current.body}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
