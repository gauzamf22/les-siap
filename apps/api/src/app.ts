import Fastify, { type FastifyInstance } from "fastify";
import helmet from "@fastify/helmet";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { sql } from "drizzle-orm";
import { db } from "./db/client.js";
import { env, corsOrigins, isProd } from "./env.js";
import { AppError } from "./lib/errors.js";
import { assertOrigin } from "./lib/origin.js";
import { clientIp, trustPlatformProxy } from "./lib/client-ip.js";
import { BOT_METHODS, isBlockedBot } from "./lib/bot-guard.js";
import { registerAuth } from "./plugins/auth.js";
import { publicRoutes } from "./modules/public/routes.js";
import { authRoutes } from "./modules/auth/routes.js";
import { studentRoutes } from "./modules/student/routes.js";
import { adminRoutes } from "./modules/admin/routes.js";

export async function buildApp(opts: { logger?: boolean } = {}): Promise<FastifyInstance> {
  const app = Fastify({
    logger:
      opts.logger === false
        ? false
        : {
            level: env.LOG_LEVEL,
            redact: {
              paths: [
                "req.headers.cookie",
                "req.headers.authorization",
                "password",
                "passwordHash",
                "*.password",
                "*.passwordHash",
              ],
              censor: "[redacted]",
            },
          },
    trustProxy: trustPlatformProxy,
    bodyLimit: 256 * 1024,
    requestIdHeader: "x-request-id",
  });

  await registerAuth(app);

  app.addHook("onRequest", async (request) => {
    if (BOT_METHODS[request.method] && isBlockedBot(request.headers["user-agent"])) {
      throw new AppError("BOT_BLOCKED", "Permintaan otomatis diblokir.", 403);
    }
    assertOrigin(request);
  });

  await app.register(helmet, {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "same-site" },
  });
  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin || corsOrigins.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["content-type", "x-request-id"],
    maxAge: 600,
  });
  await app.register(rateLimit, {
    max: 300,
    timeWindow: "1 minute",
    keyGenerator: (request) => clientIp(request) ?? "unknown",
    errorResponseBuilder: () => ({
      error: { code: "RATE_LIMITED", message: "Terlalu banyak permintaan. Coba lagi sebentar lagi." },
    }),
  });

  app.get("/api/health", async (_request, reply) => {
    try {
      await db.execute(sql`select 1`);
      return { ok: true, db: true, version: "0.1.0", serverless: Boolean(process.env.VERCEL) };
    } catch {
      return reply.code(503).send({ ok: false, db: false, version: "0.1.0" });
    }
  });

  app.get("/", async () => ({
    name: "Les SIAP API",
    status: "ok",
    health: "/api/health",
    endpoints: ["/api/public/landing", "/api/auth/login", "/api/student/overview", "/api/admin/overview"],
  }));

  app.setNotFoundHandler((request, reply) => {
    reply.code(404).send({
      error: { code: "NOT_FOUND", message: "Endpoint tidak ditemukan." },
      requestId: request.id,
    });
  });

  app.setErrorHandler((error, request, reply) => {
    const err = error instanceof Error ? error : new Error(String(error));
    if (err instanceof AppError) {
      return reply.code(err.statusCode).send({
        error: { code: err.code, message: err.message, ...(err.fields ? { fields: err.fields } : {}) },
        requestId: request.id,
      });
    }
    const status = "statusCode" in err && typeof err.statusCode === "number" ? err.statusCode : 500;
    if (status === 429) {
      return reply.code(429).send({
        error: { code: "RATE_LIMITED", message: "Terlalu banyak permintaan. Coba lagi sebentar lagi." },
        requestId: request.id,
      });
    }
    if (status >= 400 && status < 500) {
      return reply.code(status).send({
        error: { code: "BAD_REQUEST", message: err.message },
        requestId: request.id,
      });
    }
    request.log.error({ err }, "unhandled error");
    if (!isProd) request.log.error(err.stack);
    return reply.code(500).send({
      error: { code: "INTERNAL", message: "Terjadi kesalahan. Coba lagi." },
      requestId: request.id,
    });
  });

  await app.register(publicRoutes, { prefix: "/api/public" });
  await app.register(authRoutes, { prefix: "/api/auth" });
  await app.register(studentRoutes, { prefix: "/api/student" });
  await app.register(adminRoutes, { prefix: "/api/admin" });

  return app;
}
