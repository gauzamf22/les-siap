import { describe, expect, it } from "vitest";
import { XP_COMPLETION_BONUS, XP_PER_CORRECT } from "@lessiap/shared";
import { computeXp, gradeAnswer } from "../src/lib/scoring.js";

const mc = {
  type: "multiple_choice" as const,
  options: [
    { label: "A", html: "1" },
    { label: "B", html: "2" },
    { label: "C", html: "2/3" },
    { label: "D", html: "4/5" },
  ],
  answerIndex: 2,
  answerText: "2/3",
};

const isian = {
  type: "short_answer" as const,
  options: [],
  answerIndex: null,
  answerText: "2812",
};

describe("gradeAnswer", () => {
  it("scores multiple choice only on the exact option index", () => {
    expect(gradeAnswer(mc, 2, null)).toBe(true);
    expect(gradeAnswer(mc, 1, null)).toBe(false);
    expect(gradeAnswer(mc, null, null)).toBe(false);
    expect(gradeAnswer(mc, 9, null)).toBe(false);
  });

  it("scores short answers after canonicalization and rejects unanswered", () => {
    expect(gradeAnswer(isian, null, " 2.812 ")).toBe(true);
    expect(gradeAnswer(isian, null, "2.813")).toBe(false);
    expect(gradeAnswer(isian, null, "   ")).toBe(false);
    expect(gradeAnswer(isian, null, null)).toBe(false);
    expect(gradeAnswer(isian, 0, undefined)).toBe(false);
  });
});

describe("computeXp", () => {
  it("awards per correct answer plus completion bonus only when submitted in time", () => {
    expect(computeXp(5, false)).toBe(5 * XP_PER_CORRECT + XP_COMPLETION_BONUS);
    expect(computeXp(5, true)).toBe(5 * XP_PER_CORRECT);
    expect(computeXp(0, false)).toBe(XP_COMPLETION_BONUS);
    expect(computeXp(0, true)).toBe(0);
  });
});
