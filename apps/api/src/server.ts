import { buildApp } from "./app.js";
import { env } from "./env.js";
import { closeDb } from "./db/client.js";

const app = await buildApp();
let closing = false;

async function shutdown(signal: string) {
  if (closing) return;
  closing = true;
  app.log.info({ signal }, "shutting down");
  try {
    await app.close();
    await closeDb();
  } finally {
    process.exit(0);
  }
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

try {
  await app.listen({ port: env.PORT, host: "0.0.0.0" });
  app.log.info(`API Les SIAP UTBK siap di port ${env.PORT}`);
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
