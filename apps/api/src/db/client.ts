import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { env } from "../env.js";
import * as schema from "./schema.js";

export const sqlClient = postgres(env.DATABASE_URL, {
  max: 3,
  prepare: false,
  idle_timeout: 20,
  connect_timeout: 10,
  ssl: env.NODE_ENV === "production" && env.DATABASE_SSL !== "disable" ? "require" : undefined,
  onnotice: () => {},
});

export const db = drizzle(sqlClient, { schema });

export async function closeDb() {
  await sqlClient.end({ timeout: 5 });
}
