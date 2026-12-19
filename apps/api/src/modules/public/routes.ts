import type { FastifyInstance } from "fastify";
import { and, asc, count, eq, gt, inArray, sql } from "drizzle-orm";
import { env } from "../../env.js";
import { parseRate } from "../../lib/rate.js";
import { db } from "../../db/client.js";
import { announcements, chapters, classSessions, packages, questions, testimonials, users } from "../../db/schema.js";
import { AppError, parse } from "../../lib/errors.js";
import { canonicalAnswer, SUBTESTS, TRIAL_QUESTION_COUNT, trialQuerySchema, trialSubmitSchema } from "@lessiap/shared";
import { createTrialToken, verifyTrialToken } from "../../lib/trial-token.js";
import { chatRoutes } from "./chat.js";


const trialLimit = { config: { rateLimit: parseRate(env.RATE_LIMIT_TRIAL, { max: 20, timeWindow: "1 hour" }) } };

export async function publicRoutes(app: FastifyInstance) {
  await app.register(chatRoutes);
  app.get("/landing", async (_request, reply) => {
    const [pkgRows, testiRows, classRows, questionCount, chapterCount, studentCount] = await Promise.all([
      db
        .select()
        .from(packages)
        .where(eq(packages.isActive, true))
        .orderBy(asc(packages.sortOrder), asc(packages.priceIdr)),
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isPublished, true))
        .orderBy(asc(testimonials.sortOrder))
        .limit(6),
      db
        .select()
        .from(classSessions)
        .where(and(eq(classSessions.isPublished, true), gt(classSessions.startsAt, new Date())))
        .orderBy(asc(classSessions.startsAt))
        .limit(6),
      db.select({ n: count() }).from(questions).where(eq(questions.isActive, true)),
      db.select({ n: count() }).from(chapters),
      db.select({ n: count() }).from(users).where(and(eq(users.role, "student"), eq(users.status, "active"))),
    ]);

    reply.header("cache-control", "public, max-age=60, stale-while-revalidate=300");
    return {
      packages: pkgRows.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        mode: p.mode,
        sessionsPerMonth: p.sessionsPerMonth,
        minutesPerSession: p.minutesPerSession,
        priceIdr: p.priceIdr,
        description: p.description,
        features: p.features,
        sortOrder: p.sortOrder,
      })),
      testimonials: testiRows.map((t) => ({
        id: t.id,
        name: t.name,
        campus: t.campus,
        program: t.program,
        quote: t.quote,
        imageUrl: t.imageUrl,
        year: t.year,
      })),
      classes: classRows.map((c) => ({
        id: c.id,
        title: c.title,
        mode: c.mode,
        startsAt: c.startsAt.toISOString(),
        durationMinutes: c.durationMinutes,
        location: c.location,
      })),
      stats: {
        questions: Number(questionCount[0]?.n ?? 0),
        chapters: Number(chapterCount[0]?.n ?? 0),
        packages: pkgRows.length,
        students: Number(studentCount[0]?.n ?? 0),
      },
    };
  });

  app.get("/trial", { config: trialLimit }, async (request, reply) => {
    const { subtest } = parse(trialQuerySchema, request.query);
    const rows = await db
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
      .where(and(eq(questions.isActive, true), eq(chapters.subtest, subtest)))
      .orderBy(sql`random()`)
      .limit(TRIAL_QUESTION_COUNT);
    if (!rows.length) throw new AppError("NO_QUESTIONS", "Soal untuk subtes ini belum tersedia.", 404);
    const token = createTrialToken(
      subtest,
      rows.map((q) => q.id),
    );
    reply.header("cache-control", "no-store");
    return { token, subtest, meta: SUBTESTS[subtest], questions: rows };
  });

  app.post("/trial/submit", { config: trialLimit }, async (request, reply) => {
    const input = parse(trialSubmitSchema, request.body);
    const verified = verifyTrialToken(input.token);
    if (!verified.ok) {
      throw new AppError(
        verified.reason === "EXPIRED" ? "TRIAL_EXPIRED" : "TRIAL_INVALID",
        verified.reason === "EXPIRED" ? "Waktu kuis sudah habis." : "Token kuis tidak valid.",
        400,
      );
    }
    const ids = verified.payload.ids;
    const rows = await db
      .select({
        id: questions.id,
        type: questions.type,
        promptHtml: questions.promptHtml,
        stimulusHtml: questions.stimulusHtml,
        options: questions.options,
        difficulty: questions.difficulty,
        answerUnit: questions.answerUnit,
        answerIndex: questions.answerIndex,
        answerText: questions.answerText,
        explanationHtml: questions.explanationHtml,
      })
      .from(questions)
      .where(inArray(questions.id, ids));
    const byId = new Map(rows.map((r) => [r.id, r]));
    const answerByQuestion = new Map(input.answers.map((a) => [a.questionId, a]));
    let correct = 0;
    const items = ids.flatMap((id) => {
      const q = byId.get(id);
      if (!q) return [];
      const given = answerByQuestion.get(id);
      let isCorrect = false;
      if (q.type === "multiple_choice") {
        isCorrect = given?.selectedIndex != null && given.selectedIndex === q.answerIndex;
      } else {
        isCorrect = canonicalAnswer(given?.selectedText) !== "" && canonicalAnswer(given?.selectedText) === canonicalAnswer(q.answerText);
      }
      if (isCorrect) correct += 1;
      return [
        {
          questionId: q.id,
          type: q.type,
          promptHtml: q.promptHtml,
          stimulusHtml: q.stimulusHtml,
          options: q.options,
          difficulty: q.difficulty,
          answerUnit: q.answerUnit,
          selectedIndex: given?.selectedIndex ?? null,
          selectedText: given?.selectedText ?? null,
          answerIndex: q.answerIndex,
          answerText: q.answerText,
          explanationHtml: q.explanationHtml,
          isCorrect,
        },
      ];
    });
    reply.header("cache-control", "no-store");
    return {
      total: items.length,
      correct,
      score: items.length ? Math.round((correct / items.length) * 100) : 0,
      items,
      subtest: verified.payload.subtest,
    };
  });

  app.get("/announcements", async () => {
    const rows = await db
      .select({
        id: announcements.id,
        title: announcements.title,
        body: announcements.body,
        publishedAt: announcements.publishedAt,
      })
      .from(announcements)
      .where(and(eq(announcements.isPublished, true), eq(announcements.audience, "all")))
      .orderBy(sql`${announcements.publishedAt} desc nulls last`)
      .limit(10);
    return rows;
  });
}
