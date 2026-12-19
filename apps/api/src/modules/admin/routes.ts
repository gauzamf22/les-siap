import type { FastifyInstance } from "fastify";
import { requireAdmin } from "../../lib/guards.js";
import { adminUsers } from "./users.js";
import { adminProgress } from "./progress.js";
import { adminQuestions } from "./questions.js";
import { adminContent } from "./content.js";
import { adminOverview } from "./overview.js";

export async function adminRoutes(app: FastifyInstance) {
  app.addHook("preHandler", async (request) => {
    requireAdmin(request);
  });
  await app.register(adminOverview);
  await app.register(adminUsers);
  await app.register(adminProgress);
  await app.register(adminQuestions);
  await app.register(adminContent);
}
