import { describe, expect, it } from "vitest";
import type { FastifyRequest } from "fastify";
import { requireActive, requireAdmin, requireUser } from "../src/lib/guards.js";
import { AppError } from "../src/lib/errors.js";

const baseUser = {
  id: "00000000-0000-4000-8000-000000000000",
  email: "siswa@lessiap.test",
  username: "siswa",
  passwordHash: "x",
  name: "Siswa",
  role: "student" as const,
  status: "pending" as const,
  showInLeaderboard: true,
  avatarUrl: null,
  school: null,
  grade: null,
  targetCampus: null,
  targetMajor: null,
  phone: null,
  xp: 0,
  approvedAt: null,
  approvedBy: null,
  lastLoginAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

function request(user?: Partial<typeof baseUser>): FastifyRequest {
  return (user ? { user: { ...baseUser, ...user } } : {}) as FastifyRequest;
}

describe("access guards", () => {
  it("requires a session", () => {
    expect(() => requireUser(request())).toThrowError(AppError);
    expect(() => requireActive(request())).toThrowError(/masuk/i);
  });

  it("blocks pending, rejected, and suspended accounts from active routes", () => {
    for (const status of ["pending", "rejected", "suspended"] as const) {
      try {
        requireActive(request({ status, role: "admin" }));
        expect.unreachable("pending account was allowed");
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
        expect((error as AppError).statusCode).toBe(403);
      }
    }
  });

  it("allows active students on student routes but not admin routes", () => {
    expect(requireActive(request({ status: "active" })).role).toBe("student");
    expect(() => requireAdmin(request({ status: "active", role: "student" }))).toThrowError(/admin/i);
  });

  it("allows active admins on admin routes", () => {
    expect(requireAdmin(request({ status: "active", role: "admin" })).role).toBe("admin");
  });
});
