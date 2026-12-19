import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  brand: "bg-brand/10 text-brand-deep border-brand/20",
  lime: "bg-lime/45 text-brand-deep border-lime",
  amber: "bg-amber/25 text-ink border-amber/60",
  danger: "bg-danger/10 text-danger border-danger/30",
  muted: "bg-paper text-ink-soft border-line",
} as const;

export function Badge({
  children,
  tone = "muted",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.72rem] font-semibold", tones[tone], className)}>
      {children}
    </span>
  );
}
