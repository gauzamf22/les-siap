import type { FastifyPluginAsync } from "fastify";
import { and, count, desc, eq, gte, inArray, sum } from "drizzle-orm";
import { db } from "../../db/client.js";
import { attempts, questions, users } from "../../db/schema.js";
import { jakartaDate, lastNDays, percent } from "../../lib/stats.js";

export const adminOverview: FastifyPluginAsync = async (app) => {
  app.get("/overview", async () => {
    const [pending] = await db
      .select({ n: count() })
      .from(users)
      .where(and(eq(users.role, "student"), eq(users.status, "pending")));
    const [active] = await db
      .select({ n: count() })
      .from(users)
      .where(and(eq(users.role, "student"), eq(users.status, "active")));
    const [questionCount] = await db.select({ n: count() }).from(questions).where(eq(questions.isActive, true));
    const [accuracy] = await db
      .select({ correct: sum(attempts.correctCount), total: sum(attempts.totalQuestions) })
      .from(attempts)
      .where(inArray(attempts.status, ["submitted", "expired"]));

    const since = new Date(Date.now() - 14 * 86400_000);
    const chartRows = await db
      .select({ startedAt: attempts.startedAt })
      .from(attempts)
      .where(gte(attempts.startedAt, since));
    const counts = new Map<string, number>();
    for (const row of chartRows) {
      const key = jakartaDate(row.startedAt);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const today = jakartaDate(new Date());

    const pendingUsers = await db
      .select({ id: users.id, name: users.name, email: users.email, createdAt: users.createdAt })
      .from(users)
      .where(and(eq(users.role, "student"), eq(users.status, "pending")))
      .orderBy(desc(users.createdAt))
      .limit(6);

    const recentUsers = await db
      .select({ id: users.id, name: users.name, email: users.email, status: users.status, createdAt: users.createdAt })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(6);

    return {
      counts: {
        pending: Number(pending?.n ?? 0),
        activeStudents: Number(active?.n ?? 0),
        questions: Number(questionCount?.n ?? 0),
        attemptsToday: counts.get(today) ?? 0,
        averageAccuracy: percent(Number(accuracy?.correct ?? 0), Number(accuracy?.total ?? 0)),
      },
      chart: lastNDays(14).map((date) => ({ date, count: counts.get(date) ?? 0 })),
      pendingUsers: pendingUsers.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() })),
      recentUsers: recentUsers.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() })),
    };
  });
};
