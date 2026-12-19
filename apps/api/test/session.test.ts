import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { MAX_SESSIONS_PER_USER } from "@lessiap/shared";
import { closeDb, db } from "../src/db/client.js";
import { authSessions, users } from "../src/db/schema.js";
import {
  cookieName,
  cookieOptions,
  createSession,
  hashToken,
  newSessionToken,
  readSession,
} from "../src/lib/auth.js";

const email = `test-session-${randomBytes(6).toString("hex")}@lessiap.test`;
let userId = "";

beforeAll(async () => {
  const [row] = await db
    .insert(users)
    .values({ email, name: "Test Session", passwordHash: "not-used", status: "active" })
    .returning({ id: users.id });
  if (!row) throw new Error("Gagal membuat pengguna uji.");
  userId = row.id;
});

afterAll(async () => {
  if (userId) await db.delete(users).where(eq(users.id, userId));
  await closeDb();
});

describe("session security", () => {
  it("hashes tokens with sha256 without storing plaintext", () => {
    const token = newSessionToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{40,}$/);
    expect(hashToken(token)).toMatch(/^[a-f0-9]{64}$/);
    expect(hashToken(token)).toBe(hashToken(token));
    expect(hashToken(token)).not.toBe(token);
  });

  it("sets httpOnly, lax cookies on the root path", () => {
    expect(cookieName()).toMatch(/lessiap_session$/);
    const options = cookieOptions(600);
    expect(options.httpOnly).toBe(true);
    expect(options.sameSite).toBe("lax");
    expect(options.path).toBe("/");
    expect(options.maxAge).toBe(600);
  });

  it("keeps at most the configured number of sessions per user", async () => {
    for (let i = 0; i < MAX_SESSIONS_PER_USER + 2; i += 1) {
      const token = await createSession(userId, "127.0.0.1", "vitest");
      expect((await readSession(token))?.sessionId).toBeTruthy();
    }
    const rows = await db.select({ id: authSessions.id }).from(authSessions).where(eq(authSessions.userId, userId));
    expect(rows.length).toBe(MAX_SESSIONS_PER_USER);
  });

  it("rejects and deletes an expired session", async () => {
    const token = newSessionToken();
    const past = new Date(Date.now() - 60_000);
    await db.insert(authSessions).values({
      tokenHash: hashToken(token),
      userId,
      expiresAt: past,
      absoluteExpiresAt: past,
    });
    expect(await readSession(token)).toBeNull();
    const rows = await db.select({ id: authSessions.id }).from(authSessions).where(eq(authSessions.tokenHash, hashToken(token)));
    expect(rows.length).toBe(0);
  });

  it("rejects a session past its absolute lifetime even with a fresh sliding expiry", async () => {
    const token = newSessionToken();
    await db.insert(authSessions).values({
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + 86_400_000),
      absoluteExpiresAt: new Date(Date.now() - 1000),
    });
    expect(await readSession(token)).toBeNull();
  });
});
