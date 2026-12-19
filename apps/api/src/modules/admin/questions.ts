import type { FastifyPluginAsync } from "fastify";
import { and, asc, count, desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { pageQuerySchema, questionInputSchema, type QuestionInput } from "@lessiap/shared";
import { db } from "../../db/client.js";
import { chapters, questions } from "../../db/schema.js";
import { AppError, notFound, parse } from "../../lib/errors.js";
import { sanitizeRich, stripTags } from "../../lib/sanitize.js";
import { audit } from "../../lib/audit.js";
import { clientIp } from "../../lib/client-ip.js";

const listSchema = pageQuerySchema.extend({
  subtest: z.enum(["PK", "PM", "PU"]).optional(),
  chapterId: z.string().max(8).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

function cleanedQuestion(input: QuestionInput) {
  const promptHtml = sanitizeRich(input.promptHtml);
  if (!promptHtml) throw new AppError("VALIDATION", "Soal wajib diisi.", 422, { promptHtml: "Soal wajib diisi." });
  const stimulusHtml = sanitizeRich(input.stimulusHtml);
  const explanationHtml = sanitizeRich(input.explanationHtml);

  if (input.type === "multiple_choice") {
    const options = (input.options ?? []).map((o) => ({
      label: stripTags(o.label).slice(0, 2).toUpperCase() || "A",
      html: sanitizeRich(o.html) ?? "",
    }));
    if (options.length < 2) {
      throw new AppError("VALIDATION", "Pilihan ganda butuh minimal dua opsi.", 422, { options: "Minimal dua opsi." });
    }
    if (input.answerIndex == null || input.answerIndex < 0 || input.answerIndex >= options.length) {
      throw new AppError("VALIDATION", "Kunci jawaban harus menunjuk salah satu opsi.", 422, {
        answerIndex: "Pilih kunci jawaban.",
      });
    }
    return {
      type: input.type,
      promptHtml,
      stimulusHtml,
      options,
      answerIndex: input.answerIndex,
      answerText: stripTags(options[input.answerIndex]?.html) || null,
      answerUnit: input.answerUnit?.trim() || null,
      explanationHtml,
      difficulty: input.difficulty,
      isActive: input.isActive,
      chapterId: input.chapterId,
    };
  }

  const answerText = input.answerText?.trim();
  if (!answerText) {
    throw new AppError("VALIDATION", "Kunci jawaban isian wajib diisi.", 422, { answerText: "Kunci wajib diisi." });
  }
  return {
    type: input.type,
    promptHtml,
    stimulusHtml,
    options: [] as Array<{ label: string; html: string }>,
    answerIndex: null,
    answerText,
    answerUnit: input.answerUnit?.trim() || null,
    explanationHtml,
    difficulty: input.difficulty,
    isActive: input.isActive,
    chapterId: input.chapterId,
  };
}

export const adminQuestions: FastifyPluginAsync = async (app) => {
  app.get("/chapters", async () => {
    return db
      .select({
        id: chapters.id,
        subtest: chapters.subtest,
        number: chapters.number,
        title: chapters.title,
        questionCount: chapters.questionCount,
      })
      .from(chapters)
      .orderBy(asc(chapters.sortOrder));
  });

  app.get("/questions", async (request) => {
    const query = parse(listSchema, request.query);
    const pageSize = 20;
    const where = and(
      query.chapterId ? eq(questions.chapterId, query.chapterId) : undefined,
      query.subtest ? eq(chapters.subtest, query.subtest) : undefined,
      query.difficulty ? eq(questions.difficulty, query.difficulty) : undefined,
      query.status ? eq(questions.isActive, query.status === "active") : undefined,
      query.q ? or(ilike(questions.promptHtml, `%${query.q}%`), ilike(questions.sourceRef, `%${query.q}%`)) : undefined,
    );
    const [total] = await db
      .select({ n: count() })
      .from(questions)
      .innerJoin(chapters, eq(questions.chapterId, chapters.id))
      .where(where);
    const rows = await db
      .select({
        id: questions.id,
        chapterId: questions.chapterId,
        chapterTitle: chapters.title,
        subtest: chapters.subtest,
        type: questions.type,
        promptHtml: questions.promptHtml,
        difficulty: questions.difficulty,
        answerIndex: questions.answerIndex,
        answerText: questions.answerText,
        isActive: questions.isActive,
        updatedAt: questions.updatedAt,
      })
      .from(questions)
      .innerJoin(chapters, eq(questions.chapterId, chapters.id))
      .where(where)
      .orderBy(desc(questions.updatedAt))
      .limit(pageSize)
      .offset((query.page - 1) * pageSize);
    return {
      items: rows.map((r) => ({
        id: r.id,
        chapterId: r.chapterId,
        chapterTitle: r.chapterTitle,
        subtest: r.subtest,
        type: r.type,
        preview: stripTags(r.promptHtml).slice(0, 160),
        difficulty: r.difficulty,
        answerIndex: r.answerIndex,
        answerText: r.answerText,
        isActive: r.isActive,
        updatedAt: r.updatedAt.toISOString(),
      })),
      page: query.page,
      pageSize,
      total: Number(total?.n ?? 0),
      totalPages: Math.max(1, Math.ceil(Number(total?.n ?? 0) / pageSize)),
    };
  });

  app.get("/questions/:id", async (request) => {
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const [row] = await db.select().from(questions).where(eq(questions.id, id)).limit(1);
    if (!row) throw notFound("Soal");
    return { ...row, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() };
  });

  app.post("/questions", async (request, reply) => {
    const admin = request.user!;
    const input = parse(questionInputSchema, request.body);
    const [chapter] = await db.select().from(chapters).where(eq(chapters.id, input.chapterId)).limit(1);
    if (!chapter) throw new AppError("VALIDATION", "Bab tidak ditemukan.", 422, { chapterId: "Bab tidak ditemukan." });
    const clean = cleanedQuestion(input);
    const [created] = await db
      .insert(questions)
      .values({ ...clean, sourceRef: "Tambahan admin", createdBy: admin.id })
      .returning();
    await audit({
      actorId: admin.id,
      action: "question.create",
      targetType: "question",
      targetId: created?.id,
      metadata: { chapterId: input.chapterId, type: input.type },
      ip: clientIp(request),
    });
    reply.code(201);
    return { id: created?.id };
  });

  app.patch("/questions/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const input = parse(questionInputSchema, request.body);
    const [chapter] = await db.select().from(chapters).where(eq(chapters.id, input.chapterId)).limit(1);
    if (!chapter) throw new AppError("VALIDATION", "Bab tidak ditemukan.", 422, { chapterId: "Bab tidak ditemukan." });
    const clean = cleanedQuestion(input);
    const [updated] = await db
      .update(questions)
      .set({ ...clean, updatedAt: new Date() })
      .where(eq(questions.id, id))
      .returning({ id: questions.id });
    if (!updated) throw notFound("Soal");
    await audit({
      actorId: admin.id,
      action: "question.update",
      targetType: "question",
      targetId: id,
      metadata: { chapterId: input.chapterId, type: input.type },
      ip: clientIp(request),
    });
    return { id: updated.id };
  });

  app.delete("/questions/:id", async (request) => {
    const admin = request.user!;
    const { id } = parse(z.object({ id: z.uuid() }), request.params);
    const [updated] = await db
      .update(questions)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(questions.id, id))
      .returning({ id: questions.id });
    if (!updated) throw notFound("Soal");
    await audit({
      actorId: admin.id,
      action: "question.deactivate",
      targetType: "question",
      targetId: id,
      ip: clientIp(request),
    });
    return { ok: true };
  });
};
