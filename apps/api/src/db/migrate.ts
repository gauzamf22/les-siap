import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";
import { env, migrationUrl } from "../env.js";

const dir = path.resolve(import.meta.dirname, "..", "..", "drizzle");

async function main() {
  const sql = postgres(migrationUrl, {
    max: 1,
    prepare: false,
    ssl: env.NODE_ENV === "production" && env.DATABASE_SSL !== "disable" ? "require" : undefined,
  });
  try {
    if (env.DATABASE_SCHEMA !== "public") {
      await sql.unsafe(`CREATE SCHEMA IF NOT EXISTS "${env.DATABASE_SCHEMA}"`);
    }
    await sql.unsafe(`SET search_path TO "${env.DATABASE_SCHEMA}"`);
    await sql.unsafe(
      `CREATE TABLE IF NOT EXISTS "__lessiap_migrations" (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`,
    );
    const applied = new Set(
      (await sql.unsafe<{ name: string }[]>(`SELECT name FROM "__lessiap_migrations"`)).map((r) => r.name),
    );
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".sql"))
      .sort();
    for (const file of files) {
      if (applied.has(file)) {
        console.log(`skip ${file}`);
        continue;
      }
      const content = fs.readFileSync(path.join(dir, file), "utf8");
      await sql.begin(async (tx) => {
        await tx.unsafe(content);
        await tx.unsafe(`INSERT INTO "__lessiap_migrations" (name) VALUES ($1)`, [file]);
      });
      console.log(`applied ${file}`);
    }
    console.log("Migrasi selesai.");
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((error) => {
  console.error("Migrasi gagal:", error instanceof Error ? error.message : error);
  process.exit(1);
});
