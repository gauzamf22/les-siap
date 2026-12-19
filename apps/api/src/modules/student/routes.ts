import type { FastifyInstance } from "fastify";
import { and, asc, count, desc, eq, gte, inArray, isNotNull, ne, sql, sum } from "drizzle-orm";
import { z } from "zod";
import { profileSchema, type LeaderboardRow } from "@lessiap/shared";
import { db } from "../../db/client.js";
import {
  announcements,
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
import { requireActive } from "../../lib/guards.js";
import { toSessionUser } from "../../lib/dto.js";
import { computeStreak, displayName, jakartaDate, lastNDays, percent } from "../../lib/stats.js";
import { drillsRoutes } from "./drills.js";

const pageSchema = z.object({ page: z.coerce.number().int().min(1).max(1000).default(1) });
const rangeSchema = z.object({ range: z.enum(["week", "all"]).default("week") });

async function leaderboard(range: "week" | "all", limit: number, meId: string) {
  const weekSince = new Date(Date.now() - 7 * 86400_000);
  const [base, sums] = await Promise.all([
    db
      .select({ id: users.id, name: users.name, show: users.showInLeaderboard, xp: users.xp })
      .from(users)
      .where(and(eq(users.role, "student"), eq(users.status, "active"))),
    range === "week"
      ? db
          .select({ userId: attempts.userId, xp: sum(attempts.xpAwarded) })
          .from(attempts)
          .where(and(eq(attempts.status, "submitted"), gte(attempts.submittedAt, weekSince)))
          .groupBy(attempts.userId)
      : Promise.resolve([]),
  ]);

  const weekXp = new Map<string, number>();
  for (const row of sums) weekXp.set(row.userId, Number(row.xp ?? 0));

  const ranked = base
    .map((u) => ({ ...u, score: range === "week" ? (weekXp.get(u.id) ?? 0) : u.xp }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  const visible = ranked.filter((u) => u.show || u.id === meId);
  const ownIndex = ranked.findIndex((u) => u.id === meId);
  const selected = visible.slice(0, limit);
  if (!selected.some((u) => u.id === meId) && ownIndex >= 0) {
    const own = ranked[ownIndex];
    if (own) selected.push(own);
  }
  const ids = selected.map((u) => u.id);
  if (!ids.length) return { rows: [] as LeaderboardRow[], ownRank: null };

  const since = new Date(Date.now() - 120 * 86400_000);
  const [agg, dateRows] = await Promise.all([
    db
      .select({
        userId: attempts.userId,
        correct: sum(attempts.correctCount),
        total: sum(attempts.totalQuestions),
      })
      .from(attempts)
      .where(and(inArray(attempts.userId, ids), inArray(attempts.status, ["submitted", "expired"])))
      .groupBy(attempts.userId),
    db
      .select({ userId: attempts.userId, startedAt: attempts.startedAt })
      .from(attempts)
      .where(and(inArray(attempts.userId, ids), gte(attempts.startedAt, since), ne(attempts.status, "in_progress"))),
  ]);
  const accuracy = new Map(agg.map((a) => [a.userId, percent(Number(a.correct ?? 0), Number(a.total ?? 0))]));
  const datesByUser = new Map<string, Date[]>();
  for (const row of dateRows) {
    const list = datesByUser.get(row.userId) ?? [];
    list.push(row.startedAt);
    datesByUser.set(row.userId, list);
  }

  const rows = selected.map((u) => {
    const index = ranked.findIndex((r) => r.id === u.id);
    return {
      rank: index + 1,
      name: displayName(u.name, u.show),
      xp: u.score,
      accuracy: accuracy.get(u.id) ?? 0,
      streak: computeStreak(datesByUser.get(u.id) ?? []),
      isMe: u.id === meId,
    } satisfies LeaderboardRow;
  });
  return { rows, ownRank: ownIndex >= 0 ? ownIndex + 1 : null };
}

export async function studentRoutes(app: FastifyInstance) {
  await app.register(drillsRoutes);

  app.get("/chapters", async (request) => {
    requireActive(request);
    return db
      .select({
        id: chapters.id,
        subtest: chapters.subtest,
        number: chapters.number,
        title: chapters.title,
        priority: chapters.priority,
        questionCount: chapters.questionCount,
      })
      .from(chapters)
      .orderBy(asc(chapters.sortOrder));
  });

  app.get("/overview", async (request) => {
    const user = requireActive(request);
    const now = new Date();
    const heatSince = new Date(now.getTime() - 120 * 86400_000);
    const [
      [agg],
      perSubtestRows,
      attemptDates,
      [nextClass],
      [enrollment],
      recent,
      news,
      attemptedChapters,
      chapterList,
      board,
    ] = await Promise.all([
      db
        .select({
          attempts: count(),
          correct: sum(attempts.correctCount),
          total: sum(attempts.totalQuestions),
        })
        .from(attempts)
        .where(and(eq(attempts.userId, user.id), inArray(attempts.status, ["submitted", "expired"]))),
      db
        .select({
          subtest: chapters.subtest,
          correct: sql<number>`count(*) filter (where ${attemptItems.isCorrect})`,
          answered: count(attemptItems.id),
        })
        .from(attemptItems)
        .innerJoin(attempts, eq(attemptItems.attemptId, attempts.id))
        .innerJoin(questions, eq(attemptItems.questionId, questions.id))
        .innerJoin(chapters, eq(questions.chapterId, chapters.id))
        .where(
          and(
            eq(attempts.userId, user.id),
            inArray(attempts.status, ["submitted", "expired"]),
            isNotNull(attemptItems.isCorrect),
          ),
        )
        .groupBy(chapters.subtest),
      db
        .select({ startedAt: attempts.startedAt, status: attempts.status })
        .from(attempts)
        .where(and(eq(attempts.userId, user.id), gte(attempts.startedAt, heatSince))),
      db
        .select()
        .from(classSessions)
        .where(and(eq(classSessions.isPublished, true), gte(classSessions.startsAt, now)))
        .orderBy(asc(classSessions.startsAt))
        .limit(1),
      db
        .select({
          name: packages.name,
          sessionsPerMonth: packages.sessionsPerMonth,
          minutesPerSession: packages.minutesPerSession,
          sessionsUsed: enrollments.sessionsUsed,
          expiresAt: enrollments.expiresAt,
        })
        .from(enrollments)
        .innerJoin(packages, eq(enrollments.packageId, packages.id))
        .where(and(eq(enrollments.userId, user.id), eq(enrollments.status, "active")))
        .orderBy(desc(enrollments.startedAt))
        .limit(1),
      db
        .select()
        .from(attempts)
        .where(eq(attempts.userId, user.id))
        .orderBy(desc(attempts.startedAt))
        .limit(5),
      db
        .select({
          id: announcements.id,
          title: announcements.title,
          body: announcements.body,
          publishedAt: announcements.publishedAt,
        })
        .from(announcements)
        .where(and(eq(announcements.isPublished, true), inArray(announcements.audience, ["all", "students"])))
        .orderBy(sql`${announcements.publishedAt} desc nulls last`)
        .limit(4),
      db
        .select({ chapterId: attempts.chapterId })
        .from(attempts)
        .where(and(eq(attempts.userId, user.id), isNotNull(attempts.chapterId))),
      db.select().from(chapters).orderBy(asc(chapters.sortOrder)),
      leaderboard("all", 5, user.id),
    ]);

    const heatCounts = new Map<string, number>();
    for (const row of attemptDates) {
      if (row.status === "in_progress") continue;
      const key = jakartaDate(row.startedAt);
      heatCounts.set(key, (heatCounts.get(key) ?? 0) + 1);
    }
    const tried = new Set(attemptedChapters.map((r) => r.chapterId).filter((v): v is string => Boolean(v)));
    const recommended =
      chapterList.find((c) => !tried.has(c.id) && c.priority === "high") ??
      chapterList.find((c) => !tried.has(c.id)) ??
      chapterList[0] ??
      null;

    return {
      user: toSessionUser(user),
      stats: {
        xp: user.xp,
        streak: computeStreak(attemptDates.filter((r) => r.status !== "in_progress").map((r) => r.startedAt)),
        accuracy: percent(Number(agg?.correct ?? 0), Number(agg?.total ?? 0)),
        rank: board.ownRank,
        attempts: Number(agg?.attempts ?? 0),
        correct: Number(agg?.correct ?? 0),
      },
      perSubtest: (["PK", "PM", "PU"] as const).map((sub) => {
        const row = perSubtestRows.find((r) => r.subtest === sub);
        return {
          subtest: sub,
          accuracy: percent(Number(row?.correct ?? 0), Number(row?.answered ?? 0)),
          answered: Number(row?.answered ?? 0),
        };
      }),
      heatmap: lastNDays(84).map((date) => ({ date, count: heatCounts.get(date) ?? 0 })),
      nextClass: nextClass
        ? {
            id: nextClass.id,
            title: nextClass.title,
            mode: nextClass.mode,
            startsAt: nextClass.startsAt.toISOString(),
            durationMinutes: nextClass.durationMinutes,
            location: nextClass.location,
            meetingUrl: nextClass.meetingUrl,
          }
        : null,
      package: enrollment
        ? {
            name: enrollment.name,
            sessionsPerMonth: enrollment.sessionsPerMonth,
            minutesPerSession: enrollment.minutesPerSession,
            sessionsUsed: enrollment.sessionsUsed,
            expiresAt: enrollment.expiresAt?.toISOString() ?? null,
          }
        : null,
      recentAttempts: recent.map((a) => ({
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
      })),
      leaderboard: board.rows,
      announcements: news.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        publishedAt: n.publishedAt?.toISOString() ?? null,
      })),
      recommended: recommended
        ? { chapterId: recommended.id, title: recommended.title, subtest: recommended.subtest as "PK" | "PM" | "PU" }
        : null,
    };
  });

  app.get("/leaderboard", async (request) => {
    const user = requireActive(request);
    const { range } = parse(rangeSchema, request.query);
    const board = await leaderboard(range, 20, user.id);
    return { ...board, range };
  });

  app.get("/attempts", async (request) => {
    const user = requireActive(request);
    const { page } = parse(pageSchema, request.query);
    const pageSize = 10;
    const [totalRow] = await db.select({ n: count() }).from(attempts).where(eq(attempts.userId, user.id));
    const rows = await db
      .select({
        id: attempts.id,
        chapterId: attempts.chapterId,
        mode: attempts.mode,
        status: attempts.status,
        totalQuestions: attempts.totalQuestions,
        correctCount: attempts.correctCount,
        score: attempts.score,
        xpAwarded: attempts.xpAwarded,
        startedAt: attempts.startedAt,
        expiresAt: attempts.expiresAt,
        submittedAt: attempts.submittedAt,
        durationSeconds: attempts.durationSeconds,
        chapterTitle: chapters.title,
        chapterSubtest: chapters.subtest,
      })
      .from(attempts)
      .leftJoin(chapters, eq(attempts.chapterId, chapters.id))
      .where(eq(attempts.userId, user.id))
      .orderBy(desc(attempts.startedAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);
    return {
      items: rows.map((r) => ({
        ...r,
        startedAt: r.startedAt.toISOString(),
        expiresAt: r.expiresAt.toISOString(),
        submittedAt: r.submittedAt?.toISOString() ?? null,
      })),
      page,
      pageSize,
      total: Number(totalRow?.n ?? 0),
      totalPages: Math.max(1, Math.ceil(Number(totalRow?.n ?? 0) / pageSize)),
    };
  });

  app.get("/classes", async (request) => {
    requireActive(request);
    const rows = await db
      .select()
      .from(classSessions)
      .where(and(eq(classSessions.isPublished, true), gte(classSessions.startsAt, new Date())))
      .orderBy(asc(classSessions.startsAt))
      .limit(20);
    return rows.map((c) => ({
      id: c.id,
      title: c.title,
      mode: c.mode,
      startsAt: c.startsAt.toISOString(),
      durationMinutes: c.durationMinutes,
      location: c.location,
      meetingUrl: c.meetingUrl,
    }));
  });

  app.get("/package", async (request) => {
    const user = requireActive(request);
    const rows = await db
      .select({
        id: enrollments.id,
        status: enrollments.status,
        startedAt: enrollments.startedAt,
        expiresAt: enrollments.expiresAt,
        sessionsUsed: enrollments.sessionsUsed,
        packageName: packages.name,
        mode: packages.mode,
        sessionsPerMonth: packages.sessionsPerMonth,
        minutesPerSession: packages.minutesPerSession,
        priceIdr: packages.priceIdr,
        features: packages.features,
      })
      .from(enrollments)
      .innerJoin(packages, eq(enrollments.packageId, packages.id))
      .where(eq(enrollments.userId, user.id))
      .orderBy(desc(enrollments.startedAt));
    return rows.map((r) => ({
      ...r,
      startedAt: r.startedAt.toISOString(),
      expiresAt: r.expiresAt?.toISOString() ?? null,
    }));
  });

  app.patch("/profile", async (request) => {
    const user = requireActive(request);
    const input = parse(profileSchema, request.body);
    const [updated] = await db
      .update(users)
      .set({
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.school !== undefined ? { school: input.school } : {}),
        ...(input.grade !== undefined ? { grade: input.grade } : {}),
        ...(input.targetCampus !== undefined ? { targetCampus: input.targetCampus } : {}),
        ...(input.targetMajor !== undefined ? { targetMajor: input.targetMajor } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.showInLeaderboard !== undefined ? { showInLeaderboard: input.showInLeaderboard } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning();
    if (!updated) throw notFound("Pengguna");
    return { user: toSessionUser(updated) };
  });

}
