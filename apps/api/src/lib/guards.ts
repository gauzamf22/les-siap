import type { FastifyRequest } from "fastify";
import type { users } from "../db/schema.js";
import { AppError, forbidden, unauthorized } from "./errors.js";

type User = typeof users.$inferSelect;

export function requireUser(request: FastifyRequest): User {
  if (!request.user) throw unauthorized();
  return request.user;
}

const STATUS_ERROR: Record<string, [string, string]> = {
  pending: ["ACCOUNT_PENDING", "Akunmu sedang menunggu persetujuan admin."],
  rejected: ["ACCOUNT_REJECTED", "Pendaftaran akunmu belum disetujui."],
  suspended: ["ACCOUNT_SUSPENDED", "Akunmu sedang dibekukan. Hubungi admin."],
};

export function requireActive(request: FastifyRequest): User {
  const user = requireUser(request);
  if (user.status !== "active") {
    const [code, message] = STATUS_ERROR[user.status] ?? ["ACCOUNT_INACTIVE", "Akun belum aktif."];
    throw new AppError(code, message, 403);
  }
  return user;
}

export function requireAdmin(request: FastifyRequest): User {
  const user = requireActive(request);
  if (user.role !== "admin") throw forbidden("Halaman ini khusus admin.");
  return user;
}
