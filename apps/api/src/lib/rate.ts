export interface RateRule {
  max: number;
  timeWindow: string;
}

/** Parse "10/15m", "5/h", "300/minute" into a Fastify rate-limit rule. */
export function parseRate(value: string, fallback: RateRule): RateRule {
  const match = /^(\d+)\s*\/\s*(\d*)\s*([smhd])$/.exec(value.trim());
  if (!match) return fallback;
  const max = Number(match[1]);
  const unit = match[3];
  const amount = Number(match[2] || "1");
  if (!max || max <= 0) return fallback;
  const multiplier = unit === "s" ? 1_000 : unit === "m" ? 60_000 : unit === "h" ? 3_600_000 : 86_400_000;
  return { max, timeWindow: String(amount * multiplier) };
}
