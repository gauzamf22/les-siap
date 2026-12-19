import { z } from "zod";

export const subtestSchema = z.enum(["PK", "PM", "PU"]);
export const userRoleSchema = z.enum(["admin", "student"]);
export const userStatusSchema = z.enum(["pending", "active", "rejected", "suspended"]);
export const questionTypeSchema = z.enum(["multiple_choice", "short_answer"]);
export const difficultySchema = z.enum(["easy", "medium", "hard"]);
export const classModeSchema = z.enum(["online", "offline"]);

const password = z
  .string()
  .min(10, "Password minimal 10 karakter.")
  .max(200, "Password maksimal 200 karakter.")
  .regex(/[A-Za-z]/, "Password harus memuat huruf.")
  .regex(/[0-9]/, "Password harus memuat angka.");

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Format email belum benar.");

const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username minimal 3 karakter.")
  .max(24, "Username maksimal 24 karakter.")
  .regex(/^[a-z0-9._]+$/, "Username hanya huruf, angka, titik, dan garis bawah.");

export const registerSchema = z
  .object({
    website: z.string().max(200).optional(),
    name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
    email,
    username: username.optional(),
    password,
    school: z.string().trim().max(120).optional(),
    grade: z.string().trim().max(20).optional(),
    targetCampus: z.string().trim().max(120).optional(),
    targetMajor: z.string().trim().max(120).optional(),
    phone: z.string().trim().max(30).optional(),
  })
  .strict();

export const loginSchema = z
  .object({
    identifier: z.string().trim().min(3, "Isi email atau username.").max(254),
    password: z.string().min(1, "Password wajib diisi.").max(200),
  })
  .strict();

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1).max(200), newPassword: password })
  .strict();

export const profileSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    school: z.string().trim().max(120).nullable().optional(),
    grade: z.string().trim().max(20).nullable().optional(),
    targetCampus: z.string().trim().max(120).nullable().optional(),
    targetMajor: z.string().trim().max(120).nullable().optional(),
    phone: z.string().trim().max(30).nullable().optional(),
    showInLeaderboard: z.boolean().optional(),
  })
  .strict();

export const drillCreateSchema = z
  .object({
    chapterId: z.string().trim().min(2).max(8).optional(),
    subtest: subtestSchema.optional(),
  })
  .strict()
  .refine((v) => Boolean(v.chapterId) !== Boolean(v.subtest), {
    message: "Pilih satu: bab atau subtes.",
  });

export const answerInputSchema = z
  .object({
    itemId: z.uuid(),
    selectedIndex: z.number().int().min(0).max(9).nullable().optional(),
    selectedText: z.string().trim().max(120).nullable().optional(),
  })
  .strict();

export const drillSubmitSchema = z
  .object({ answers: z.array(answerInputSchema).max(50) })
  .strict();

export const trialQuerySchema = z.object({ subtest: subtestSchema.default("PK") }).strict();

export const trialSubmitSchema = z
  .object({
    token: z.string().min(20).max(4000),
    answers: z
      .array(
        z
          .object({
            questionId: z.uuid(),
            selectedIndex: z.number().int().min(0).max(9).nullable().optional(),
            selectedText: z.string().trim().max(120).nullable().optional(),
          })
          .strict(),
      )
      .max(20),
  })
  .strict();

export const adminUserPatchSchema = z
  .object({
    status: userStatusSchema.optional(),
    role: userRoleSchema.optional(),
    note: z.string().trim().max(200).optional(),
  })
  .strict()
  .refine((v) => Boolean(v.status) !== Boolean(v.role), { message: "Ubah status atau peran, satu per satu." });

export const adminPasswordSchema = z.object({ password }).strict();

export const questionOptionSchema = z
  .object({ label: z.string().trim().min(1).max(2), html: z.string().trim().min(1).max(4000) })
  .strict();

