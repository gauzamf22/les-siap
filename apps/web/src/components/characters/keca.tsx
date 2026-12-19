import { Eyes } from "./eyes";

export type KecaMood = "idle" | "happy" | "thinking" | "sleepy" | "pointing";

interface KecaProps {
  mood?: KecaMood;
  size?: number;
  trackPointer?: boolean;
  className?: string;
}

export function KecaMascot({ mood = "idle", size = 160, trackPointer = true, className }: KecaProps) {
  const mouth =
    mood === "happy"
      ? "M76 118c8 10 22 10 30 0"
      : mood === "thinking"
        ? "M82 121c5 2 10 2 15 0"
        : mood === "sleepy"
          ? "M82 120c5 3 10 3 15 0"
          : "M81 118c6 6 14 6 20 0";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      role="img"
      aria-label="Keca, maskot Les SIAP UTBK"
      className={className}
    >
      <ellipse cx="100" cy="184" rx="46" ry="8" fill="#0B3D2E" opacity="0.12" />
      <path d="M100 44c-10-18-6-31 4-38 8 12 8 26-4 38Z" fill="#5F8F3A" />
      <path d="M104 42c14-15 28-15 39-8-9 13-24 17-39 8Z" fill="#D8F25E" />
      <path d="M100 44c-16-12-31-8-40 0 11 11 27 10 40 0Z" fill="#8FBF4A" />
      <path d="M100 40c-29 0-52 23-52 52v30c0 28 23 50 52 50s52-22 52-50V92c0-29-23-52-52-52Z" fill="#5F8F3A" stroke="#163A2B" strokeWidth="4" />
      <path d="M62 100c0-12 8-22 19-25 6 16 6 38 0 58-11-5-19-17-19-33Z" fill="#8FBF4A" opacity="0.65" />
      <ellipse cx="100" cy="128" rx="31" ry="26" fill="#FBF6E9" />
      <Eyes track={trackPointer} />
      <path d={mouth} stroke="#163A2B" strokeWidth="4" strokeLinecap="round" />
      <path d="M52 120c-10 2-14 9-12 16 8 2 14-3 16-10" fill="#5F8F3A" stroke="#163A2B" strokeWidth="4" strokeLinecap="round" />
      <path d="M148 120c10 2 14 9 12 16-8 2-14-3-16-10" fill="#5F8F3A" stroke="#163A2B" strokeWidth="4" strokeLinecap="round" />
      {mood === "thinking" ? (
        <g>
          <circle cx="158" cy="60" r="4" fill="#FBF6E9" stroke="#163A2B" strokeWidth="2.5" />
          <circle cx="170" cy="48" r="6" fill="#FBF6E9" stroke="#163A2B" strokeWidth="2.5" />
        </g>
      ) : null}
      {mood === "sleepy" ? <text x="142" y="70" fontSize="22" fill="#163A2B" fontFamily="monospace">z</text> : null}
      {mood === "pointing" ? (
        <path d="M150 138c16-6 28-16 34-30" stroke="#163A2B" strokeWidth="4" strokeLinecap="round" />
      ) : null}
    </svg>
  );
}

export function Pena({ size = 96, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" role="img" aria-label="Pena" className={className}>
      <path d="M26 96 84 24l16 12-52 74-22 6-4-20Z" fill="#D8F25E" stroke="#163A2B" strokeWidth="4" strokeLinejoin="round" />
      <path d="M84 24l7-9 16 12-7 9-16-12Z" fill="#FBF6E9" stroke="#163A2B" strokeWidth="4" />
      <circle cx="61" cy="59" r="11" fill="#FBF6E9" stroke="#163A2B" strokeWidth="4" />
      <circle cx="64" cy="59" r="4" fill="#163A2B" />
      <path d="M45 84c6 2 11 1 15-2" stroke="#163A2B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Buku({ size = 96, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" role="img" aria-label="Buku" className={className}>
      <path d="M22 26h58c10 0 18 8 18 18v52H40c-10 0-18-8-18-18V26Z" fill="#FBF6E9" stroke="#163A2B" strokeWidth="4" />
      <path d="M22 26c10 0 18 8 18 18v52c-10 0-18-8-18-18V26Z" fill="#E8E0CB" stroke="#163A2B" strokeWidth="4" />
      <path d="M67 24v34l9-7 9 7V24" fill="#D8F25E" stroke="#163A2B" strokeWidth="4" strokeLinejoin="round" />
      <path d="M48 62h26M48 74h20" stroke="#163A2B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
