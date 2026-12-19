import type { FastifyInstance } from "fastify";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import {
  DRILL_SIZE,
  drillCreateSchema,
  drillSubmitSchema,
  SUBTESTS,
  type DrillAttempt,
  type DrillPayload,
  type ReviewPayload,
} from "@lessiap/shared";
import { db } from "../../db/client.js";
import { attemptItems, attempts, chapters, questions, users } from "../../db/schema.js";
import { AppError, notFound, parse } from "../../lib/errors.js";
import { requireActive } from "../../lib/guards.js";
import { computeXp, gradeAnswer } from "../../lib/scoring.js";

const GRACE_MS = 30_000;
const idSchema = z.uuid();

type AttemptRow = typeof attempts.$inferSelect;
type QuestionRow = typeof questions.$inferSelect;
type ItemRow = typeof attemptItems.$inferSelect;

export function toAttemptDto(a: AttemptRow): DrillAttempt {
  return {
    id: a.id,
    chapterId: a.chapterId,
    mode: a.mode,
    status: a.status,
    totalQuestions: a.totalQuestions,
    correctCount: a.correctCount,
    score: a.score,
    xpAwarded: a.xpAwarded,
    startedAt: a.startedAt.toISOString(),
    expiresAt: a.expiresAt.toISOString(),
    submittedAt: a.submittedAt?.toISOString() ?? null,
    durationSeconds: a.durationSeconds,
  };
}

type ItemQuestion = Pick<
  QuestionRow,
  | "id"
  | "type"
  | "promptHtml"
  | "stimulusHtml"
  | "options"
  | "difficulty"
  | "answerUnit"
>;

type ReviewQuestion = ItemQuestion & Pick<QuestionRow, "answerIndex" | "answerText" | "explanationHtml">;

function publicItem(item: ItemRow, q: ItemQuestion) {
  return {
    itemId: item.id,
    position: item.position,
    questionId: q.id,
    type: q.type,
    promptHtml: q.promptHtml,
    stimulusHtml: q.stimulusHtml,
    options: q.options,
    difficulty: q.difficulty,
    answerUnit: q.answerUnit,
  };
}

function reviewItem(item: ItemRow, q: ReviewQuestion) {
  return {
    ...publicItem(item, q),
    selectedIndex: item.selectedIndex,
    selectedText: item.selectedText,
    isCorrect: item.isCorrect,
    answerIndex: q.answerIndex,
    answerText: q.answerText,
    explanationHtml: q.explanationHtml,
  };
}

async function loadAttempt(userId: string, id: string): Promise<AttemptRow> {
  const [row] = await db
    .select()
    .from(attempts)
    .where(and(eq(attempts.id, id), eq(attempts.userId, userId)))
    .limit(1);
  if (!row) throw notFound("Latihan");
  return row;
}

async function loadItems(attemptId: string) {
  return db
    .select({ item: attemptItems, question: questions })
    .from(attemptItems)
    .innerJoin(questions, eq(attemptItems.questionId, questions.id))
    .where(eq(attemptItems.attemptId, attemptId))
    .orderBy(asc(attemptItems.position));
}

async function reviewPayload(attempt: AttemptRow, rows: Array<{ item: ItemRow; question: ReviewQuestion }>): Promise<ReviewPayload> {
  const fresh = await db.select().from(attempts).where(eq(attempts.id, attempt.id)).limit(1);
  const current = fresh[0] ?? attempt;
  return {
    attempt: toAttemptDto(current),
    items: rows.map(({ item, question }) => reviewItem(item, question)),
  };
}

async function finalize(
  attempt: AttemptRow,
  answers: Array<{ itemId: string; selectedIndex?: number | null; selectedText?: string | null }>,
  expired: boolean,
): Promise<ReviewPayload> {
  const rows = await loadItems(attempt.id);
  const answerMap = new Map(answers.map((a) => [a.itemId, a]));
  const now = new Date();

  const outcome = await db.transaction(async (tx) => {
    const [locked] = await tx.select().from(attempts).where(eq(attempts.id, attempt.id)).for("update");
    if (!locked) throw notFound("Latihan");
    if (locked.status !== "in_progress") return false;

    let correct = 0;
    for (const { item, question } of rows) {
      const given = answerMap.get(item.id);
      const selectedIndex = given?.selectedIndex ?? item.selectedIndex ?? null;
      const selectedText = given?.selectedText ?? item.selectedText ?? null;
      const isCorrect = gradeAnswer(question, selectedIndex, selectedText);
      if (isCorrect) correct += 1;
      await tx
        .update(attemptItems)
        .set({
          selectedIndex,
          selectedText,
          isCorrect,
          answeredAt: selectedIndex != null || selectedText ? now : null,
        })
        .where(eq(attemptItems.id, item.id));
    }

    const total = rows.length;
    const score = total ? Math.round((correct / total) * 100) : 0;
    const xp = computeXp(correct, expired);
    await tx
      .update(attempts)
      .set({
        status: expired ? "expired" : "submitted",
        correctCount: correct,
        score,
        xpAwarded: xp,
        submittedAt: now,
        durationSeconds: Math.max(0, Math.round((now.getTime() - locked.startedAt.getTime()) / 1000)),
      })
      .where(eq(attempts.id, attempt.id));
    if (xp > 0) {
      await tx
        .update(users)
        .set({ xp: sql`${users.xp} + ${xp}`, updatedAt: now })
        .where(eq(users.id, locked.userId));
    }
    return true;
  });

  const freshRows = outcome ? await loadItems(attempt.id) : await loadItems(attempt.id);
  return reviewPayload(attempt, freshRows);
}