export const questionInputSchema = z
  .object({
    chapterId: z.string().trim().min(2).max(8),
    type: questionTypeSchema,
    promptHtml: z.string().trim().min(3).max(20000),
    stimulusHtml: z.string().trim().max(20000).nullable().optional(),
    options: z.array(questionOptionSchema).max(5).optional(),
    answerIndex: z.number().int().min(0).max(4).nullable().optional(),
    answerText: z.string().trim().max(160).nullable().optional(),
    answerUnit: z.string().trim().max(24).nullable().optional(),
    explanationHtml: z.string().trim().max(30000).nullable().optional(),
    difficulty: difficultySchema.default("medium"),
    isActive: z.boolean().default(true),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.type === "multiple_choice") {
      const options = value.options ?? [];
      if (options.length < 2) {
        ctx.addIssue({ code: "custom", path: ["options"], message: "Pilihan ganda butuh minimal dua opsi." });
      }
      if (value.answerIndex == null || value.answerIndex < 0 || value.answerIndex >= options.length) {
        ctx.addIssue({ code: "custom", path: ["answerIndex"], message: "Kunci jawaban harus menunjuk salah satu opsi." });
      }
    } else if (!value.answerText || value.answerText.trim() === "") {
      ctx.addIssue({ code: "custom", path: ["answerText"], message: "Kunci jawaban isian wajib diisi." });
    }
  });

export const packageInputSchema = z
  .object({
    slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
    name: z.string().trim().min(2).max(80),
    mode: classModeSchema,
    sessionsPerMonth: z.number().int().min(1).max(30),
    minutesPerSession: z.number().int().min(30).max(300),
    priceIdr: z.number().int().min(0).max(100_000_000),
    description: z.string().trim().max(600).default(""),
    features: z.array(z.string().trim().max(120)).max(12).default([]),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().min(0).max(100).default(0),
  })
  .strict();

export const classInputSchema = z
  .object({
    title: z.string().trim().min(3).max(120),
    mode: classModeSchema,
    startsAt: z.iso.datetime({ offset: true }),
    durationMinutes: z.number().int().min(15).max(300),
    location: z.string().trim().max(160).nullable().optional(),
    meetingUrl: z
      .string()
      .trim()
      .max(500)
      .regex(/^https?:\/\/[^\s]+$/i, "Tautan harus http atau https.")
      .nullable()
      .optional(),
    capacity: z.number().int().min(1).max(500).default(20),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const testimonialInputSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    campus: z.string().trim().min(2).max(80),
    program: z.string().trim().min(2).max(80),
    quote: z.string().trim().min(10).max(500),
    imageUrl: z.string().trim().max(500).nullable().optional(),
    year: z.number().int().min(2020).max(2030).default(2026),
    isPublished: z.boolean().default(true),
    sortOrder: z.number().int().min(0).max(100).default(0),
  })
  .strict();

export const announcementInputSchema = z
  .object({
    title: z.string().trim().min(3).max(120),
    body: z.string().trim().min(3).max(4000),
    audience: z.enum(["all", "students", "admins"]).default("students"),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  q: z.string().trim().max(80).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type DrillCreateInput = z.infer<typeof drillCreateSchema>;
export type DrillSubmitInput = z.infer<typeof drillSubmitSchema>;
export type QuestionInput = z.infer<typeof questionInputSchema>;
export type PackageInput = z.infer<typeof packageInputSchema>;
export type ClassInput = z.infer<typeof classInputSchema>;
export type TestimonialInput = z.infer<typeof testimonialInputSchema>;
export type AnnouncementInput = z.infer<typeof announcementInputSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type AdminUserPatch = z.infer<typeof adminUserPatchSchema>;

export const chatSchema = z
  .object({
    messages: z
      .array(
        z
          .object({
            role: z.enum(["user", "assistant"]),
            content: z.string().trim().min(1).max(1200),
          })
          .strict(),
      )
      .min(1)
      .max(12),
  })
  .strict();

export type ChatInput = z.infer<typeof chatSchema>;
