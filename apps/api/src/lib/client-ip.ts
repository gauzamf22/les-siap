import { isIP } from "node:net";
import type { FastifyRequest } from "fastify";
import { env } from "../env.js";

export const trustPlatformProxy = env.TRUST_PROXY === "true" || (env.TRUST_PROXY === "auto" && Boolean(process.env.VERCEL));

function firstIp(value: string | string[] | undefined): string | null {
  if (!value) return null;
  const raw = Array.isArray(value) ? value[0] : value;
  for (const part of String(raw).split(",")) {
    const candidate = part.trim().replace(/^\[|\]$/g, "").split(":")[0] ?? "";
    if (isIP(part.trim())) return part.trim();
    if (candidate && isIP(candidate)) return candidate;
  }
  return null;
}

/** Client address for limits and audit. XFF is only read behind a trusted platform proxy. */
export function clientIp(request: FastifyRequest): string | null {
  if (trustPlatformProxy) {
    const edge = firstIp(request.headers["x-vercel-forwarded-for"]) ?? firstIp(request.headers["x-real-ip"]);
    if (edge) return edge;
  }
  const socket = request.socket.remoteAddress;
  return socket && isIP(socket) ? socket : null;
}

export function safeIp(value: string | null | undefined): string | null {
  return value && isIP(value) ? value : null;
}
