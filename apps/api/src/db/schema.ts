import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  inet,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["admin", "student"]);
export const userStatus = pgEnum("user_status", ["pending", "active", "rejected", "suspended"]);
export const classMode = pgEnum("class_mode", ["online", "offline"]);
export const questionType = pgEnum("question_type", ["multiple_choice", "short_answer"]);
export const difficulty = pgEnum("difficulty", ["easy", "medium", "hard"]);
export const attemptStatus = pgEnum("attempt_status", ["in_progress", "submitted", "expired"]);
export const enrollmentStatus = pgEnum("enrollment_status", ["active", "expired", "paused"]);

const now = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    username: text("username"),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    role: userRole("role").notNull().default("student"),
    status: userStatus("status").notNull().default("pending"),
    showInLeaderboard: boolean("show_in_leaderboard").notNull().default(true),
    avatarUrl: text("avatar_url"),
    school: text("school"),
    grade: text("grade"),
    targetCampus: text("target_campus"),
    targetMajor: text("target_major"),
    phone: text("phone"),
    xp: integer("xp").notNull().default(0),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    approvedBy: uuid("approved_by"),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: now(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("users_email_unique").on(t.email),
    uniqueIndex("users_username_unique").on(t.username),
    index("users_status_idx").on(t.status),
    check("users_admin_active", sql`${t.role} <> 'admin' or ${t.status} = 'active'`),
  ],
);

export const authSessions = pgTable(
  "auth_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tokenHash: text("token_hash").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    absoluteExpiresAt: timestamp("absolute_expires_at", { withTimezone: true }).notNull(),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }).notNull().defaultNow(),
    ip: inet("ip"),
    userAgent: text("user_agent"),
    createdAt: now(),
  },
  (t) => [
    uniqueIndex("auth_sessions_token_hash_unique").on(t.tokenHash),
    index("auth_sessions_user_expiry_idx").on(t.userId, t.expiresAt),
  ],
);

export const packages = pgTable(
  "packages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    mode: classMode("mode").notNull(),
    sessionsPerMonth: integer("sessions_per_month").notNull(),
    minutesPerSession: integer("minutes_per_session").notNull(),
    priceIdr: integer("price_idr").notNull(),
    description: text("description").notNull().default(""),
    features: jsonb("features").$type<string[]>().notNull().default([]),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: now(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("packages_slug_unique").on(t.slug), index("packages_active_idx").on(t.isActive, t.sortOrder)],
);

export const enrollments = pgTable(
  "enrollments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    packageId: uuid("package_id")
      .notNull()
      .references(() => packages.id, { onDelete: "restrict" }),
    status: enrollmentStatus("status").notNull().default("active"),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    sessionsUsed: integer("sessions_used").notNull().default(0),
    createdAt: now(),
  },
  (t) => [index("enrollments_user_idx").on(t.userId, t.status)],
);

export const chapters = pgTable("chapters", {
  id: text("id").primaryKey(),
  subtest: text("subtest").notNull(),
  number: integer("number").notNull(),
  title: text("title").notNull(),
  priority: text("priority").notNull().default("medium"),
  keywords: text("keywords").notNull().default(""),
  questionCount: integer("question_count").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const questions = pgTable(
  "questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    seedRef: text("seed_ref"),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => chapters.id, { onDelete: "restrict" }),
    type: questionType("type").notNull(),
    promptHtml: text("prompt_html").notNull(),
    stimulusHtml: text("stimulus_html"),
    options: jsonb("options").$type<Array<{ label: string; html: string }>>().notNull().default([]),
    answerIndex: integer("answer_index"),
    answerText: text("answer_text"),
    answerUnit: text("answer_unit"),
    explanationHtml: text("explanation_html"),
    difficulty: difficulty("difficulty").notNull().default("medium"),
    sourceRef: text("source_ref"),
    isActive: boolean("is_active").notNull().default(true),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: now(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("questions_seed_ref_unique").on(t.seedRef),
    index("questions_chapter_active_idx").on(t.chapterId, t.isActive),
    check(
      "questions_mc_key",
      sql`${t.type} <> 'multiple_choice' or (jsonb_array_length(${t.options}) >= 2 and ${t.answerIndex} is not null and ${t.answerIndex} >= 0 and ${t.answerIndex} < jsonb_array_length(${t.options}))`,
    ),
    check(
      "questions_sa_key",
      sql`${t.type} <> 'short_answer' or (${t.answerText} is not null and length(btrim(${t.answerText})) > 0)`,
    ),
  ],
);

export const classSessions = pgTable(
  "class_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    mode: classMode("mode").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    durationMinutes: integer("duration_minutes").notNull(),
    location: text("location"),
    meetingUrl: text("meeting_url"),
    packageId: uuid("package_id").references(() => packages.id, { onDelete: "set null" }),
    capacity: integer("capacity").notNull().default(20),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: now(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("class_sessions_starts_idx").on(t.startsAt), index("class_sessions_published_idx").on(t.isPublished)],
);

export const attempts = pgTable(
  "attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    chapterId: text("chapter_id").references(() => chapters.id, { onDelete: "set null" }),
    mode: text("mode").notNull().default("drill"),
    status: attemptStatus("status").notNull().default("in_progress"),
    totalQuestions: integer("total_questions").notNull(),
    correctCount: integer("correct_count"),
    score: integer("score"),
    xpAwarded: integer("xp_awarded").notNull().default(0),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    durationSeconds: integer("duration_seconds"),
  },
  (t) => [
    index("attempts_user_started_idx").on(t.userId, t.startedAt.desc()),
    index("attempts_status_idx").on(t.status),
  ],
);

export const attemptItems = pgTable(
  "attempt_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    attemptId: uuid("attempt_id")
      .notNull()
      .references(() => attempts.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
    selectedIndex: integer("selected_index"),
    selectedText: text("selected_text"),
    isCorrect: boolean("is_correct"),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("attempt_items_attempt_question_unique").on(t.attemptId, t.questionId),
    uniqueIndex("attempt_items_attempt_position_unique").on(t.attemptId, t.position),
    index("attempt_items_attempt_idx").on(t.attemptId),
  ],
);

export const testimonials = pgTable(
  "testimonials",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    campus: text("campus").notNull(),
    program: text("program").notNull(),
    quote: text("quote").notNull(),
    imageUrl: text("image_url"),
    year: integer("year").notNull().default(2026),
    isPublished: boolean("is_published").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: now(),
  },
  (t) => [index("testimonials_published_idx").on(t.isPublished, t.sortOrder)],
);

export const knowledgeChunks = pgTable(
  "knowledge_chunks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    source: text("source").notNull(),
    title: text("title").notNull(),
    content: text("content").notNull(),
    tags: text("tags").notNull().default(""),
  },
  (t) => [uniqueIndex("knowledge_chunks_source_unique").on(t.source)],
);

export const announcements = pgTable("announcements", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  audience: text("audience").notNull().default("students"),
  isPublished: boolean("is_published").notNull().default(true),
  publishedAt: timestamp("published_at", { withTimezone: true }).defaultNow(),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: now(),
});

export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    targetType: text("target_type").notNull(),
    targetId: text("target_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
    ip: inet("ip"),
    createdAt: now(),
  },
  (t) => [index("audit_log_created_idx").on(t.createdAt.desc())],
);

export type User = typeof users.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Attempt = typeof attempts.$inferSelect;
