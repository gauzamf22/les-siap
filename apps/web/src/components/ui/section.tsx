import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("mono-label flex items-center gap-2", className)}>
      <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-brand" />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-3xl", className)}>
      {eyebrow ? <Eyebrow className={align === "center" ? "justify-center" : undefined}>{eyebrow}</Eyebrow> : null}
      <h2 className="mt-3 text-[clamp(2rem,4.2vw,3.4rem)] font-bold">{title}</h2>
      {lead ? <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-ink-soft">{lead}</p> : null}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-start gap-2 p-6">
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="text-sm text-ink-soft">{body}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function Alert({ tone = "info", children }: { tone?: "info" | "danger" | "success"; children: ReactNode }) {
  const tones = {
    info: "border-brand/25 bg-brand/8 text-ink",
    danger: "border-danger/30 bg-danger/8 text-danger",
    success: "border-brand/30 bg-lime/30 text-brand-deep",
  } as const;
  return <div className={cn("rounded-xl border px-4 py-3 text-sm", tones[tone])} role={tone === "danger" ? "alert" : undefined}>{children}</div>;
}
