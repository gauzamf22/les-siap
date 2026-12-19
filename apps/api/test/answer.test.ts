import { describe, expect, it } from "vitest";
import { canonicalAnswer, isShortAnswerCorrect } from "@lessiap/shared";

describe("canonicalAnswer", () => {
  it("normalizes spacing, case, thousands dots, commas, and numeric forms", () => {
    expect(canonicalAnswer("  2.812 ")).toBe("2812");
    expect(canonicalAnswer("2,5")).toBe("2.5");
    expect(canonicalAnswer("3 1/4")).toBe("31/4");
    expect(canonicalAnswer("  4/8 ")).toBe("4/8");
    expect(canonicalAnswer("12.500,00")).toBe("12500");
    expect(canonicalAnswer("-1.250,5")).toBe("-1250.5");
    expect(canonicalAnswer("")).toBe("");
  });

  it("matches equivalent short answers and rejects empty or wrong keys", () => {
    expect(isShortAnswerCorrect(" 2.812 ", "2812")).toBe(true);
    expect(isShortAnswerCorrect("2,50", "2.5")).toBe(true);
    expect(isShortAnswerCorrect("2813", "2812")).toBe(false);
    expect(isShortAnswerCorrect("", "")).toBe(false);
    expect(isShortAnswerCorrect(null, "10")).toBe(false);
  });
});
