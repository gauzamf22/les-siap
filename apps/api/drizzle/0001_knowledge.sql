CREATE TABLE IF NOT EXISTS "knowledge_chunks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "source" text NOT NULL,
  "title" text NOT NULL,
  "content" text NOT NULL,
  "tags" text NOT NULL DEFAULT '',
  "tsv" tsvector GENERATED ALWAYS AS (to_tsvector('simple', "title" || ' ' || "content")) STORED
);
CREATE UNIQUE INDEX IF NOT EXISTS "knowledge_chunks_source_unique" ON "knowledge_chunks" ("source");
CREATE INDEX IF NOT EXISTS "knowledge_chunks_tsv_idx" ON "knowledge_chunks" USING gin ("tsv");
