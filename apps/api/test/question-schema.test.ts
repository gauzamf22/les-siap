import { describe, expect, it } from "vitest";
import { questionInputSchema } from "@lessiap/shared";

const base = {
  chapterId: "PK01",
  promptHtml: "<p>Berapa hasil 1 + 1?</p>",
  stimulusHtml: null,
  explanationHtml: null,
  difficulty: "easy" as const,
  isActive: true,
};

describe("questionInputSchema", () => {
  it("accepts a valid multiple choice question", () => {
    const parsed = questionInputSchema.safeParse({
      ...base,
      type: "multiple_choice",
      options: [
        { label: "A", html: "1" },
        { label: "B", html: "2" },
      ],
      answerIndex: 1,
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects a multiple choice question with an out of range key", () => {
    const parsed = questionInputSchema.safeParse({
      ...base,
      type: "multiple_choice",
      options: [
        { label: "A", html: "1" },
        { label: "B", html: "2" },
      ],
      answerIndex: 2,
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.some((issue) => issue.path[0] === "answerIndex")).toBe(true);
    }
  });

  it("rejects a multiple choice question without a key or with a single option", () => {
    expect(
      questionInputSchema.safeParse({
        ...base,
        type: "multiple_choice",
        options: [
          { label: "A", html: "1" },
          { label: "B", html: "2" },
        ],
        answerIndex: null,
      }).success,
    ).toBe(false);
    expect(
      questionInputSchema.safeParse({
        ...base,
        type: "multiple_choice",
        options: [{ label: "A", html: "1" }],
        answerIndex: 0,
      }).success,
    ).toBe(false);
  });

  it("rejects a short answer question with an empty key", () => {
    const parsed = questionInputSchema.safeParse({
      ...base,
      type: "short_answer",
      options: [],
      answerText: "   ",
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.some((issue) => issue.path[0] === "answerText")).toBe(true);
    }
  });

  it("accepts a short answer question with a key", () => {
    expect(
      questionInputSchema.safeParse({
        ...base,
        type: "short_answer",
        options: [],
        answerText: "2812",
        answerUnit: "m",
      }).success,
    ).toBe(true);
  });
});
