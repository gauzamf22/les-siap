import fs from "node:fs";
import path from "node:path";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, closeDb } from "../db/client.js";
import {
  announcements,
  attemptItems,
  attempts,
  chapters,
  classSessions,
  enrollments,
  knowledgeChunks,
  packages,
  questions,
  testimonials,
  users,
} from "../db/schema.js";
import { hashPassword } from "../lib/auth.js";
import { env, isProd } from "../env.js";

const CONTENT = path.resolve(import.meta.dirname, "../../../../content");

type ChapterSeed = {
  id: string;
  subtest: string;
  number: number;
  title: string;
  priority: string;
  keywords: string;
  questionCount: number;
  sortOrder: number;
};

type QuestionSeed = {
  seedRef: string;
  chapterId: string;
  type: "multiple_choice" | "short_answer";
  promptHtml: string;
  stimulusHtml: string | null;
  options: Array<{ label: string; html: string }>;
  answerIndex: number | null;
  answerText: string | null;
  answerUnit: string | null;
  explanationHtml: string | null;
  difficulty: "easy" | "medium" | "hard";
  sourceRef: string;
};

const PACKAGES = [
  {
    slug: "online-privat",
    name: "Online Privat",
    mode: "online" as const,
    sessionsPerMonth: 8,
    minutesPerSession: 90,
    priceIdr: 650_000,
    description: "Delapan sesi privat online per bulan. Materi disesuaikan target kampusmu.",
    features: ["8 sesi per bulan", "90 menit per sesi", "Rekaman sesi", "Latihan terarah"],
    sortOrder: 1,
  },
  {
    slug: "online-grup",
    name: "Online Grup",
    mode: "online" as const,
    sessionsPerMonth: 4,
    minutesPerSession: 120,
    priceIdr: 350_000,
    description: "Belajar bersama teman dari seluruh Indonesia dengan kelas grup online.",
    features: ["4 sesi per bulan", "120 menit per sesi", "Grup kecil", "Bank soal lengkap"],
    sortOrder: 2,
  },
  {
    slug: "offline-privat",
    name: "Offline Privat",
    mode: "offline" as const,
    sessionsPerMonth: 8,
    minutesPerSession: 120,
    priceIdr: 850_000,
    description: "Pendampingan privat tatap muka di Jogja. Fokus pada bab yang paling sulit.",
    features: ["8 sesi per bulan", "120 menit per sesi", "Tatap muka di Jogja", "Evaluasi tiap pekan"],
    sortOrder: 3,
  },
  {
    slug: "offline-grup",
    name: "Offline Grup",
    mode: "offline" as const,
    sessionsPerMonth: 4,
    minutesPerSession: 150,
    priceIdr: 450_000,
    description: "Kelas grup tatap muka di Jogja dengan diskusi dan try out bersama.",
    features: ["4 sesi per bulan", "150 menit per sesi", "Tatap muka di Jogja", "Try out berkala"],
    sortOrder: 4,
  },
];

const TESTIMONIALS = [
  {
    name: "Nadya P",
    campus: "Teknik Industri UGM",
    program: "Online Privat",
    quote: "Pembahasannya bikin aku paham kenapa jawabannya begitu, bukan cuma hafal kunci.",
    imageUrl: "/media/testimonials/t1.webp",
    sortOrder: 1,
  },
  {
    name: "Raka A",
    campus: "Ilmu Komputer ITB",
    program: "Online Grup",
    quote: "Timer latihannya bikin terbiasa kerja cepat. Waktu UTBK jadi jauh lebih tenang.",
    imageUrl: "/media/testimonials/t2.webp",
    sortOrder: 2,
  },
  {
    name: "Salsabila R",
    campus: "Kedokteran UNAIR",
    program: "Online Privat",
    quote: "Latihan per bab bikin tahu bagian mana yang masih bocor. Progresnya kelihatan.",
    imageUrl: "/media/testimonials/t3.webp",
    sortOrder: 3,
  },
  {
    name: "Bagas W",
    campus: "Statistika UI",
    program: "Offline Privat",
    quote: "Sesi tatap muka di Jogja enak, bisa langsung tanya bagian yang bikin bingung.",
    imageUrl: "/media/testimonials/t4.webp",
    sortOrder: 4,
  },
  {
    name: "Aulia M",
    campus: "Akuntansi UGM",
    program: "Offline Grup",
    quote: "Belajar bareng bikin nggak gampang menyerah. Diskusi soalnya seru.",
    imageUrl: "/media/testimonials/t5.webp",
    sortOrder: 5,
  },
  {
    name: "Dimas F",
    campus: "Teknik Sipil ITS",
    program: "Online Grup",
    quote: "Penalaran umum jadi lebih masuk akal setelah dibedah satu per satu.",
    imageUrl: "/media/testimonials/t6.webp",
    sortOrder: 6,
  },
];

