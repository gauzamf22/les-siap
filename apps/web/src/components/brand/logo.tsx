interface MarkProps {
  size?: number;
  className?: string;
  title?: string;
}

export function LogoMark({ size = 40, className, title = "Les SIAP UTBK" }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label={title}
      className={className}
      fill="none"
    >
      <rect width="40" height="40" rx="12" fill="#0B3D2E" />
      <path
        d="M27.4 12.6c-1.9-1.7-4.6-2.6-7.2-2.2-3.4.5-5.8 3-5.6 6.1.2 3.2 3 4.5 6.3 4.8 2.5.2 4.2.9 4.3 2.4.1 1.6-1.6 2.6-3.7 2.7-2.4.1-4.6-.8-6.4-2.5"
        stroke="#FBF6E9"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path d="M22 7.4c.4-2.2 2-3.9 4.2-4.4-.2 2.3-1.8 4.1-4.2 4.4Z" fill="#D8F25E" />
      <path d="M25.6 32.6 28 35l5.2-6" stroke="#FBF6E9" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LogoLockup({ size = 38, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.35rem] font-bold tracking-[-0.06em] text-ink">SIAP</span>
        <span className="font-mono text-[0.5rem] tracking-[0.18em] text-ink-soft">UTBK 2027</span>
      </span>
    </span>
  );
}
