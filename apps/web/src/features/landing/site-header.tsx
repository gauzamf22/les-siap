"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LogoLockup } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "#cara", label: "Cara kerja" },
  { href: "#program", label: "Program" },
  { href: "#subtes", label: "Subtes" },
  { href: "#tutor", label: "Tutor" },
  { href: "#testimoni", label: "Cerita" },
  { href: "#faq", label: "FAQ" },
];

export function SiteHeader() {
  const [solid, setSolid] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setSolid(y > 24);
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const sections = LINKS.map((link) => document.querySelector(link.href)).filter(Boolean) as Element[];
    if (!sections.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-40"
    >
      <div className="container-x pt-3 sm:pt-5">
        <div
          className={cn(
            "flex items-center justify-between gap-4 rounded-full border px-3 py-2 transition-colors sm:px-4",
            solid ? "border-line bg-paper/95 shadow-soft backdrop-blur-md" : "border-transparent bg-paper/70 backdrop-blur-sm",
          )}
        >
          <Link href="/" aria-label="Les SIAP UTBK, beranda" className="shrink-0 rounded-full p-1">
            <LogoLockup />
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={active === link.href ? "location" : undefined}
                className={cn(
                  "rounded-full px-3 py-2 text-[0.83rem] font-medium transition-colors hover:bg-ink/5 hover:text-ink",
                  active === link.href ? "bg-lime/35 text-brand-deep" : "text-ink-soft",
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 sm:flex">
            <Link href="/masuk" className="rounded-full px-3 py-2 text-[0.84rem] font-semibold text-ink-soft hover:text-ink">
              Masuk
            </Link>
            <ButtonLink href="/coba" variant="primary" size="sm">
              Coba gratis
            </ButtonLink>
          </div>

          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-line bg-surface sm:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span className={cn("absolute left-0 top-0 h-0.5 w-5 rounded bg-ink transition-transform", open && "translate-y-[5px] rotate-45")} />
              <span className={cn("absolute left-0 top-[5px] h-0.5 w-5 rounded bg-ink transition-opacity", open && "opacity-0")} />
              <span className={cn("absolute left-0 top-[10px] h-0.5 w-5 rounded bg-ink transition-transform", open && "-translate-y-[5px] -rotate-45")} />
            </span>
          </button>
        </div>

        <div aria-hidden="true" className="mx-4 mt-2 h-0.5 overflow-hidden rounded-full bg-line/70 sm:mx-6">
          <div className="h-full origin-left rounded-full bg-brand transition-transform duration-150" style={{ transform: `scaleX(${progress})` }} />
        </div>

        {open ? (
          <div id="menu-mobile" className="mt-2 rounded-3xl border border-line bg-surface p-3 shadow-lift sm:hidden">
            <nav aria-label="Navigasi ponsel" className="grid gap-1">
              {LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-2xl px-4 py-3 text-[0.95rem] font-medium hover:bg-paper"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <ButtonLink href="/masuk" variant="secondary" size="sm" className="w-full">
                Masuk
              </ButtonLink>
              <ButtonLink href="/coba" variant="primary" size="sm" className="w-full">
                Coba gratis
              </ButtonLink>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