const CLASS_TITLES = [
  ["PK: strategi hitung cepat", "online", 6, 2],
  ["PU: deduktif tanpa jebakan", "online", 8, 1],
  ["PM: membaca tabel dan tren", "online", 11, 3],
  ["PK: geometri bidang datar", "offline", 13, 4],
  ["PU: simpulan dan asumsi", "online", 16, 1],
  ["PM: pemodelan tarif dan laju", "offline", 19, 4],
] as const;

async function seedUsers() {
  const required = [
    ["SEED_ADMIN_PASSWORD", env.SEED_ADMIN_PASSWORD],
    ["SEED_FIKRI_PASSWORD", env.SEED_FIKRI_PASSWORD],
    ["SEED_FADHIL_PASSWORD", env.SEED_FADHIL_PASSWORD],
  ] as const;
  if (isProd) {
    for (const [key, value] of required) {
      if (!value) throw new Error(`${key} wajib diisi di production.`);
    }
  }
  const people = [
    {
      email: env.SEED_ADMIN_EMAIL,
      username: env.SEED_ADMIN_USERNAME,
      name: "Admin Les SIAP",
      role: "admin" as const,
      status: "active" as const,
      password: env.SEED_ADMIN_PASSWORD,
    },
    {
      email: env.SEED_FIKRI_EMAIL,
      username: env.SEED_FIKRI_USERNAME,
      name: "Fikri",
      role: "student" as const,
      status: "active" as const,
      password: env.SEED_FIKRI_PASSWORD,
    },
    {
      email: env.SEED_FADHIL_EMAIL,
      username: env.SEED_FADHIL_USERNAME,
      name: "Fadhil",
      role: "student" as const,
      status: "active" as const,
      password: env.SEED_FADHIL_PASSWORD,
    },
  ];
  const out: Array<{ id: string; email: string; role: "admin" | "student" }> = [];
  for (const person of people) {
    const [existing] = await db.select().from(users).where(eq(users.email, person.email)).limit(1);
    if (existing) {
      const [updated] = await db
        .update(users)
        .set({
          name: person.name,
          username: person.username,
          role: person.role,
          status: person.status,
          ...(person.password ? { passwordHash: await hashPassword(person.password) } : {}),
        })
        .where(eq(users.id, existing.id))
        .returning();
      out.push({ id: updated!.id, email: updated!.email, role: updated!.role });
      continue;
    }
    if (!person.password) throw new Error(`Password untuk ${person.email} kosong. Isi SEED password di .env.`);
    const passwordHash = await hashPassword(person.password);
    const [created] = await db
      .insert(users)
      .values({
        email: person.email,
        username: person.username,
        name: person.name,
        role: person.role,
        status: person.status,
        passwordHash,
        approvedAt: new Date(),
      })
      .returning();
    out.push({ id: created!.id, email: created!.email, role: created!.role });
  }
  return out;
}

async function seedAttempt(userId: string, chapterId: string, daysAgo: number) {
  const rows = await db
    .select()
    .from(questions)
    .where(and(eq(questions.chapterId, chapterId), eq(questions.isActive, true)))
    .limit(12);
  if (!rows.length) return;
  const startedAt = new Date(Date.now() - daysAgo * 86400_000);
  const expiresAt = new Date(startedAt.getTime() + 20 * 60_000);
  const submittedAt = new Date(startedAt.getTime() + 14 * 60_000);
  const total = rows.length;
  const correct = Math.max(1, Math.floor(total * 0.75));
  const xp = correct * 10 + 20;
  await db.transaction(async (tx) => {
    const [attempt] = await tx
      .insert(attempts)
      .values({
        userId,
        chapterId,
        mode: "drill",
        status: "submitted",
        totalQuestions: total,
        correctCount: correct,
        score: Math.round((correct / total) * 100),
        xpAwarded: xp,
        startedAt,
        expiresAt,
        submittedAt,
        durationSeconds: 14 * 60,
      })
      .returning();
    if (!attempt) return;
    await tx.insert(attemptItems).values(
      rows.map((q, i) => {
        const isCorrect = i < correct;
        let selectedIndex: number | null = null;
        let selectedText: string | null = null;
        if (q.type === "multiple_choice") {
          selectedIndex = isCorrect
            ? (q.answerIndex ?? 0)
            : ((q.answerIndex ?? 0) + 1) % Math.max(2, q.options.length);
        } else {
          selectedText = isCorrect ? q.answerText : "0";
        }
        return {
          attemptId: attempt.id,
          questionId: q.id,
          position: i + 1,
          selectedIndex,
          selectedText,
          isCorrect,
          answeredAt: new Date(startedAt.getTime() + i * 20_000),
        };
      }),
    );
    await tx.update(users).set({ xp: sql`${users.xp} + ${xp}` }).where(eq(users.id, userId));
  });
}

