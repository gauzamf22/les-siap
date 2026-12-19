import type { FastifyInstance } from "fastify";
import cookie from "@fastify/cookie";
import { cookieName, readSession } from "../lib/auth.js";

export async function registerAuth(app: FastifyInstance) {
  await app.register(cookie);
  app.decorateRequest("user", null);
  app.decorateRequest("sessionId", null);

  app.addHook("onRequest", async (request, reply) => {
    const name = cookieName();
    const token = request.cookies[name];
    if (!token) return;
    const session = await readSession(token);
    if (!session) {
      reply.clearCookie(name, { path: "/" });
      return;
    }
    request.user = session.user;
    request.sessionId = session.sessionId;
  });
}
