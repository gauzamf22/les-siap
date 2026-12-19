import { randomBytes, createHash } from "node:crypto";
import { hash as argonHash, verify as argonVerify, Algorithm } from "@node-rs/argon2";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db } from "../db/client.js";
import { authSessions, users } from "../db/schema.js";
import { env, isProd } from "../env.js";
import { unauthorized } from "./errors.js";
import { MAX_SESSIONS_PER_USER, SESSION_COOKIE, SESSION_COOKIE_PROD } from "@lessiap/shared";

const ARGON = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
  algorithm: Algorithm.Argon2id,
} as const;

export const hashPassword = (password: string) => argonHash(password, ARGON);
export const verifyPassword = (hash: string, password: string) => argonVerify(hash, password);

export function newSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function cookieName(): string {
  return isProd ? SESSION_COOKIE_PROD : SESSION_COOKIE;
}

export function cookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export async function createSession(userId: string, ip?: string | null, userAgent?: string | null) {
  const token = newSessionToken();
  const now = new Date();
  const expires = new Date(now.getTime() + env.SESSION_TTL_DAYS * 86400_000);
  const absolute = new Date(now.getTime() + env.SESSION_ABSOLUTE_TTL_DAYS * 86400_000);

  await db.delete(authSessions).where(and(eq(authSessions.userId, userId), lt(authSessions.expiresAt, now)));

  const existing = await db
    .select({ id: authSessions.id, createdAt: authSessions.createdAt })
    .from(authSessions)
    .where(eq(authSessions.userId, userId))
    .orderBy(authSessions.createdAt);

  if (existing.length >= MAX_SESSIONS_PER_USER) {
    const remove = existing.slice(0, existing.length - MAX_SESSIONS_PER_USER + 1).map((s) => s.id);
    for (const id of remove) {
      await db.delete(authSessions).where(eq(authSessions.id, id));
    }
  }

  await db.insert(authSessions).values({
    tokenHash: hashToken(token),
    userId,
    expiresAt: expires,
    absoluteExpiresAt: absolute,
    ip: ip && /^[0-9a-f:.]+$/i.test(ip) ? ip : null,
    userAgent: userAgent?.slice(0, 400) ?? null,
  });
  return token;
}

export type SessionResult = {
  sessionId: string;
  user: typeof users.$inferSelect;
};

export async function readSession(token: string | undefined): Promise<SessionResult | null> {
  if (!token) return null;
  const rows = await db
    .select({ session: authSessions, user: users })
    .from(authSessions)
    .innerJoin(users, eq(authSessions.userId, users.id))
    .where(eq(authSessions.tokenHash, hashToken(token)))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  const now = Date.now();
  if (row.session.expiresAt.getTime() <= now || row.session.absoluteExpiresAt.getTime() <= now) {
    await db.delete(authSessions).where(eq(authSessions.id, row.session.id));
    return null;
  }
  const remaining = row.session.expiresAt.getTime() - now;
  if (remaining < 86400_000) {
    const next = new Date(Math.min(now + env.SESSION_TTL_DAYS * 86400_000, row.session.absoluteExpiresAt.getTime()));
    await db
      .update(authSessions)
      .set({ expiresAt: next, lastUsedAt: new Date() })
      .where(eq(authSessions.id, row.session.id));
  } else if (now - row.session.lastUsedAt.getTime() > 3600_000) {
    await db.update(authSessions).set({ lastUsedAt: new Date() }).where(eq(authSessions.id, row.session.id));
  }
  return { sessionId: row.session.id, user: row.user };
}

export async function deleteSession(sessionId: string) {
  await db.delete(authSessions).where(eq(authSessions.id, sessionId));
}

export async function deleteOtherSessions(userId: string, keepSessionId?: string) {
  if (keepSessionId) {
    await db
      .delete(authSessions)
      .where(and(eq(authSessions.userId, userId), sql`${authSessions.id} <> ${keepSessionId}`));
  } else {
    await db.delete(authSessions).where(eq(authSessions.userId, userId));
  }
}

export async function requireSessionUser(token: string | undefined) {
  const session = await readSession(token);
  if (!session) throw unauthorized();
  return session;
}

export async function purgeExpiredSessions() {
  await db.delete(authSessions).where(lt(authSessions.expiresAt, new Date()));
}

export { gt };
