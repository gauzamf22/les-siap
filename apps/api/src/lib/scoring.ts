import { canonicalAnswer, XP_COMPLETION_BONUS, XP_PER_CORRECT } from "@lessiap/shared";

export interface ScorableQuestion {
  type: "multiple_choice" | "short_answer";
  options: Array<{ label: string; html: string }>;
  answerIndex: number | null;
  answerText: string | null;
}

export function gradeAnswer(
  question: ScorableQuestion,
  selectedIndex: number | null | undefined,
  selectedText: string | null | undefined,
): boolean {
  if (question.type === "multiple_choice") {
    return (
      selectedIndex != null &&
      question.answerIndex != null &&
      selectedIndex === question.answerIndex &&
      selectedIndex >= 0 &&
      selectedIndex < question.options.length
    );
  }
  const given = canonicalAnswer(selectedText);
  return given !== "" && given === canonicalAnswer(question.answerText);
}

export function computeXp(correct: number, expired: boolean): number {
  return correct * XP_PER_CORRECT + (expired ? 0 : XP_COMPLETION_BONUS);
}
