"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { PublicPackage } from "@lessiap/shared";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section";
import { formatIdr } from "@/lib/format";
import { whatsappHref } from "@/content/contact";
import { cn } from "@/lib/cn";

const MODES = [
  { id: "online", label: "Online", hint: "Dari mana saja" },
  { id: "offline", label: "Offline", hint: "Tatap muka di Jogja" },
] as const;

export function ProgramSwitcher({ packages }: { packages: PublicPackage[] }) {
  const [mode, setMode] = useState<"online" | "offline">("online");
  const shown = packages.filter((p) => p.mode === mode);

  return (
    <section id="program" className="scroll-mt-28 py-20 sm:py-28">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Program"
            title={<>Pilih ritme yang bisa kamu jaga.</>}
            lead="Empat paket, dua mode. Harga dan jam bisa berubah; yang tertera di sini adalah acuan awal."
          />
          <div className="inline-flex rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Mode kelas">
            {MODES.map((item) => (
              <button
                key={item.id}
                role="tab"
                aria-selected={mode === item.id}
                onClick={() => setMode(item.id)}
                className={cn(
                  "relative min-h-10 rounded-full px-4 py-2 text-[0.82rem] font-semibold transition-colors",
                  mode === item.id ? "text-paper" : "text-ink-soft hover:text-ink",
                )}
              >
                {mode === item.id ? (
                  <motion.span
                    layoutId="program-mode"
                    className="absolute inset-0 rounded-full bg-brand-deep"
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  />
                ) : null}
                <span className="relative">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-3 text-[0.8rem] text-ink-soft">{MODES.find((m) => m.id === mode)?.hint}</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {shown.map((pkg) => (
            <article key={pkg.id} className="card flex flex-col p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-lift">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="mono-label">{pkg.mode === "online" ? "Online" : "Offline · Jogja"}</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold">{pkg.name}</h3>
                </div>
                <span className="rounded-full bg-paper px-3 py-1 font-mono text-[0.62rem] text-ink-soft">
                  {pkg.sessionsPerMonth} SESI
                </span>
              </div>

              <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-soft">{pkg.description}</p>

              <div className="mt-5 flex items-end gap-2">
                <p className="font-display text-[2rem] font-bold leading-none">{formatIdr(pkg.priceIdr)}</p>
                <span className="pb-1 text-[0.78rem] text-ink-soft">/ bulan</span>
              </div>

              <ul className="mt-5 grid gap-2 text-[0.84rem]">
                {pkg.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-lime/60 text-[0.55rem] text-brand-deep">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-wrap gap-2 pt-6">
                <ButtonLink href="/daftar" variant="primary" size="sm">
                  Daftar
                </ButtonLink>
                <ButtonLink
                  href={whatsappHref(`Halo Kak Fikri, saya mau tanya paket ${pkg.name} Les SIAP UTBK.`)}
                  target="_blank"
                  rel="noreferrer noopener"
                  variant="secondary"
                  size="sm"
                >
                  Tanya admin
                </ButtonLink>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-5 text-[0.8rem] text-ink-soft">
          Belum yakin? Mulai dari <a href="/coba" className="font-semibold text-brand underline underline-offset-4">10 soal gratis</a> dulu, lalu tanya admin soal paket yang cocok.
        </p>
      </div>
    </section>
  );
}
