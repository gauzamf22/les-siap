import { describe, expect, it } from "vitest";
import { signTrialToken, verifyTrialToken } from "../src/lib/trial-token.js";

describe("trial token", () => {
  it("round-trips a signed payload", () => {
    const token = signTrialToken({ subtest: "PM", ids: ["a", "b"], exp: Date.now() + 60_000 });
    const result = verifyTrialToken(token);
    expect(result).toEqual({ ok: true, payload: { subtest: "PM", ids: ["a", "b"], exp: expect.any(Number) } });
  });

  it("rejects tampered payloads and signatures", () => {
    const token = signTrialToken({ subtest: "PK", ids: ["a", "b"], exp: Date.now() + 60_000 });
    const [body, mac] = token.split(".");
    const swapped = Buffer.from(JSON.stringify({ subtest: "PU", ids: ["a", "b"], exp: Date.now() + 60_000 })).toString("base64url");
    expect(verifyTrialToken(`${swapped}.${mac}`)).toEqual({ ok: false, reason: "INVALID" });
    expect(verifyTrialToken(`${body}.${mac?.slice(0, -2)}xx`)).toEqual({ ok: false, reason: "INVALID" });
    expect(verifyTrialToken("not-a-token")).toEqual({ ok: false, reason: "INVALID" });
  });

  it("rejects expired tokens and empty question lists", () => {
    const expired = signTrialToken({ subtest: "PK", ids: ["a"], exp: Date.now() - 1 });
    expect(verifyTrialToken(expired)).toEqual({ ok: false, reason: "EXPIRED" });
    const empty = signTrialToken({ subtest: "PK", ids: [], exp: Date.now() + 60_000 });
    expect(verifyTrialToken(empty)).toEqual({ ok: false, reason: "INVALID" });
  });
});
