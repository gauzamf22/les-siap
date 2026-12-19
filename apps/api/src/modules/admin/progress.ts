import type { FastifyPluginAsync } from "fastify";
import { and, count, desc, eq, gte, ilike, inArray, isNotNull, ne, or, sql, sum } from "drizzle-orm";
import { z } from "zod";
import { pageQuerySchema } from "@lessiap/shared";
import { db } from "../../db/client.js";
import {
  attemptItems,
  attempts,
  chapters,
  classSessions,
  enrollments,
  packages,
  questions,
  users,
} from "../../db/schema.js";
import { notFound, parse } from "../../lib/errors.js";
import { computeStreak, percent } from "../../lib/stats.js";

export const adminProgress: FastifyPluginAsync = async (app) => {
  app.get("/progress", async (request) => {
    const query = parse(pageQuerySchema, request.query);
    const pageSize = 20;
    const where = and(
      eq(users.role, "student"),
      query.q
        ? or(ilike(users.name, `%${query.q}%`), ilike(users.email, `%${query.q}%`), ilike(users.username, `%${query.q}%`))
        : undefined,
    );
    const [total] = await db.select({ n: count() }).from(users).where(where);
    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        status: users.status,
        xp: users.xp,
      })
      .from(users)
      .where(where)
      .orderBy(desc(users.xp))
      .limit(pageSize)
      .offset((query.page - 1) * pageSize);
    const ids = rows.map((r) => r.id);
    if (!ids.length) return { items: [], page: query.page, pageSize, total: 0, totalPages: 1 };

    const enroll = await db
      .select({ userId: enrollments.userId, name: packages.name })
      .from(enrollments)
      .innerJoin(packages, eq(enrollments.packageId, packages.id))
      .where(and(inArray(enrollments.userId, ids), eq(enrollments.status, "active")));
    const pkgByUser = new Map(enroll.map((e) => [e.userId, e.name]));

    const agg = await db
      .select({
        userId: attempts.userId,
        attempts: count(),
        correct: sum(attempts.correctCount),
        total: sum(attempts.totalQuestions),
        lastActive: sql<Date>`max(${attempts.startedAt})`,
      })
      .from(attempts)
      .where(and(inArray(attempts.userId, ids), ne(attempts.status, "in_progress")))
      .groupBy(attempts.userId);
    const aggByUser = new Map(agg.map((a) => [a.userId, a]));

    const subAgg = await db
      .select({
        userId: attempts.userId,
        subtest: chapters.subtest,
        correct: sql<number>`count(*) filter (where ${attemptItems.isCorrect})`,
        answered: count(attemptItems.id),
      })
      .from(attemptItems)
      .innerJoin(attempts, eq(attemptItems.attemptId, attempts.id))
      .innerJoin(questions, eq(attemptItems.questionId, questions.id))
      .innerJoin(chapters, eq(questions.chapterId, chapters.id))
      .where(and(inArray(attempts.userId, ids), isNotNull(attemptItems.isCorrect)))
      .groupBy(attempts.userId, chapters.subtest);

    const since = new Date(Date.now() - 120 * 86400_000);
    const dates = await db
      .select({ userId: attempts.userId, startedAt: attempts.startedAt })
      .from(attempts)
      .where(and(inArray(attempts.userId, ids), gte(attempts.startedAt, since), ne(attempts.status, "in_progress")));
    const datesByUser = new Map<string, Date[]>();
    for (const row of dates) {
      const list = datesByUser.get(row.userId) ?? [];
      list.push(row.startedAt);
      datesByUser.set(row.userId, list);
    }

    const items = rows.map((r) => {
      const a = aggByUser.get(r.id);
      const subs = subAgg.filter((s) => s.userId === r.id);
      const subAccuracy = (sub: string) => {
        const row = subs.find((s) => s.subtest === sub);
        return percent(Number(row?.correct ?? 0), Number(row?.answered ?? 0));
      };
      return {
        id: r.id,
        name: r.name,
        email: r.email,
        status: r.status,
        xp: r.xp,
        packageName: pkgByUser.get(r.id) ?? null,
        lastActiveAt: a?.lastActive ? new Date(a.lastActive).toISOString() : null,
        streak: computeStreak(datesByUser.get(r.id) ?? []),
        attempts: Number(a?.attempts ?? 0),
        accuracy: percent(Number(a?.correct ?? 0), Number(a?.total ?? 0)),
        accuracyPk: subAccuracy("PK"),
        accuracyPm: subAccuracy("PM"),
        accuracyPu: subAccuracy("PU"),
      };
    });

    return {
      items,
      page: query.page,
      pageSize,
      total: Number(total?.n ?? 0),
      totalPages: Math.max(1, Math.ceil(Number(total?.n ?? 0) / pageSize)),
    };
  });

  app.get("/progress/:userId", async (request) => {
    const { userId } = parse(z.object({ userId: z.uuid() }), request.params);
    const [student] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!student) throw notFound("Siswa");

    const [enrollment] = await db
      .select({
        packageName: packages.name,
        sessionsPerMonth: packages.sessionsPerMonth,
        minutesPerSession: packages.minutesPerSession,
        sessionsUsed: enrollments.sessionsUsed,
        expiresAt: enrollments.expiresAt,
        status: enrollments.status,
      })
      .from(enrollments)
      .innerJoin(packages, eq(enrollments.packageId, packages.id))
      .where(and(eq(enrollments.userId, userId), eq(enrollments.status, "active")))
      .orderBy(desc(enrollments.startedAt))
      .limit(1);

    const [agg] = await db
      .select({
        attempts: count(),
        correct: sum(attempts.correctCount),
        total: sum(attempts.totalQuestions),
        lastActive: sql<Date>`max(${attempts.startedAt})`,
      })
      .from(attempts)
      .where(and(eq(attempts.userId, userId), ne(attempts.status, "in_progress")));

    const perSubtest = await db
      .select({
        subtest: chapters.subtest,
        correct: sql<number>`count(*) filter (where ${attemptItems.isCorrect})`,
        answered: count(attemptItems.id),
      })
      .from(attemptItems)
      .innerJoin(attempts, eq(attemptItems.attemptId, attempts.id))
      .innerJoin(questions, eq(attemptItems.questionId, questions.id))
      .innerJoin(chapters, eq(questions.chapterId, chapters.id))
      .where(and(eq(attempts.userId, userId), isNotNull(attemptItems.isCorrect)))
      .groupBy(chapters.subtest);

    const recent = await db
      .select({
        id: attempts.id,
        status: attempts.status,
        chapterId: attempts.chapterId,
        correctCount: attempts.correctCount,
        totalQuestions: attempts.totalQuestions,
        score: attempts.score,
        startedAt: attempts.startedAt,
      })
      .from(attempts)
      .where(eq(attempts.userId, userId))
      .orderBy(desc(attempts.startedAt))
      .limit(10);

    const since = new Date(Date.now() - 120 * 86400_000);
    const dates = await db
      .select({ startedAt: attempts.startedAt })
      .from(attempts)
      .where(and(eq(attempts.userId, userId), gte(attempts.startedAt, since), ne(attempts.status, "in_progress")));

    const classes = await db
      .select()
      .from(classSessions)
      .where(and(eq(classSessions.isPublished, true), gte(classSessions.startsAt, new Date())))
      .orderBy(classSessions.startsAt)
      .limit(5);

    return {
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        status: student.status,
        school: student.school,
        grade: student.grade,
        targetCampus: student.targetCampus,
        targetMajor: student.targetMajor,
        xp: student.xp,
        createdAt: student.createdAt.toISOString(),
      },
      enrollment: enrollment
        ? { ...enrollment, expiresAt: enrollment.expiresAt?.toISOString() ?? null }
        : null,
      stats: {
        attempts: Number(agg?.attempts ?? 0),
        accuracy: percent(Number(agg?.correct ?? 0), Number(agg?.total ?? 0)),
        streak: computeStreak(dates.map((d) => d.startedAt)),
        lastActiveAt: agg?.lastActive ? new Date(agg.lastActive).toISOString() : null,
      },
      perSubtest: (["PK", "PM", "PU"] as const).map((sub) => {
        const row = perSubtest.find((r) => r.subtest === sub);
        return { subtest: sub, accuracy: percent(Number(row?.correct ?? 0), Number(row?.answered ?? 0)), answered: Number(row?.answered ?? 0) };
      }),
      recentAttempts: recent.map((r) => ({ ...r, startedAt: r.startedAt.toISOString() })),
      classes: classes.map((c) => ({
        id: c.id,
        title: c.title,
        mode: c.mode,
        startsAt: c.startsAt.toISOString(),
        location: c.location,
      })),
    };
  });
};