async function maybeExpire(attempt: AttemptRow): Promise<AttemptRow | null> {
  if (attempt.status !== "in_progress") return null;
  if (Date.now() > attempt.expiresAt.getTime() + GRACE_MS) {
    await finalize(attempt, [], true);
    const [fresh] = await db.select().from(attempts).where(eq(attempts.id, attempt.id)).limit(1);
    return fresh ?? attempt;
  }
  return null;
}

export async function drillsRoutes(app: FastifyInstance) {
  app.post("/drills", { config: { rateLimit: { max: 30, timeWindow: "1 hour" } } }, async (request, reply) => {
    const user = requireActive(request);
    const input = parse(drillCreateSchema, request.body);

    let subtest: "PK" | "PM" | "PU";
    let chapterId: string | null = null;
    if (input.chapterId) {
      const [chapter] = await db.select().from(chapters).where(eq(chapters.id, input.chapterId)).limit(1);
      if (!chapter) throw notFound("Bab");
      subtest = chapter.subtest as "PK" | "PM" | "PU";
      chapterId = chapter.id;
    } else {
      subtest = input.subtest!;
    }

    const selected = await db
      .select({
        id: questions.id,
        type: questions.type,
        promptHtml: questions.promptHtml,
        stimulusHtml: questions.stimulusHtml,
        options: questions.options,
        difficulty: questions.difficulty,
        answerUnit: questions.answerUnit,
      })
      .from(questions)
      .innerJoin(chapters, eq(questions.chapterId, chapters.id))
      .where(
        and(
          eq(questions.isActive, true),
          chapterId ? eq(questions.chapterId, chapterId) : eq(chapters.subtest, subtest),
        ),
      )
      .orderBy(sql`random()`)
      .limit(DRILL_SIZE);

    if (!selected.length) throw new AppError("NO_QUESTIONS", "Belum ada soal untuk pilihan ini.", 404);

    const seconds = Math.ceil(selected.length * SUBTESTS[subtest].secondsPerQuestion);
    const expiresAt = new Date(Date.now() + seconds * 1000);

    const created = await db.transaction(async (tx) => {
      const [attempt] = await tx
        .insert(attempts)
        .values({
          userId: user.id,
          chapterId,
          mode: "drill",
          status: "in_progress",
          totalQuestions: selected.length,
          expiresAt,
        })
        .returning();
      if (!attempt) throw new AppError("INTERNAL", "Latihan gagal dibuat.", 500);
      const items = await tx
        .insert(attemptItems)
        .values(
          selected.map((q, index) => ({
            attemptId: attempt.id,
            questionId: q.id,
            position: index + 1,
          })),
        )
        .returning();
      return { attempt, items };
    });

    reply.code(201);
    const payload: DrillPayload = {
      attempt: toAttemptDto(created.attempt),
      items: created.items.map((item, i) => publicItem(item, selected[i]!)),
    };
    return payload;
  });

  app.get("/drills/:id", async (request) => {
    const user = requireActive(request);
    const params = parse(z.object({ id: idSchema }), request.params);
    let attempt = await loadAttempt(user.id, params.id);
    const expired = await maybeExpire(attempt);
    if (expired) attempt = expired;

    const rows = await loadItems(attempt.id);
    if (attempt.status === "in_progress") {
      const payload: DrillPayload = {
        attempt: toAttemptDto(attempt),
        items: rows.map(({ item, question }) => publicItem(item, question)),
      };
      return payload;
    }
    const payload: ReviewPayload = {
      attempt: toAttemptDto(attempt),
      items: rows.map(({ item, question }) => reviewItem(item, question)),
    };
    return payload;
  });

  app.post(
    "/drills/:id/submit",
    { config: { rateLimit: { max: 60, timeWindow: "1 hour" } } },
    async (request) => {
      const user = requireActive(request);
      const params = parse(z.object({ id: idSchema }), request.params);
      const input = parse(drillSubmitSchema, request.body);
      const attempt = await loadAttempt(user.id, params.id);
      if (attempt.status !== "in_progress") {
        throw new AppError("ALREADY_SUBMITTED", "Latihan ini sudah dikumpulkan.", 409);
      }
      if (Date.now() > attempt.expiresAt.getTime() + GRACE_MS) {
        return finalize(attempt, [], true);
      }
      return finalize(attempt, input.answers, false);
    },
  );

  app.get("/drills/:id/review", async (request) => {
    const user = requireActive(request);
    const params = parse(z.object({ id: idSchema }), request.params);
    let attempt = await loadAttempt(user.id, params.id);
    if (attempt.status === "in_progress") {
      const expired = await maybeExpire(attempt);
      if (!expired) throw new AppError("NOT_SUBMITTED", "Kumpulkan latihan dulu untuk melihat pembahasan.", 409);
      attempt = expired;
    }
    const rows = await loadItems(attempt.id);
    return {
      attempt: toAttemptDto(attempt),
      items: rows.map(({ item, question }) => reviewItem(item, question)),
    } satisfies ReviewPayload;
  });
}
