const JAKARTA_OFFSET_MS = 7 * 3600_000;

export function jakartaDate(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  const shifted = new Date(date.getTime() + JAKARTA_OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
}

export function computeStreak(dates: Array<Date | string>, today = new Date()): number {
  const days = new Set(dates.map((d) => jakartaDate(d)));
  if (days.size === 0) return 0;
  let cursor = new Date(today.getTime() + JAKARTA_OFFSET_MS);
  let streak = 0;
  // A streak may start yesterday when today is not done yet.
  if (!days.has(cursor.toISOString().slice(0, 10))) {
    cursor = new Date(cursor.getTime() - 86400_000);
    if (!days.has(cursor.toISOString().slice(0, 10))) return 0;
  }
  for (;;) {
    const key = cursor.toISOString().slice(0, 10);
    if (!days.has(key)) break;
    streak += 1;
    cursor = new Date(cursor.getTime() - 86400_000);
  }
  return streak;
}

export function displayName(name: string, optIn = true): string {
  if (!optIn) return "Siswa SIAP";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Siswa";
  if (parts.length === 1) return parts[0]!;
  return `${parts[0]} ${parts[parts.length - 1]![0]}.`;
}

export function percent(correct: number, total: number): number {
  if (!total) return 0;
  return Math.round((correct / total) * 100);
}

export function lastNDays(n: number, end = new Date()): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    out.push(jakartaDate(new Date(end.getTime() - i * 86400_000)));
  }
  return out;
}
