import { describe, expect, it } from "vitest";
import { canonicalAnswer } from "@lessiap/shared";

function fnv(s: string): number {
  let h = 2166136261;
  for (const ch of String(s)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

describe("module key recovery", () => {
  it("matches the encrypted key hash for the seeded PK01 answered question", () => {
    // Fixture from Modul UTBK 2027: PK01, paket 1, soal 1, isian key 2812 m, data-kh 3879177804.
    const value = canonicalAnswer(" 2.812 ");
    expect(value).toBe("2812");
    expect(fnv(`PK01|1|1|${value}`)).toBe(3879177804);
  });

  it("rejects a wrong canonical value", () => {
    expect(fnv(`PK01|1|1|${canonicalAnswer("2813")}`)).not.toBe(3879177804);
  });
});
