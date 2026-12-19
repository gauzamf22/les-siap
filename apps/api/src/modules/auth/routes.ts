import type { FastifyInstance } from "fastify";
import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { announcements, enrollments, packages, users } from "../../db/schema.js";
import { changePasswordSchema, loginSchema, registerSchema, SESSION_DAYS } from "@lessiap/shared";
import { AppError, conflict, parse } from "../../lib/errors.js";
import {
  cookieName,
  cookieOptions,
  createSession,
  deleteOtherSessions,
  deleteSession,
  hashPassword,
  verifyPassword,
} from "../../lib/auth.js";
import { requireUser } from "../../lib/guards.js";
import { toSessionUser } from "../../lib/dto.js";
import { audit } from "../../lib/audit.js";
import { env } from "../../env.js";
import { parseRate } from "../../lib/rate.js";
import { clientIp } from "../../lib/client-ip.js";
import { sendPendingEmail } from "../../lib/mail.js";

const COOKIE_MAX_AGE = SESSION_DAYS * 86400;

async function profileExtras(userId: string) {
  const [enrollment] = await db
    .select({
      id: enrollments.id,
      status: enrollments.status,
      startedAt: enrollments.startedAt,
      expiresAt: enrollments.expiresAt,
      sessionsUsed: enrollments.sessionsUsed,
      packageName: packages.name,
      sessionsPerMonth: packages.sessionsPerMonth,
      minutesPerSession: packages.minutesPerSession,
    })
    .from(enrollments)
    .innerJoin(packages, eq(enrollments.packageId, packages.id))
    .where(and(eq(enrollments.userId, userId), eq(enrollments.status, "active")))
    .orderBy(desc(enrollments.startedAt))
    .limit(1);

  const news = await db
    .select({
      id: announcements.id,
      title: announcements.title,
      body: announcements.body,
      publishedAt: announcements.publishedAt,
    })
    .from(announcements)
    .where(and(eq(announcements.isPublished, true), inArray(announcements.audience, ["all", "students"])))
    .orderBy(sql`${announcements.publishedAt} desc nulls last`)
    .limit(5);

  return { enrollment: enrollment ?? null, announcements: news };
}

export async function authRoutes(app: FastifyInstance) {
  app.post(
    "/register",
    { config: { rateLimit: parseRate(env.RATE_LIMIT_REGISTER, { max: 5, timeWindow: "1 hour" }) } },
    async (request, reply) => {
      const input = parse(registerSchema, request.body);
      if (input.website) throw new AppError("BOT_BLOCKED", "Pendaftaran otomatis diblokir.", 403);
      const [existing] = await db
        .select({ id: users.id, email: users.email, username: users.username })
        .from(users)
        .where(or(eq(users.email, input.email), input.username ? eq(users.username, input.username) : sql`false`))
        .limit(1);
      if (existing) {
        throw conflict(
          existing.email === input.email ? "EMAIL_TAKEN" : "USERNAME_TAKEN",
          existing.email === input.email ? "Email ini sudah terdaftar." : "Username ini sudah dipakai.",
        );
      }
      const passwordHash = await hashPassword(input.password);
      const [created] = await db
        .insert(users)
        .values({
          email: input.email,
          username: input.username ?? null,
          name: input.name,
          passwordHash,
          role: "student",
          status: "pending",
          school: input.school ?? null,
          grade: input.grade ?? null,
          targetCampus: input.targetCampus ?? null,
          targetMajor: input.targetMajor ?? null,
          phone: input.phone ?? null,
        })
        .returning();
      if (!created) throw new AppError("INTERNAL", "Akun gagal dibuat.", 500);
      if (created) await sendPendingEmail({ name: created.name, email: created.email });
      const token = await createSession(created.id, clientIp(request), request.headers["user-agent"]);
      reply.setCookie(cookieName(), token, cookieOptions(COOKIE_MAX_AGE));
      await audit({
        actorId: created.id,
        action: "auth.register",
        targetType: "user",
        targetId: created.id,
        ip: clientIp(request),
      });
      reply.code(201);
      return { user: toSessionUser(created), status: created.status };
    },
  );

  app.post(
    "/login",
    { config: { rateLimit: parseRate(env.RATE_LIMIT_LOGIN, { max: 10, timeWindow: "15 minutes" }) } },
    async (request, reply) => {
      const input = parse(loginSchema, request.body);
      const invisible = /[\u200B-\u200D\uFEFF]/g;
      const identifier = input.identifier.replace(invisible, "").toLowerCase();
      const [user] = await db
        .select()
        .from(users)
        .where(or(eq(users.email, identifier), eq(users.username, identifier)))
        .limit(1);
      if (!user) throw new AppError("INVALID_CREDENTIALS", "Email atau password salah.", 401);
      let ok = await verifyPassword(user.passwordHash, input.password);
      if (!ok) {
        // Copy-paste often brings a trailing space or newline; retry with it removed.
        const cleaned = input.password.replace(invisible, "").trim();
        if (cleaned && cleaned !== input.password) ok = await verifyPassword(user.passwordHash, cleaned);
      }
      if (!ok) throw new AppError("INVALID_CREDENTIALS", "Email atau password salah.", 401);
      if (user.status === "suspended") {
        throw new AppError("ACCOUNT_SUSPENDED", "Akunmu sedang dibekukan. Hubungi admin.", 403);
      }
      if (user.status === "rejected") {
        throw new AppError("ACCOUNT_REJECTED", "Pendaftaran akunmu belum disetujui.", 403);
      }
      await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
      const token = await createSession(user.id, clientIp(request), request.headers["user-agent"]);
      reply.setCookie(cookieName(), token, cookieOptions(COOKIE_MAX_AGE));
      return { user: toSessionUser(user), status: user.status };
    },
  );

  app.post("/logout", async (request, reply) => {
    if (request.sessionId) await deleteSession(request.sessionId);
    reply.clearCookie(cookieName(), { path: "/" });
    return { ok: true };
  });

  app.get("/me", async (request) => {
    const user = requireUser(request);
    const extras = await profileExtras(user.id);
    return { user: toSessionUser(user), ...extras };
  });

  app.post(
    "/password",
    { config: { rateLimit: parseRate(env.RATE_LIMIT_LOGIN, { max: 10, timeWindow: "15 minutes" }) } },
    async (request, reply) => {
    const user = requireUser(request);
    const input = parse(changePasswordSchema, request.body);
    const ok = await verifyPassword(user.passwordHash, input.currentPassword);
    if (!ok) throw new AppError("INVALID_PASSWORD", "Password lama tidak sesuai.", 422);
    if (input.currentPassword === input.newPassword) {
      throw new AppError("SAME_PASSWORD", "Password baru harus berbeda.", 422);
    }
    const passwordHash = await hashPassword(input.newPassword);
    await db.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, user.id));
    await deleteOtherSessions(user.id);
    await audit({
      actorId: user.id,
      action: "auth.password",
      targetType: "user",
      targetId: user.id,
      ip: clientIp(request),
    });
    const token = await createSession(user.id, clientIp(request), request.headers["user-agent"]);
    reply.setCookie(cookieName(), token, cookieOptions(COOKIE_MAX_AGE));
    return { ok: true };
    },
  );
}
