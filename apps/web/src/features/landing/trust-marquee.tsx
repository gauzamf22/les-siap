import { TRUST_ITEMS } from "@/content/landing";

export function TrustMarquee() {
  const items = [...TRUST_ITEMS, ...TRUST_ITEMS];
  return (
    <section aria-label="Ringkasan materi" className="border-y border-line bg-brand-deep py-4 text-paper">
      <div className="group flex overflow-hidden">
        <div className="flex min-w-full shrink-0 animate-marquee items-center gap-8 group-hover:[animation-play-state:paused]">
          {items.map((item, index) => (
            <span key={`${item}-${index}`} className="flex items-center gap-8 whitespace-nowrap font-mono text-[0.7rem] tracking-[0.16em] uppercase">
              <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="flex min-w-full shrink-0 animate-marquee items-center gap-8 group-hover:[animation-play-state:paused]">
          {items.map((item, index) => (
            <span key={`dup-${item}-${index}`} className="flex items-center gap-8 whitespace-nowrap font-mono text-[0.7rem] tracking-[0.16em] uppercase">
              <span className="size-1.5 rounded-full bg-lime" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
