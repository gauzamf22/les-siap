DO $$ BEGIN
  CREATE TYPE "user_role" AS ENUM ('admin', 'student');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE "user_status" AS ENUM ('pending', 'active', 'rejected', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE "class_mode" AS ENUM ('online', 'offline');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE "question_type" AS ENUM ('multiple_choice', 'short_answer');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE "difficulty" AS ENUM ('easy', 'medium', 'hard');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE "attempt_status" AS ENUM ('in_progress', 'submitted', 'expired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE TYPE "enrollment_status" AS ENUM ('active', 'expired', 'paused');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" text NOT NULL,
  "username" text,
  "password_hash" text NOT NULL,
  "name" text NOT NULL,
  "role" "user_role" NOT NULL DEFAULT 'student',
  "status" "user_status" NOT NULL DEFAULT 'pending',
  "show_in_leaderboard" boolean NOT NULL DEFAULT true,
  "avatar_url" text,
  "school" text,
  "grade" text,
  "target_campus" text,
  "target_major" text,
  "phone" text,
  "xp" integer NOT NULL DEFAULT 0,
  "approved_at" timestamptz,
  "approved_by" uuid,
  "last_login_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "users_admin_active" CHECK ("role" <> 'admin' OR "status" = 'active'),
  CONSTRAINT "users_approved_by_fk" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_unique" ON "users" ("email");
CREATE UNIQUE INDEX IF NOT EXISTS "users_username_unique" ON "users" ("username");
CREATE INDEX IF NOT EXISTS "users_status_idx" ON "users" ("status");

CREATE TABLE IF NOT EXISTS "auth_sessions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "token_hash" text NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "expires_at" timestamptz NOT NULL,
  "absolute_expires_at" timestamptz NOT NULL,
  "last_used_at" timestamptz NOT NULL DEFAULT now(),
  "ip" inet,
  "user_agent" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "auth_sessions_token_hash_unique" ON "auth_sessions" ("token_hash");
CREATE INDEX IF NOT EXISTS "auth_sessions_user_expiry_idx" ON "auth_sessions" ("user_id", "expires_at");

CREATE TABLE IF NOT EXISTS "packages" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "mode" "class_mode" NOT NULL,
  "sessions_per_month" integer NOT NULL,
  "minutes_per_session" integer NOT NULL,
  "price_idr" integer NOT NULL,
  "description" text NOT NULL DEFAULT '',
  "features" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "is_active" boolean NOT NULL DEFAULT true,
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "packages_slug_unique" ON "packages" ("slug");
CREATE INDEX IF NOT EXISTS "packages_active_idx" ON "packages" ("is_active", "sort_order");

CREATE TABLE IF NOT EXISTS "enrollments" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "package_id" uuid NOT NULL REFERENCES "packages"("id") ON DELETE RESTRICT,
  "status" "enrollment_status" NOT NULL DEFAULT 'active',
  "started_at" timestamptz NOT NULL DEFAULT now(),
  "expires_at" timestamptz,
  "sessions_used" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "enrollments_user_idx" ON "enrollments" ("user_id", "status");

CREATE TABLE IF NOT EXISTS "chapters" (
  "id" text PRIMARY KEY,
  "subtest" text NOT NULL,
  "number" integer NOT NULL,
  "title" text NOT NULL,
  "priority" text NOT NULL DEFAULT 'medium',
  "keywords" text NOT NULL DEFAULT '',
  "question_count" integer NOT NULL DEFAULT 0,
  "sort_order" integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "questions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "seed_ref" text,
  "chapter_id" text NOT NULL REFERENCES "chapters"("id") ON DELETE RESTRICT,
  "type" "question_type" NOT NULL,
  "prompt_html" text NOT NULL,
  "stimulus_html" text,
  "options" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "answer_index" integer,
  "answer_text" text,
  "answer_unit" text,
  "explanation_html" text,
  "difficulty" "difficulty" NOT NULL DEFAULT 'medium',
  "source_ref" text,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_by" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "questions_mc_key" CHECK ("type" <> 'multiple_choice' OR (jsonb_array_length("options") >= 2 AND "answer_index" IS NOT NULL AND "answer_index" >= 0 AND "answer_index" < jsonb_array_length("options"))),
  CONSTRAINT "questions_sa_key" CHECK ("type" <> 'short_answer' OR ("answer_text" IS NOT NULL AND length(btrim("answer_text")) > 0))
);
CREATE UNIQUE INDEX IF NOT EXISTS "questions_seed_ref_unique" ON "questions" ("seed_ref");
CREATE INDEX IF NOT EXISTS "questions_chapter_active_idx" ON "questions" ("chapter_id", "is_active");

CREATE TABLE IF NOT EXISTS "class_sessions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "title" text NOT NULL,
  "mode" "class_mode" NOT NULL,
  "starts_at" timestamptz NOT NULL,
  "duration_minutes" integer NOT NULL,
  "location" text,
  "meeting_url" text,
  "package_id" uuid REFERENCES "packages"("id") ON DELETE SET NULL,
  "capacity" integer NOT NULL DEFAULT 20,
  "is_published" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "class_sessions_starts_idx" ON "class_sessions" ("starts_at");
CREATE INDEX IF NOT EXISTS "class_sessions_published_idx" ON "class_sessions" ("is_published");

CREATE TABLE IF NOT EXISTS "attempts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "chapter_id" text REFERENCES "chapters"("id") ON DELETE SET NULL,
  "mode" text NOT NULL DEFAULT 'drill',
  "status" "attempt_status" NOT NULL DEFAULT 'in_progress',
  "total_questions" integer NOT NULL,
  "correct_count" integer,
  "score" integer,
  "xp_awarded" integer NOT NULL DEFAULT 0,
  "started_at" timestamptz NOT NULL DEFAULT now(),
  "expires_at" timestamptz NOT NULL,
  "submitted_at" timestamptz,
  "duration_seconds" integer
);
CREATE INDEX IF NOT EXISTS "attempts_user_started_idx" ON "attempts" ("user_id", "started_at" DESC);
CREATE INDEX IF NOT EXISTS "attempts_status_idx" ON "attempts" ("status");

CREATE TABLE IF NOT EXISTS "attempt_items" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "attempt_id" uuid NOT NULL REFERENCES "attempts"("id") ON DELETE CASCADE,
  "question_id" uuid NOT NULL REFERENCES "questions"("id") ON DELETE RESTRICT,
  "position" integer NOT NULL,
  "selected_index" integer,
  "selected_text" text,
  "is_correct" boolean,
  "answered_at" timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS "attempt_items_attempt_question_unique" ON "attempt_items" ("attempt_id", "question_id");
CREATE UNIQUE INDEX IF NOT EXISTS "attempt_items_attempt_position_unique" ON "attempt_items" ("attempt_id", "position");
CREATE INDEX IF NOT EXISTS "attempt_items_attempt_idx" ON "attempt_items" ("attempt_id");

CREATE TABLE IF NOT EXISTS "testimonials" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" text NOT NULL,
  "campus" text NOT NULL,
  "program" text NOT NULL,
  "quote" text NOT NULL,
  "image_url" text,
  "year" integer NOT NULL DEFAULT 2026,
  "is_published" boolean NOT NULL DEFAULT true,
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "testimonials_published_idx" ON "testimonials" ("is_published", "sort_order");

CREATE TABLE IF NOT EXISTS "announcements" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "title" text NOT NULL,
  "body" text NOT NULL,
  "audience" text NOT NULL DEFAULT 'students',
  "is_published" boolean NOT NULL DEFAULT true,
  "published_at" timestamptz DEFAULT now(),
  "created_by" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "audit_log" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "actor_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "action" text NOT NULL,
  "target_type" text NOT NULL,
  "target_id" text,
  "metadata" jsonb DEFAULT '{}'::jsonb,
  "ip" inet,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "audit_log_created_idx" ON "audit_log" ("created_at" DESC);
