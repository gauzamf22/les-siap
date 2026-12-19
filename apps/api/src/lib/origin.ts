import type { FastifyRequest } from "fastify";
import { corsOrigins } from "../env.js";
import { AppError } from "../lib/errors.js";

const MUTATING: Record<string, true> = { POST: true, PUT: true, PATCH: true, DELETE: true };

export function assertOrigin(request: FastifyRequest) {
  if (!MUTATING[request.method]) return;
  const origin = request.headers.origin;
  if (!origin) {
    // Same origin server calls and CLI smoke tests must opt in explicitly.
    if (request.headers["x-siap-internal"] === "smoke") return;
    throw new AppError("ORIGIN_REJECTED", "Permintaan ditolak karena origin tidak dikenal.", 403);
  }
  if (!corsOrigins.includes(origin)) {
    throw new AppError("ORIGIN_REJECTED", "Permintaan ditolak karena origin tidak dikenal.", 403);
  }
}