async function main() {
  const chapterSeeds: ChapterSeed[] = JSON.parse(fs.readFileSync(path.join(CONTENT, "chapters.json"), "utf8"));
  const knowledgeSeeds: Array<{ source: string; title: string; content: string; tags: string }> = JSON.parse(
    fs.readFileSync(path.join(CONTENT, "knowledge.json"), "utf8"),
  );
  const questionSeeds: QuestionSeed[] = JSON.parse(fs.readFileSync(path.join(CONTENT, "questions.json"), "utf8"));
  if (questionSeeds.length !== 629) throw new Error(`Butuh 629 soal, ditemukan ${questionSeeds.length}.`);

  const seeded = await seedUsers();
  const admin = seeded.find((u) => u.role === "admin")!;
  const fikri = seeded.find((u) => u.email === env.SEED_FIKRI_EMAIL)!;
  const fadhil = seeded.find((u) => u.email === env.SEED_FADHIL_EMAIL)!;

  for (const p of PACKAGES) {
    await db
      .insert(packages)
      .values(p)
      .onConflictDoUpdate({
        target: packages.slug,
        set: {
          name: p.name,
          mode: p.mode,
          sessionsPerMonth: p.sessionsPerMonth,
          minutesPerSession: p.minutesPerSession,
          priceIdr: p.priceIdr,
          description: p.description,
          features: p.features,
          sortOrder: p.sortOrder,
          isActive: true,
          updatedAt: new Date(),
        },
      });
  }

  for (const c of chapterSeeds) {
    await db
      .insert(chapters)
      .values(c)
      .onConflictDoUpdate({
        target: chapters.id,
        set: {
          subtest: c.subtest,
          number: c.number,
          title: c.title,
          priority: c.priority,
          keywords: c.keywords,
          questionCount: c.questionCount,
          sortOrder: c.sortOrder,
        },
      });
  }

  for (let i = 0; i < questionSeeds.length; i += 100) {
    const chunk = questionSeeds.slice(i, i + 100);
    await db
      .insert(questions)
      .values(chunk.map((q) => ({ ...q, createdBy: admin.id })))
      .onConflictDoUpdate({
        target: questions.seedRef,
        set: {
          promptHtml: sql`excluded.prompt_html`,
          stimulusHtml: sql`excluded.stimulus_html`,
          options: sql`excluded.options`,
          answerIndex: sql`excluded.answer_index`,
          answerText: sql`excluded.answer_text`,
          answerUnit: sql`excluded.answer_unit`,
          explanationHtml: sql`excluded.explanation_html`,
          difficulty: sql`excluded.difficulty`,
          isActive: sql`excluded.is_active`,
          updatedAt: new Date(),
        },
      });
  }

  const knowledgeChunksSeed = [
    ...knowledgeSeeds,
    ...chapterSeeds.map((c) => ({
      source: `chapter:${c.id}`,
      title: `Bab ${c.id} ${c.title}`,
      content: `Subtes ${c.subtest}, bab nomor ${c.number}. Kata kunci: ${c.keywords}. Bab ini punya ${c.questionCount} soal di bank soal.`,
      tags: c.subtest,
    })),
    ...PACKAGES.map((p) => ({
      source: `package:${p.slug}`,
      title: `Paket ${p.name}`,
      content: `${p.description} ${p.sessionsPerMonth} sesi per bulan, ${p.minutesPerSession} menit per sesi, Rp${p.priceIdr.toLocaleString("id-ID")}. Fasilitas: ${p.features.join(", ")}.`,
      tags: "paket,harga",
    })),
  ];
  // Question prompts and explanations contain answer keys; never keep them in the public chat corpus.
  await db.delete(knowledgeChunks).where(sql`${knowledgeChunks.source} like 'question:%'`);
  for (let i = 0; i < knowledgeChunksSeed.length; i += 100) {
    await db
      .insert(knowledgeChunks)
      .values(knowledgeChunksSeed.slice(i, i + 100))
      .onConflictDoUpdate({
        target: knowledgeChunks.source,
        set: {
          title: sql`excluded.title`,
          content: sql`excluded.content`,
          tags: sql`excluded.tags`,
        },
      });
  }

  const classCount = await db.select({ n: sql<number>`count(*)` }).from(classSessions);
  if (Number(classCount[0]?.n ?? 0) === 0) {
    const values = CLASS_TITLES.map(([title, mode, dayOffset]) => {
      const start = new Date();
      start.setUTCDate(start.getUTCDate() + dayOffset);
      start.setUTCHours(12, 0, 0, 0);
      return {
        title,
        mode,
        startsAt: start,
        durationMinutes: mode === "online" ? 90 : 120,
        location: mode === "offline" ? "Jogja, Les SIAP UTBK" : null,
        meetingUrl: mode === "online" ? "https://meet.google.com/les-siap-utbk" : null,
        capacity: mode === "online" ? 30 : 12,
        isPublished: true,
        packageId: null as string | null,
      };
    });
    await db.insert(classSessions).values(values);
  }

  const existingTestimonials = await db
    .select({ name: testimonials.name })
    .from(testimonials)
    .where(inArray(testimonials.name, TESTIMONIALS.map((t) => t.name)));
  const known = new Set(existingTestimonials.map((t) => t.name));
  const missing = TESTIMONIALS.filter((t) => !known.has(t.name));
  if (missing.length) {
    await db.insert(testimonials).values(
      missing.map((t) => ({
        ...t,
        year: 2026,
        isPublished: true,
      })),
    );
  }

  const announcementsSeed = [
    {
      title: "Selamat datang di Les SIAP UTBK",
      body: "Mulai dari latihan 12 soal per bab. Setiap jawaban punya pembahasan, jadi kamu tahu alasannya.",
      audience: "students",
    },
    {
      title: "Jadwal pekan ini",
      body: "Kelas online dan offline sudah dibuka. Cek menu Jadwal untuk melihat waktu dan lokasi.",
      audience: "students",
    },
  ];
  const existingNews = await db
    .select({ title: announcements.title })
    .from(announcements)
    .where(inArray(announcements.title, announcementsSeed.map((a) => a.title)));
  const newsKnown = new Set(existingNews.map((a) => a.title));
  const newsMissing = announcementsSeed.filter((a) => !newsKnown.has(a.title));
  if (newsMissing.length) {
    await db.insert(announcements).values(
      newsMissing.map((a) => ({ ...a, isPublished: true, publishedAt: new Date(), createdBy: admin.id })),
    );
  }

  const pkgRows = await db.select().from(packages);
  const bySlug = new Map(pkgRows.map((p) => [p.slug, p.id]));
  const enrollmentsSeed = [
    { userId: fikri.id, packageId: bySlug.get("online-privat")!, sessionsUsed: 3 },
    { userId: fadhil.id, packageId: bySlug.get("offline-privat")!, sessionsUsed: 5 },
  ];
  for (const e of enrollmentsSeed) {
    const [exists] = await db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(and(eq(enrollments.userId, e.userId), eq(enrollments.status, "active")))
      .limit(1);
    if (!exists) {
      await db.insert(enrollments).values({
        userId: e.userId,
        packageId: e.packageId,
        status: "active",
        expiresAt: new Date(Date.now() + 30 * 86400_000),
        sessionsUsed: e.sessionsUsed,
      });
    }
  }

  for (const student of [
    { id: fikri.id, chapters: ["PK01", "PU01"], offset: 3 },
    { id: fadhil.id, chapters: ["PM01", "PU02"], offset: 5 },
  ]) {
    const [existing] = await db
      .select({ n: sql<number>`count(*)` })
      .from(attempts)
      .where(and(eq(attempts.userId, student.id), eq(attempts.status, "submitted")));
    if (Number(existing?.n ?? 0) > 0) continue;
    for (const [index, chapterId] of student.chapters.entries()) {
      await seedAttempt(student.id, chapterId, student.offset + index);
    }
  }

  console.log("Seed selesai.");
  console.log("Admin:", env.SEED_ADMIN_EMAIL, "/", env.SEED_ADMIN_USERNAME);
  console.log("Siswa:", env.SEED_FIKRI_EMAIL, "/", env.SEED_FIKRI_USERNAME);
  console.log("Siswa:", env.SEED_FADHIL_EMAIL, "/", env.SEED_FADHIL_USERNAME);
  console.log("Password dibaca dari env, tidak dicetak.");
  await closeDb();
}

main().catch(async (error) => {
  console.error("Seed gagal:", error instanceof Error ? error.message : error);
  await closeDb();
  process.exit(1);
});
