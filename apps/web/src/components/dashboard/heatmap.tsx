import { cn } from "@/lib/cn";

const LEVELS = [
  "bg-line/60",
  "bg-brand/20",
  "bg-brand/45",
  "bg-brand/70",
  "bg-brand-deep",
];

export function Heatmap({ days }: { days: Array<{ date: string; count: number }> }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <div>
      <div className="grid grid-flow-col grid-rows-7 gap-1" role="img" aria-label="Heatmap aktivitas 12 minggu terakhir">
        {days.map((day) => {
          const level = day.count === 0 ? 0 : Math.min(4, Math.ceil((day.count / max) * 4));
          return (
            <span
              key={day.date}
              title={`${day.date}: ${day.count} latihan`}
              className={cn("aspect-square w-full min-w-2 rounded-[3px]", LEVELS[level])}
            />
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between text-[0.66rem] text-ink-soft">
        <span>12 minggu lalu</span>
        <span className="flex items-center gap-1">
          sedikit
          {LEVELS.map((level) => (
            <span key={level} className={cn("size-2.5 rounded-[2px]", level)} />
          ))}
          banyak
        </span>
      </div>
    </div>
  );
}
