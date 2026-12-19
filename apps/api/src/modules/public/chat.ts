import type { FastifyPluginAsync } from "fastify";
import { chatSchema, type ChatReply } from "@lessiap/shared";
import { env } from "../../env.js";
import { parse } from "../../lib/errors.js";
import { answerWithModel, retrievalAnswer, retrieve } from "../../lib/rag.js";

export const chatRoutes: FastifyPluginAsync = async (app) => {
  app.post("/chat", { config: { rateLimit: { max: 30, timeWindow: "1 hour" } } }, async (request) => {
    const input = parse(chatSchema, request.body);
    const lastUser = [...input.messages].reverse().find((m) => m.role === "user");
    if (!lastUser) {
      return { reply: "Tulis pertanyaanmu dulu ya.", sources: [], mode: "retrieval" } satisfies ChatReply;
    }
    const hits = await retrieve(lastUser.content, 6);
    const modelReply = await answerWithModel(
      { provider: env.CHAT_PROVIDER, url: env.CHAT_API_URL, key: env.CHAT_API_KEY, model: env.CHAT_MODEL },
      input.messages,
      hits,
    );
    const seen = new Set<string>();
    const sources = hits
      .filter((hit) => {
        if (seen.has(hit.title)) return false;
        seen.add(hit.title);
        return true;
      })
      .slice(0, 3)
      .map((hit) => ({ title: hit.title, source: hit.source }));
    return {
      reply: modelReply ?? retrievalAnswer(hits),
      sources,
      mode: modelReply ? "model" : "retrieval",
    } satisfies ChatReply;
  });
};
