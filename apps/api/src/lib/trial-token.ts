import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../env.js";
import { TRIAL_TTL_MINUTES } from "@lessiap/shared";

export interface TrialPayload {
  subtest: "PK" | "PM" | "PU";
  ids: string[];
  exp: number;
}

const b64 = (value: string) => Buffer.from(value, "utf8").toString("base64url");
const sign = (body: string) => createHmac("sha256", env.COOKIE_SECRET).update(body).digest("base64url");

export function signTrialToken(payload: TrialPayload): string {
  const body = b64(JSON.stringify(payload));
  return `${body}.${sign(body)}`;
}

export function createTrialToken(subtest: TrialPayload["subtest"], ids: string[]): string {
  return signTrialToken({ subtest, ids, exp: Date.now() + TRIAL_TTL_MINUTES * 60_000 });
}

export type TrialVerify = { ok: true; payload: TrialPayload } | { ok: false; reason: "INVALID" | "EXPIRED" };

export function verifyTrialToken(token: string): TrialVerify {
  const [body, mac] = token.split(".");
  if (!body || !mac) return { ok: false, reason: "INVALID" };
  const expected = sign(body);
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false, reason: "INVALID" };
  let payload: TrialPayload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as TrialPayload;
  } catch {
    return { ok: false, reason: "INVALID" };
  }
  if (!payload || !Array.isArray(payload.ids) || typeof payload.exp !== "number") {
    return { ok: false, reason: "INVALID" };
  }
  if (payload.ids.length === 0 || payload.ids.length > 20) return { ok: false, reason: "INVALID" };
  if (payload.exp < Date.now()) return { ok: false, reason: "EXPIRED" };
  return { ok: true, payload };
}
