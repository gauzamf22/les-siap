/**
 * Exact normalization used by the source module to score short answers.
 * Trim, uppercase, drop whitespace, remove thousands dots, comma to dot,
 * and reduce numeric strings through parseFloat.
 */
export function canonicalAnswer(value: string | null | undefined): string {
  let s = String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/\s/g, "");
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "");
  s = s.replace(",", ".");
  if (/^-?\d*\.?\d+$/.test(s)) s = String(parseFloat(s));
  return s;
}

export function isShortAnswerCorrect(selected: string | null | undefined, key: string | null | undefined): boolean {
  const a = canonicalAnswer(selected);
  const b = canonicalAnswer(key);
  return a.length > 0 && a === b;
}
