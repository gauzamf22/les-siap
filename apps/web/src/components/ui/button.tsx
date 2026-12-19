import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "lime" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-[transform,background-color,box-shadow,color] duration-200 disabled:cursor-not-allowed disabled:opacity-60 active:translate-y-px focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand";

const variants: Record<Variant, string> = {
  primary: "bg-brand-deep text-paper hover:bg-ink shadow-[0_8px_24px_-14px_rgba(11,61,46,0.9)]",
  secondary: "border border-line bg-surface text-ink hover:border-brand/50 hover:bg-paper",
  lime: "bg-lime text-brand-deep hover:brightness-95 shadow-[0_8px_24px_-16px_rgba(11,61,46,0.6)]",
  ghost: "text-ink-soft hover:bg-ink/5 hover:text-ink",
  danger: "bg-danger text-white hover:brightness-95",
};

const sizes: Record<Size, string> = {
  sm: "min-h-9 px-3.5 text-[0.82rem]",
  md: "min-h-11 px-5 text-[0.9rem]",
  lg: "min-h-13 px-7 text-[0.98rem]",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  loading,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} disabled={props.disabled || loading} {...props}>
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  target,
  rel,
  prefetch,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  target?: string;
  rel?: string;
  prefetch?: boolean;
}) {
  return (
    <Link href={href} prefetch={prefetch} target={target} rel={rel} className={cn(base, variants[variant], sizes[size], className)}>
      {children}
    </Link>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent", className)}
    />
  );
}
