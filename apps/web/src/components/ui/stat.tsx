import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function StatCard({
  label,
  value,
  hint,
  accent,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  accent?: "brand" | "lime" | "amber";
  className?: string;
}) {
  const bar = { brand: "bg-brand", lime: "bg-lime", amber: "bg-amber" } as const;
  return (
    <div className={cn("card relative overflow-hidden p-5", className)}>
      <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-1", bar[accent ?? "brand"])} />
      <p className="mono-label">{label}</p>
      <p className="mt-2 font-display text-[2rem] font-bold leading-none tracking-[-0.04em]">{value}</p>
      {hint ? <p className="mt-2 text-[0.8rem] text-ink-soft">{hint}</p> : null}
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="flex items-center justify-between text-[0.78rem] text-ink-soft">
        <span>{label}</span>
        <span className="font-mono">{safe}%</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${safe}%` }} />
      </div>
    </div>
  );
}
