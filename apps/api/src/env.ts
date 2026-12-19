import path from "node:path";
import { z } from "zod";

const envFile = path.resolve(import.meta.dirname, "..", ".env");
try {
  process.loadEnvFile(envFile);
} catch {
  // .env is optional in production where the platform injects variables.
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  DATABASE_URL: z.string().min(10),
  DIRECT_URL: z.string().optional().default(""),
  DATABASE_URL_UNPOOLED: z.string().optional().default(""),
  DATABASE_SCHEMA: z.string().regex(/^[a-z_][a-z0-9_]*$/).default("public"),
  DATABASE_SSL: z.enum(["auto", "disable"]).default("auto"),
  TRUST_PROXY: z.enum(["auto", "true", "false"]).default("auto"),
  COOKIE_SECRET: z.string().min(32, "COOKIE_SECRET minimal 32 karakter."),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  SESSION_ABSOLUTE_TTL_DAYS: z.coerce.number().int().min(1).max(365).default(30),
  RATE_LIMIT_LOGIN: z.string().default("10/15m"),
  RATE_LIMIT_REGISTER: z.string().default("5/h"),
  RATE_LIMIT_TRIAL: z.string().default("20/h"),
  LOG_LEVEL: z.string().default("info"),
  RESEND_API_KEY: z.string().optional().default(""),
  MAIL_FROM: z.string().default("Les SIAP UTBK <onboarding@resend.dev>"),
  MAIL_REDIRECT_TO: z.string().optional().default(""),
  CHAT_PROVIDER: z.enum(["ovh", "openai"]).default("ovh"),
  OVH_AI_ENDPOINT: z.string().default("https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions"),
  CHAT_API_URL: z.string().default("https://api.groq.com/openai/v1"),
  CHAT_API_KEY: z.string().optional().default(""),
  CHAT_MODEL: z.string().default("llama-3.3-70b-versatile"),
  SEED_ADMIN_EMAIL: z.string().default("admin@lessiap.id"),
  SEED_ADMIN_USERNAME: z.string().default("siap.root"),
  SEED_ADMIN_PASSWORD: z.string().optional().default(""),
  SEED_FIKRI_EMAIL: z.string().default("fikri@lessiap.id"),
  SEED_FIKRI_USERNAME: z.string().default("fikri.siap"),
  SEED_FIKRI_PASSWORD: z.string().optional().default(""),
  SEED_FADHIL_EMAIL: z.string().default("fadhil@lessiap.id"),
  SEED_FADHIL_USERNAME: z.string().default("fadhil.siap"),
  SEED_FADHIL_PASSWORD: z.string().optional().default(""),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Environment tidak valid:", parsed.error.flatten().fieldErrors);
  throw new Error("Environment tidak valid. Periksa apps/api/.env.");
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";
export const corsOrigins = env.CORS_ORIGIN.split(",")
  .map((s) => s.trim())
  .filter(Boolean);
export const migrationUrl = env.DIRECT_URL || env.DATABASE_URL_UNPOOLED || env.DATABASE_URL;
