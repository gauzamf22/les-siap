# Les SIAP UTBK — Plan

## Context

Build a production-ready landing page plus student and admin dashboards for **Les SIAP UTBK**, a tutoring brand for UTBK 2027. Visitors get a 3D intro, a detailed landing page, and a no-account 10-question trial. Registration is email + password with admin approval before dashboard access. Students drill 629 seeded questions, see the correct answer and the reason for every answer, track progress, and appear on a leaderboard. Admins approve accounts, monitor each student's progress, and manage questions with answer keys, packages, classes, testimonials, and announcements.

Two deployable apps in one pnpm workspace: Next.js frontend and Fastify API. Local backend runs in Docker; both apps deploy to Vercel; Postgres via Drizzle. No payment gateway in this scope, packages are informational and CTA goes to admin/WhatsApp.

## Fixed product decisions

- Brand: **Les SIAP UTBK**. Tagline: **“Belajar yang nyantol, bukan cuma numpuk.”**
- Language: Indonesian. Copy rule: **no hyphen or dash between words** in visible copy (`e-mail`, `live-class`, `UTBK-SNBT`, `check-in` are banned; write `email`, `live class`, `UTBK SNBT`, `cek`). No purple or violet. Use green, cream, acid lime, amber only.
- Subtests and timings, shown on landing and used by the drill:

| Code | Nama subtes | Soal UTBK | Waktu UTBK | Bab |
|---|---|---|---|---|
| PK | Pengetahuan Kuantitatif | 20 | 20 menit | 20 |
| PM | Penalaran Matematika | 20 | 42,5 menit | 4 |
| PU | Penalaran Umum | 30 | 30 menit | 9 |

- Content source: the two HTML files already in the project root. The module contains **629 questions in 53 packages across 33 chapters**; 512 multiple choice, 117 short answer, every question has an encrypted step-by-step explanation. The tutor PIN file provides the 33 decryption PINs. Extract all content offline; do not scrape the web.
- Tutor photos: extract the two base64 JPEGs from the module's `TIM` array (Fikri and Faadhil) and use them for the hanging photo section. Display name **Fadhil** per the request, source spelling `Faadhil` is kept in seed metadata.
- Accounts: one admin, two students. Passwords are long, mixed, and supplied separately; never commit plaintext passwords to a public repository. Local and production seed values for this handoff: admin `siap.root` / `S1ap!Kuat#2027`, Fikri `fikri.siap` / `F1kri!Siap#27`, Fadhil `fadhil.siap` / `F4dhil!Siap#27`. Put them in `apps/api/.env` and Vercel env only; README lists emails and usernames, not passwords.
- No payment gateway. Packages show mode, sessions per month, minutes per session, and price. Payment and enrollment questions go to admin **Fikri** on WhatsApp `+62 881 0107 88911`; link `https://wa.me/62881010788911` with prefilled text “Halo Kak Fikri, saya mau tanya paket Les SIAP UTBK.” Use the official WhatsApp glyph as an inline SVG component, not an emoji.

## Repo layout

```text
.
├─ apps/
│  ├─ web/                     @lessiap/web  Next.js 16 App Router
│  └─ api/                     @lessiap/api  Fastify 5 + Drizzle
├─ packages/
│  └─ shared/                  @lessiap/shared  Zod contracts, types, canonical answer, subtest meta
├─ content/
│  ├─ chapters.json            generated from module
│  ├─ questions.json           generated, sanitized, with answer + explanation
│  ├─ plan.json                generated 24 sesi
│  └─ media/tutors/            fikri.webp, fadhil.webp
├─ scripts/
│  ├─ extract-modul.mjs        HTML → content/*.json + tutor photos
│  └─ check-copy.mjs           fail on hyphen/dash between letters in copy files
├─ docs/
│  ├─ running.md
│  ├─ deployment.md
│  ├─ env.md
│  └─ design.md
├─ infra/
│  └─ docker/api.Dockerfile
├─ docker-compose.yml          db + api
├─ docker-compose.dev.yml      db only
├─ package.json
├─ pnpm-workspace.yaml
├─ README.md
└─ SECURITY.md
```

Keep the two source HTML files untouched at the repo root. The extractor reads them once and writes committed JSON, so deployment and seeding never depend on those filenames.

## Brand, logo, characters, design system

### Logo and identity

- Create `apps/web/src/components/brand/logo.tsx` exporting `LogoMark` and `LogoLockup`.
- Mark: 40×40 rounded square, `#0B3D2E` forest, cream “S” built from two offset arcs, a lime sprout leaf at the top right, and a small cream check at the bottom right. No gradient, no purple. Wordmark `SIAP` in Bricolage Grotesque 700, tracking `-0.06em`; `UTBK 2027` in Martian Mono 10px, tracking `0.18em`.
- `apps/web/src/app/icon.svg` uses the mark. `apple-icon.png` generated from the mark.
- Build `apps/web/src/components/brand/og-image.tsx` with `next/og`: forest background, cream headline, mark, “629 soal berkunci”, “Mulai dari 10 soal gratis”.

### Characters and mascot

- Create original SVG components in `apps/web/src/components/characters/`:
  - `KecaMascot`: green mung bean/sprout body, cream belly, two lime leaves, big eyes, tiny arms. Variants `idle`, `happy`, `thinking`, `sleepy`, `pointing`. Props `size`, `mood`, `trackPointer`.
  - `Pena`: lime pencil with eyes; used in drill and admin empty states.
  - `Buku`: cream book with lime bookmark; used in leaderboard and 404.
  - `Eyes`: shared iris/pupil group with pointer tracking, `requestAnimationFrame` lerp, clamped ±3px; disabled under reduced motion.
- All characters hand-coded SVG with thick ink outlines, flat fills, one subtle gloss highlight. No emoji icons, no raster clipart in the UI.
- Generate one raster mascot artwork with `skill://griphub-image` for the OG image and a fallback poster: prompt a flat vector friend, green sprout bean, cream belly, lime leaves, thick ink outline, cream background, centered, no text. Save to `apps/web/public/media/brand/keca-og.png`. If generation fails, use the SVG mark composition in `next/og` instead.
- The 3D intro also includes a small low-poly Keca sprout on top of the stack.

### Tokens

Define in `apps/web/src/app/globals.css` under Tailwind v4 `@theme`:

```css
--color-paper: oklch(97.4% 0.014 95);
--color-surface: oklch(99.2% 0.006 95);
--color-ink: oklch(22% 0.035 155);
--color-ink-soft: oklch(44% 0.025 155);
--color-line: oklch(88% 0.018 120);
--color-brand: oklch(52% 0.14 157);
--color-brand-deep: oklch(31% 0.07 160);
--color-lime: oklch(88% 0.19 118);
--color-amber: oklch(80% 0.15 75);
--color-danger: oklch(58% 0.19 25);
```

Subtest colors: PK emerald `--color-brand`, PM olive lime `--color-lime`, PU amber `--color-amber`. Never use purple, violet, indigo, or blue as the primary. Only the info dot may be slate.

Typography: `@fontsource-variable/bricolage-grotesque` display, `@fontsource-variable/instrument-sans` body, `@fontsource-variable/martian-mono` metrics and numbers. Fluid root `clamp(15px, 0.35vw + 14px, 17px)`.

Surfaces: warm paper background with a 28px square grid at 4% ink. Cards are 18px radius, one hairline border, one soft shadow. “Glossy” is used sparingly: a 145° white highlight at 60% opacity and an inner 1px white border on hero stat cards and the trial card only. Do not glassmorph everything.

## Content extraction pipeline

Create `scripts/extract-modul.mjs` using `node-html-parser` and `sanitize-html` as dev dependencies.

1. Parse `Daftar PIN Tentor - Les SIAP UTBK (1).html` into `{ chapterCode → pin }` from the 33 rows. Also read mode PIN `TENTOR27` only for documentation; it is not stored.
2. Parse `Modul UTBK 2027- Les SIAP UTBK (1).html`:
   - Sections are `<section class="bab" data-bab="PK01">…`.
   - For duplicate chapter codes, choose the section with the most `.soal` blocks; ignore the short quick-jump section whose `data-enc` is the literal `...pembahasan terenkripsi...`.
   - Each `.paket` has `data-paket`; each `.soal` has `data-lv`, `data-tipe`, `data-kh`, optional `data-k`, optional `data-satuan`.
   - `pn` = `data-paket`; `sn` = 1-based index inside the package.
3. Recover keys with the exact module algorithm:
   - `canon(x)`: trim, uppercase, remove whitespace; remove thousands dots from `1.234`; comma to dot; numeric strings through `parseFloat`.
   - `fnv(s)`: FNV-1a 32-bit (`2166136261`, `16777619`, `Math.imul`).
   - Matching: `String(fnv(`${bab}|${pn}|${sn}|${canon(v)}`)) === data-kh`.
   - Multiple choice: test each option label; store `answerIndex` and `answerText`.
   - Short answer: decrypt the explanation, parse `<div class="kes">` and its bold/number fragments, test candidates (tag stripped fragments, numbers with separators, final words) until the hash matches; store `answerText` and `answerUnit` from `data-satuan`. If none matches, write the question to `content/unresolved.json`, fail the extractor, and fix from the explanation before committing.
4. Decrypt explanations with Node `crypto.webcrypto`:
   - `PBKDF2(pin.trim().toUpperCase(), "SIAP-UTBK|"+bab, 60000, SHA-256) → 32 bytes`.
   - AES-GCM 256; `data-enc` is base64; first 12 bytes IV; rest ciphertext+tag.
   - Store sanitized explanation HTML. If decryption fails because the PIN is missing or the blob is a placeholder, store `null` and list it for review.
5. Sanitize `prompt`, `stimulus`, and `explanation` with one shared policy: allow `p, br, strong, b, em, i, sup, sub, table, thead, tbody, tr, th, td, ul, ol, li, span, div, h4`; attributes only `class`, `colspan`, `rowspan`; strip scripts, styles, links, images, and event handlers.
6. Write `content/chapters.json`, `content/questions.json`, `content/plan.json` (24 `SESI` entries), and decode the two JPEG data URIs to `content/media/tutors/fikri.jpg` and `fadhil.jpg`; optimize copies to `apps/web/public/media/tutors/fikri.webp` and `fadhil.webp` with `sharp`.
7. Print a summary: chapters, questions, multiple choice, short answer, explanations decrypted, unresolved keys. Exit non-zero if any unresolved key remains.

Create `scripts/check-copy.mjs`: scan `apps/web/src/content/**`, `packages/shared/src/copy.ts`, and the seeded landing copy for `/[A-Za-z]\s*[-–—]\s*[A-Za-z]/`; print file and line; exit 1 on any hit. CSS class names and code identifiers are excluded by only scanning content modules.

## Database schema

`apps/api/src/db/schema.ts`, Postgres 17, Drizzle. All ids `uuid defaultRandom()`. Timestamps `timestamptz`.

Enums:

```text
user_role: admin | student
user_status: pending | active | rejected | suspended
class_mode: online | offline
question_type: multiple_choice | short_answer
difficulty: easy | medium | hard
attempt_status: in_progress | submitted | expired
enrollment_status: active | expired | paused
```

Tables:

| Table | Key columns |
|---|---|
| `users` | `email` unique lower, `username` unique lower nullable, `password_hash`, `name`, `role`, `status`, `show_in_leaderboard` default true, `avatar_url`, `school`, `grade`, `target_campus`, `target_major`, `phone`, `xp` default 0, `approved_at`, `approved_by`, `last_login_at`, timestamps |
| `auth_sessions` | `token_hash` unique, `user_id` FK cascade, `expires_at`, `last_used_at`, `ip inet`, `user_agent`, `created_at` |
| `packages` | `slug` unique, `name`, `mode`, `sessions_per_month`, `minutes_per_session`, `price_idr`, `description`, `features jsonb`, `is_active`, `sort_order` |
| `enrollments` | `user_id` FK, `package_id` FK, `status`, `started_at`, `expires_at`, `sessions_used` default 0 |
| `chapters` | `id text PK` (PK01), `subtest text`, `number int`, `title`, `priority`, `keywords`, `question_count`, `sort_order` |
| `questions` | `id uuid`, `seed_ref text unique nullable` (`PK01:1:3`), `chapter_id` FK, `type`, `prompt_html`, `stimulus_html`, `options jsonb`, `answer_index int nullable`, `answer_text text nullable`, `answer_unit text nullable`, `explanation_html`, `difficulty`, `source_ref`, `is_active`, `created_by`, timestamps |
| `class_sessions` | `title`, `mode`, `starts_at`, `duration_minutes`, `location`, `meeting_url`, `package_id`, `capacity`, `is_published`, timestamps |
| `attempts` | `user_id`, `chapter_id nullable`, `mode text` (`drill` / `tryout`), `status`, `total_questions`, `correct_count`, `score int`, `xp_awarded int`, `started_at`, `expires_at`, `submitted_at`, `duration_seconds` |
| `attempt_items` | `attempt_id` FK cascade, `question_id`, `position`, `selected_index nullable`, `selected_text nullable`, `is_correct nullable`, `answered_at`; unique (`attempt_id`,`question_id`), unique (`attempt_id`,`position`) |
| `testimonials` | `name`, `campus`, `program`, `quote`, `image_url`, `year`, `is_published`, `sort_order` |
| `announcements` | `title`, `body`, `audience`, `is_published`, `published_at`, `created_by` |
| `audit_log` | `actor_id`, `action`, `target_type`, `target_id`, `metadata jsonb`, `ip`, `created_at` |

Indexes: `users(status)`, `users(email)`, `auth_sessions(user_id, expires_at)`, `attempts(user_id, started_at desc)`, `attempts(status)`, `attempt_items(attempt_id)`, `questions(chapter_id, is_active)`, `questions(seed_ref)`, `class_sessions(starts_at)`, `testimonials(is_published, sort_order)`.

Database checks:
- `multiple_choice`: `jsonb_array_length(options) >= 2` and `answer_index >= 0` and `answer_index < jsonb_array_length(options)`.
- `short_answer`: `answer_text` not null.
- `users.role = admin` must have `status = active`.

Migration: write `apps/api/drizzle/0000_init.sql` and use `drizzle-kit generate`; `db:migrate` applies SQL in order to `DIRECT_URL ?? DATABASE_URL_UNPOOLED ?? DATABASE_URL`.

## Backend API

Fastify 5 app in `apps/api/src/app.ts`. Register `@fastify/cookie`, `@fastify/cors`, `@fastify/helmet`, `@fastify/rate-limit`, `@fastify/sensible` optional. No static uploads. Body limit 256 KB. `trustProxy: true`.

Modules:

```text
src/modules/auth/routes.ts
src/modules/public/routes.ts
src/modules/student/routes.ts
src/modules/student/drills.ts
src/modules/admin/users.ts
src/modules/admin/progress.ts
src/modules/admin/questions.ts
src/modules/admin/content.ts
src/modules/admin/overview.ts
```

Endpoints:

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | public | DB check, version, serverless flag |
| GET | `/api/public/landing` | public | Published packages, testimonials, upcoming classes, stats; cache 60s |
| GET | `/api/public/trial?subtest=PK` | public | 10 random questions without answers + signed trial token |
| POST | `/api/public/trial/submit` | public | Verify token, score, return per-question correct answer, explanation, and user's answer |
| POST | `/api/auth/register` | public | Create pending student; validate; rate limit |
| POST | `/api/auth/login` | public | Email or username + password; pending account returns `ACCOUNT_PENDING` but creates a session so `/menunggu` can poll |
| POST | `/api/auth/logout` | user | Delete session, clear cookie |
| GET | `/api/auth/me` | user | Session user, status, role, enrollment, unread announcements |
| POST | `/api/auth/password` | user | Change own password; invalidate other sessions |
| GET | `/api/student/overview` | active student/admin | XP, streak, accuracy per subtest, next class, package, recent attempts, rank |
| GET | `/api/student/leaderboard?range=week\|all` | active student/admin | Top 20 plus own rank; first name + last initial |
| GET | `/api/student/attempts?page=` | active | Attempt history |
| GET | `/api/student/classes` | active | Upcoming published classes |
| GET | `/api/student/package` | active | Enrollment, sessions used, validity |
| POST | `/api/student/drills` | active | Create drill: chapter or subtest, 12 questions, proportional timer |
| GET | `/api/student/drills/:id` | owner | Attempt + questions; answers stripped until submitted |
| POST | `/api/student/drills/:id/submit` | owner | Score and persist; returns review |
| GET | `/api/student/drills/:id/review` | owner | Submitted attempt with correct answer and explanation per item |
| PATCH | `/api/student/profile` | active | Name, school, grade, target, phone, leaderboard opt in |
| GET | `/api/admin/overview` | admin | Counts, 14-day attempt chart, pending approvals |
| GET | `/api/admin/users?status=&q=&page=` | admin | User list |
| PATCH | `/api/admin/users/:id` | admin | Approve, reject, suspend, activate, change role |
| POST | `/api/admin/users/:id/password` | admin | Set new password; force re-login; audit |
| GET | `/api/admin/progress?q=&page=` | admin | Per-student aggregates |
| GET | `/api/admin/progress/:userId` | admin | Detail: subtest accuracy, streak, recent attempts, classes |
| GET/POST/PATCH/DELETE | `/api/admin/questions` | admin | List with filters; create, update, soft delete; set `answerIndex` or `answerText` |
| GET | `/api/admin/chapters` | admin | Chapter options |
| GET/POST/PATCH/DELETE | `/api/admin/packages` | admin | Package CRUD |
| GET/POST/PATCH/DELETE | `/api/admin/classes` | admin | Class CRUD |
| GET/POST/PATCH/DELETE | `/api/admin/testimonials` | admin | Testimonial CRUD |
| GET/POST/PATCH/DELETE | `/api/admin/announcements` | admin | Announcement CRUD |
| GET | `/api/admin/audit` | admin | Last 100 audit events |

### Auth and authorization

- Argon2id (`@node-rs/argon2`), memory 19456, time 2, parallelism 1. Password min 10, max 200, at least one letter and one digit.
- Session token 32 random bytes base64url; store only SHA256; 7 days sliding, 30 days absolute, extend when under 1 day; max 5 sessions per user; delete expired on login.
- Cookie: `lessiap_session` in dev, `__Host-lessiap_session` in production; `HttpOnly`, `Secure` in production, `SameSite=Lax`, `Path=/`.
- Login identifier: lowercased email or username.
- Pending users may hold a session but every student/admin route calls `requireActive` and returns `403 ACCOUNT_PENDING`. `/api/auth/me` is the only endpoint that returns pending state.
- `requireAdmin` on every admin route. Student resources are always scoped by `request.user.id`; never trust an id from the body.
- Admin cannot demote or suspend the last active admin; cannot change own role; cannot delete own account.
- Registration returns `409 EMAIL_TAKEN` for an existing email. This is a deliberate closed-cohort tradeoff; document it.
- Login rate limit 10 per 15 minutes per IP; register 5 per hour; trial 20 per hour; drill create 30 per hour; submit 60 per hour; global 300 per minute.
- Origin guard: for `POST/PATCH/PUT/DELETE`, require `Origin` to equal one of `CORS_ORIGIN` entries; reject `403 ORIGIN_REJECTED`. Allow no-origin only for `GET/HEAD/OPTIONS`.
- CORS: explicit allowlist, credentials true, no `*`.
- Helmet: HSTS, no sniff, frame deny, referrer policy. API returns JSON only, so CSP is disabled here; CSP is set by the web app.
- Logging: pino, redact `req.headers.cookie`, `req.headers.authorization`, `password`, `passwordHash`; request id in every error response.
- Error handler: map `AppError` to `{ error: { code, message, fields? }, requestId }`; unknown errors log stack server-side and return generic `500 INTERNAL`; no stack traces in production.
- Validation: Zod `safeParse` at every route boundary; reject unknown keys; sanitize all HTML.
- DB: `postgres` pool max 3, `prepare: false` for Neon; parameterized Drizzle queries only; no string SQL from user input.
- Health endpoint checks `SELECT 1` and returns 503 if the DB is down.
- Graceful shutdown in `server.ts`.

### Drill scoring and review

- `POST /api/student/drills` picks 12 active questions from the chapter or subtest, randomized with `ORDER BY random()` and `LIMIT 12`; if fewer than 12 exist, use all and reduce the total.
- Timer: `ceil(12 * officialSecondsPerQuestion)`, where PK 60s, PM 127.5s, PU 60s. Store `expiresAt` server-side. If expired on submit, mark unanswered as wrong and `status = expired`. `GET /api/student/drills/:id` also expires a stale `in_progress` attempt and returns the review DTO instead of leaving it open.
- Submit accepts `{ answers: [{ itemId, selectedIndex?, selectedText? }] }`. Verify attempt owner, `in_progress`, and not expired (allow a 30 second grace). Score in a transaction.
- Multiple choice: `selectedIndex === answerIndex`. Short answer: `canonicalAnswer(selectedText) === canonicalAnswer(answerText)`; the input shows `answerUnit` beside it, and review shows `answerText` plus `answerUnit`.
- XP: `correct * 10 + 20` completion bonus; update `users.xp` in the same transaction.
- Review DTO contains: prompt, options, user's answer, correct answer, `isCorrect`, explanation HTML. Every question, correct or wrong, gets a “Kenapa” block with the explanation. If explanation is null, show “Pembahasan lengkap ada di sesi kelas” and the key.
- Never send `answerIndex`, `answerText`, or `explanation` before submit.
- Leaderboard: `range=week` sums `xp_awarded` from submitted attempts in the last 7 days; `range=all` uses `users.xp`. Sort XP desc, accuracy desc, streak desc. Display `first name + last initial` when `show_in_leaderboard` is true.

### Trial token

`apps/api/src/lib/trial-token.ts`:
- Payload `{ subtest, ids: string[], exp: number }`.
- Token `base64url(JSON) + "." + base64url(HMAC-SHA256(JSON, COOKIE_SECRET))`.
- 20 minute expiry. Submit verifies signature and expiry, fetches the exact questions, scores, and returns review. No DB writes. Rate limit 20 per hour per IP.

## Frontend

Next.js 16 App Router, React 19, Tailwind v4, TypeScript strict. Client data through relative `/api` (rewritten to the API), server rendering through `API_INTERNAL_URL`.

`apps/web/next.config.ts`:
- `output: "standalone"`, `transpilePackages: ["@lessiap/shared"]`.
- Rewrites: `/api/:path*` → `${API_INTERNAL_URL}/api/:path*`.
- Images: AVIF/WebP, remote patterns only for `images.unsplash.com` if dummy images are hotlinked; prefer local files.
- Security headers: CSP with nonce from `middleware.ts`, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'`.

### Routes

```text
/                         landing
/coba                     free 10-question trial
/masuk                    login
/daftar                   register
/menunggu                 pending verification status
/dashboard                student overview (admin sees admin summary too)
/dashboard/latihan        choose chapter and start drill
/dashboard/latihan/[id]   drill runner
/dashboard/latihan/[id]/hasil  review with reasons
/dashboard/riwayat        attempt history
/dashboard/peringkat      leaderboard
/dashboard/jadwal         classes
/dashboard/paket          package and sessions
/dashboard/profil         profile and password
/dashboard/admin          admin overview
/dashboard/admin/pengguna account approvals
/dashboard/admin/progres  student progress list
/dashboard/admin/progres/[userId] student detail
/dashboard/admin/soal     question bank
/dashboard/admin/soal/baru question editor
/dashboard/admin/soal/[id] question editor
/dashboard/admin/paket    packages
/dashboard/admin/jadwal   classes
/dashboard/admin/testimoni testimonials
/dashboard/admin/pengumuman announcements
```

`app/(dashboard)/layout.tsx` is a server component: read the session with `cookies()` and `apiGetWithSession("/auth/me")`; no session → `/masuk`; `pending` or `rejected` → `/menunggu`; `active` → shell. The shell renders role based navigation. This is the primary gate; the API is the real enforcement.

### Landing sections

Build in `apps/web/src/features/landing/`:

1. `Intro3D` overlay, dynamic client component, shown once per session.
2. `SiteHeader`: floating pill nav, logo, section links, “Masuk”, “Coba gratis”; hides on scroll down, shows on scroll up; mobile drawer.
3. `Hero`: asymmetric two column. Left: eyebrow “Bimbingan belajar mandiri · UTBK 2027”, H1 “Belajar yang nyantol, bukan cuma numpuk.”, subcopy with 629 soal, 33 bab, 24 sesi, 3 subtes, CTAs “Coba 10 soal gratis” and “Lihat paket”. Right: composition of three glossy cards (PK/PM/PU) with small live stat, a hanging mini photo? No, hanging photos get their own section. Add Keca mascot peeking from a card corner.
4. `TrustMarquee`: 629 soal berkunci, 33 bab, 24 sesi terstruktur, 3 subtes, offline Jogja, online nasional. CSS marquee, duplicated track, pause on hover.
5. `HowItWorks`: 4 steps with a scroll-drawn line: Coba gratis → Daftar → Verifikasi admin → Latihan dan pantau progres.
6. `ProblemSolver`: 6 interactive chips (“Materi numpuk tapi nggak nyantol”, “Skor try out stagnan”, “Bingung mulai dari mana”, “Belajar sendirian gampang burnout”, “Salah jawab tapi nggak tahu kenapa”, “Jadwal kelas bentrok”). Clicking a chip swaps a solution card with Keca pointing; keyboard accessible.
7. `ProgramSwitcher`: online/offline toggle with layout animation. Four cards:
   - Online Privat: 8 sesi/bulan, 90 menit/sesi, Rp650.000/bulan.
   - Online Grup: 4 sesi/bulan, 120 menit/sesi, Rp350.000/bulan.
   - Offline Privat: 8 sesi/bulan, 120 menit/sesi, Rp850.000/bulan, Jogja.
   - Offline Grup: 4 sesi/bulan, 150 menit/sesi, Rp450.000/bulan, Jogja.
   - These are seed values and editable in admin. No checkout; primary CTA “Daftar”, secondary CTA “Tanya admin” opens WhatsApp with the package name prefilled.
8. `SubtestTable`: the table above, with chapters and official timings; row hover highlights; on mobile turns into stacked cards.
9. `TrialTeaser`: a live sample question card with “Coba 1 soal” and a big “10 soal gratis” CTA to `/coba`; show a flashcard deck animation and Keca.
10. `DrillShowcase`: mock drill UI with timer, options, and review reason panel; purely illustrative, using a real seeded question.
11. `TutorsHanging`: horizontal rod, two hanging Polaroid frames with the extracted Fikri and Fadhil photos. CSS swing (`rotateZ` ±2.5deg, 7s/8.5s) with different delays, `transform-origin: top center`; hover pauses, lifts, shows a quote overlay. On mobile, two smaller frames side by side; captions below. Reduced motion disables swing.
12. `TestimonialWall`: 6 cards with dummy portraits, name, campus, program, quote, “Lolos PTN” badge; staggered grid on desktop, horizontal snap scroll on mobile; image parallax on hover. Label “Foto dummy” in a tiny note? Put the note in README only, not on the landing.
13. `Faq`: 7 items, accessible accordion, one open at a time.
14. `FinalCta`: forest section with large type, Keca, Pena, Buku, CTA register and trial.
15. `SiteFooter`: logo, links, contact, “Dibuat untuk Les SIAP UTBK”, no fake social proof. Show WhatsApp `+62 881 0107 88911` with the SVG logo and `wa.me/62881010788911`.
16. `WhatsAppFloat`: fixed bottom right on landing and auth pages, 52px green button with the official WhatsApp glyph and accessible label “Tanya admin di WhatsApp”; hidden while the 3D intro is open, offset above the mobile bottom nav on dashboard pages. It opens `wa.me/62881010788911?text=...`.

All landing data (packages, testimonials, upcoming classes, stats) fetched from `/api/public/landing` with `next: { revalidate: 60 }`; fallback to `apps/web/src/content/fallback.ts` when the API is down so the landing never breaks. The fallback is typed and mirrors the seed values.

### 3D intro

`apps/web/src/components/three/intro-3d.tsx`, loaded with `dynamic(() => import(...), { ssr: false })`.

- Only on first visit per session (`sessionStorage["lessiap.intro.v1"]`), skipped under reduced motion, and skippable with a visible “Lewati intro” button. Auto-finish after 3.2s.
- Three.js scene, no external models:
  - Forest gradient background via CSS behind a transparent canvas; fog `#0B3D2E`.
  - Three rounded slabs (PK, PM, PU) assembled in a staircase; colors emerald, lime, cream; canvas textures for the labels.
  - A lime torus ring and 220 particles (120 on mobile); a low-poly Keca sprout on top.
  - Camera perspective 35°, dolly from z 11 to 7; pointer parallax; slow orbit.
  - Timeline: slabs fly in from offscreen, ring expands, particles converge, wordmark “LES SIAP” fades in as HTML overlay, then clip-path wipe up.
- Renderer: DPR `min(devicePixelRatio, 2)`, ACES filmic tone mapping, SRGB, antialias on desktop only. Dispose geometries, materials, textures, renderer on unmount. Handle `webglcontextlost` by showing `public/media/brand/intro-poster.webp`.
- Overlay is `aria-label="Intro Les SIAP"` with a skip button; after finish remove from DOM and unlock scroll. Lenis is stopped while the intro is visible.
- Reduced motion: no canvas; static poster and 400ms fade.

### Trial and flashcard experience

- `/coba` is outside the dashboard and requires no account.
- `TrialLobby`: heading “Coba 10 soal dulu. Tanpa akun.”; three flip cards PK/PM/PU showing name, official timing, and a sample concept; a flashcard stack cycles formulas every 3 seconds; Keca holds a pencil. Select a subtest and press “Mulai kuis”.
- `TrialRunner`: 10 questions, progress bar, timer based on official seconds per question, option selection, “Lewati”, “Selesai”. Auto-submit on timeout. Answers are kept in component state.
- `TrialResult`: score, time, per question: your answer, correct answer, “Kenapa” explanation. Every answer, right or wrong, gets a reason. CTA “Simpan progres dengan akun” to `/daftar`.
- If the API is unavailable, show a friendly error card with Keca and a retry button; never a blank screen.
- No guest data stored server-side. Optionally keep the last result in `sessionStorage` for refresh.

### Dashboard

 Shell: left sidebar on desktop, top bar, bottom nav on mobile. Paper background, white cards, green accents, mono numbers. Motion: staggered card entrance, number count-up, progress bar animate. Every role sees a “Butuh bantuan?” link that opens the WhatsApp chat with Fikri; the admin shell also shows the number in the help card.

Student overview:
- Hero greeting with name, package, next class.
- Stat cards: XP, streak, akurasi, peringkat.
- Streak heatmap 12 weeks.
- Accuracy per subtest with animated bars.
- “Lanjut latihan” card with recommended chapter.
- Leaderboard card with top 5 and own rank.
- Recent attempts table.
- Announcements.

Drill:
- Choose subtest or chapter, show question count, timer, difficulty mix, “Mulai”.
- Runner: sticky timer, question navigator, one question per screen or all on desktop; keyboard 1–5; autosave local state; submit confirmation.
- Review: for every item, show `Jawabanmu`, `Kunci`, `Kenapa` with sanitized explanation and KaTeX. Correct answers get a lime tick, wrong get an amber note, not red shame. Explain why the wrong choice is wrong if the explanation covers it.

Leaderboard:
- Tabs “Minggu ini” and “Semua waktu”; podium top 3 with avatars/initials; table of ranks 4–20; own row pinned; privacy toggle in profile. Names: first name + last initial.

Admin:
- Overview: pending approvals, active students, attempts today, average accuracy, 14-day SVG bar chart, recent registrations.
- Users: search, status filter, approve/reject/suspend/activate, role change, reset password dialog with generated password shown once, audit note.
- Progress: table with student, package, status, last active, streak, attempts, accuracy PK/PM/PU, XP; search and pagination; row opens detail with charts, recent attempts, class attendance, and a “Kirim pengumuman” action.
- Questions: filter by subtest/chapter/difficulty/status; table with prompt preview, type, key, updated at; create/edit form with chapter select, type, prompt textarea, dynamic options A–E, radio for correct answer, short answer field, explanation textarea, difficulty, active toggle; live preview with KaTeX and sanitized HTML; validation messages; delete is soft.
- Packages/classes/testimonials/announcements: CRUD tables and dialogs with the same patterns.

### Forms and errors

- `FormField` shows label, hint, error, `aria-invalid`, `aria-describedby`.
- Submit buttons have pending state and disable; toast on success; inline form error on failure.
- `error.tsx` per route group with Keca and “Coba lagi”; `not-found.tsx` with Buku; `loading.tsx` skeletons.
- Network wrapper `lib/api/client.ts`: JSON parse, typed error, timeout 15s, throws `ApiError` with code/message/fields; a toast layer at the root.
- Server wrapper `lib/api/server.ts`: forward the cookie header to `API_INTERNAL_URL`, return `null` on 401, throw on 5xx.
- No dead ends: empty states for no attempts, no leaderboard data, no upcoming classes, API down.

## Motion and responsive rules

- `Lenis` smooth scroll + `GSAP ScrollTrigger` only on the landing. Initialize in `SmoothScrollProvider`, cleanup on unmount. Disable under reduced motion and on touch? Keep touch native.
- `motion/react` for layout animations, accordions, toggles, page transitions, staggered cards.
- Reveal component: `opacity 0 → 1`, `y 24 → 0`, 500ms, `cubic-bezier(.2,.8,.2,1)`, once, 60ms stagger.
- Marquee CSS only. Hanging frames CSS keyframes. 3D intro Three.js. No animation library for things CSS can do.
- Respect `prefers-reduced-motion: reduce`: disable Lenis, GSAP pin, marquee, hanging swing, count-up; keep opacity fades under 150ms.
- Responsive: 390, 640, 768, 1024, 1280, 1536. No horizontal overflow at any width; test `scrollWidth <= innerWidth`. Touch targets ≥44px. Tables become cards or horizontally scroll with sticky first column. 3D intro reduces particles/DPR on mobile. Hanging photos stay side by side at ≥360px; below, stack with shorter strings. Dashboard sidebar becomes a drawer and bottom nav; admin tables scroll horizontally.

## Seed data and accounts

`apps/api/src/scripts/seed.ts` is idempotent and reads `content/*.json`.

- Chapters and 629 questions with keys and explanations. Upsert by `seed_ref`.
- Packages: the four programs above.
- Classes: 6 upcoming sessions over the next 3 weeks, online and offline, times in Asia/Jakarta.
- Testimonials: 6 entries with dummy portraits and real-sounding but clearly demo quotes.
- Announcements: 2 (“Selamat datang”, “Jadwal pekan ini”).
- Users:
  - Admin: `admin@lessiap.id`, username `siap.root`, name “Admin Les SIAP”.
  - Fikri: `fikri@lessiap.id`, username `fikri.siap`, name “Fikri”, student active, Online Privat.
  - Fadhil: `fadhil@lessiap.id`, username `fadhil.siap`, name “Fadhil”, student active, Offline Privat.
- Passwords come from `SEED_ADMIN_PASSWORD`, `SEED_FIKRI_PASSWORD`, `SEED_FADHIL_PASSWORD`; the seed fails if they are absent in production. Development values live in `apps/api/.env` (gitignored). Exact values are provided in the final handoff, not committed to README.
- Seed two deterministic completed attempts per student (one PK, one PU for Fikri; one PM, one PU for Fadhil) with dates in the last 10 days to populate progress and leaderboard. If attempts already exist, skip.
- Print the seeded emails, usernames, and “password dari env” at the end; never print plaintext passwords.

Testimonial images: create `scripts/fetch-testimonials.mjs` that downloads six fixed dummy portraits from `https://randomuser.me/api/portraits/{women|men}/{n}.jpg`, converts them to WebP with `sharp`, and writes `apps/web/public/media/testimonials/t1.webp` through `t6.webp`. Fixed set: women/44, men/32, women/68, men/75, women/12, men/41. If the download fails, generate six editorial portraits with `skill://griphub-image` and save the same paths; if that fails, write DiceBear `notionists` SVG avatars with seeds `siap1` through `siap6`. Record the source in `docs/credits.md` and label them dummy in README.

## Environment variables

Create examples and actual local files (gitignored):

`apps/api/.env.example`:

```dotenv
NODE_ENV=development
PORT=3001
DATABASE_URL=postgres://lessiap:lessiap@localhost:5434/lessiap
DIRECT_URL=
DATABASE_URL_UNPOOLED=
DATABASE_SCHEMA=public
COOKIE_SECRET=change-me-min-32-random-chars
CORS_ORIGIN=http://localhost:3000
SESSION_TTL_DAYS=7
SESSION_ABSOLUTE_TTL_DAYS=30
RATE_LIMIT_LOGIN=10/15m
RATE_LIMIT_REGISTER=5/h
RATE_LIMIT_TRIAL=20/h
LOG_LEVEL=info
SEED_ADMIN_EMAIL=admin@lessiap.id
SEED_ADMIN_USERNAME=siap.root
SEED_ADMIN_PASSWORD=
SEED_FIKRI_EMAIL=fikri@lessiap.id
SEED_FIKRI_USERNAME=fikri.siap
SEED_FIKRI_PASSWORD=
SEED_FADHIL_EMAIL=fadhil@lessiap.id
SEED_FADHIL_USERNAME=fadhil.siap
SEED_FADHIL_PASSWORD=
```

`apps/web/src/content/contact.ts` holds `WHATSAPP_ADMIN_NAME = "Fikri"`, `WHATSAPP_NUMBER_DISPLAY = "+62 881 0107 88911"`, `WHATSAPP_NUMBER_E164 = "62881010788911"`, and `WHATSAPP_TEMPLATE`. All CTAs import from this one file; do not duplicate the number.

`apps/web/.env.example`:

```dotenv
API_INTERNAL_URL=http://localhost:3001
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_API_BASE=/api
```

`.env.compose.example`:

```dotenv
POSTGRES_USER=lessiap
POSTGRES_PASSWORD=lessiap
POSTGRES_DB=lessiap
POSTGRES_PORT=5434
API_PORT=3001
COOKIE_SECRET=change-me-min-32-random-chars
CORS_ORIGIN=http://localhost:3000
```

`.env.deploy.example` (never commit `.env.deploy`):

```dotenv
VERCEL_TOKEN=
VERCEL_ORG_ID=team_n2kJ7WjSHT4KayHKufHUYFWo
VERCEL_API_PROJECT_ID=
VERCEL_WEB_PROJECT_ID=
DATABASE_URL=
DIRECT_URL=
DATABASE_URL_UNPOOLED=
COOKIE_SECRET=
SEED_ADMIN_PASSWORD=
SEED_FIKRI_PASSWORD=
SEED_FADHIL_PASSWORD=
```

Production Vercel env: API gets `DATABASE_URL`, `DIRECT_URL`, `COOKIE_SECRET`, `CORS_ORIGIN`, `SEED_*` (initial seed only). Web gets `API_INTERNAL_URL` (server only) and `NEXT_PUBLIC_SITE_URL`. No secret is ever `NEXT_PUBLIC_`.

`docs/env.md` documents every variable, scope (web/api/compose/Vercel), required/optional, and how to generate `COOKIE_SECRET` (`openssl rand -base64 48`).

## Local run

Root scripts:

```json
{
  "dev": "pnpm --filter @lessiap/api --filter @lessiap/web --parallel dev",
  "build": "pnpm -r build",
  "typecheck": "pnpm -r typecheck",
  "lint": "pnpm -r lint",
  "test": "pnpm -r test",
  "test:e2e": "pnpm --filter @lessiap/web test:e2e",
  "db:up": "docker compose -f docker-compose.dev.yml up -d",
  "db:down": "docker compose -f docker-compose.dev.yml down",
  "db:migrate": "pnpm --filter @lessiap/api db:migrate",
  "db:seed": "pnpm --filter @lessiap/api db:seed",
  "extract": "node scripts/extract-modul.mjs",
  "check:copy": "node scripts/check-copy.mjs"
}
```

`README.md` quick start:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
# isi COOKIE_SECRET dan SEED_*_PASSWORD
pnpm install
pnpm db:up
pnpm extract
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open `http://localhost:3000`. API health `http://localhost:3001/api/health`. Docker full stack: `docker compose up --build` runs Postgres and API, then `pnpm --filter @lessiap/web dev`.

`docs/running.md` includes troubleshooting: port 5434 busy, missing env, migration reset, seed rerun, Docker on Windows, and how to change the seed passwords.

## Deployment

1. **Git**: initialize the repo in `D:/les in aja`, add `.gitignore` (`.env*` except examples, `.next`, `node_modules`, `dist`, `content/media/tutors/*.jpg`? keep generated webp, Playwright output, Vercel `.vercel`), commit, and push to the remote from `SEC1`. If `SEC1` is a token rather than a URL, use `gh auth login --with-token` then `gh repo create les-siap --public --source=. --remote=origin --push`. Never commit `.env`, `.env.deploy`, or plaintext seed passwords.
2. **Database**: provision a new Neon store through the Vercel integration API, no dashboard steps.
   - Create the API project first, note its `projectId`.
   - `POST https://api.vercel.com/v1/storage/stores/integration/direct?teamId=team_n2kJ7WjSHT4KayHKufHUYFWo` with body `{ "name": "lessiap-db", "integrationConfigurationId": "icfg_ttg2Iy2jYviVBkn5wWpA9YWO", "integrationProductIdOrSlug": "iap_SYm1SIDap0OBqOvV", "source": "external", "metadata": { "region": "sin1", "auth": false, "realtime": false } }`.
   - Read `store.externalResourceId`; connect it with `POST https://api.vercel.com/v1/integrations/installations/icfg_ttg2Iy2jYviVBkn5wWpA9YWO/resources/<resourceId>/connections?teamId=team_n2kJ7WjSHT4KayHKufHUYFWo` body `{ "projectId": "<apiProjectId>", "envVarEnvironments": ["production", "preview"], "makeEnvVarsSensitive": false }`.
   - Run `vercel env pull apps/api/.env.production.local --environment=production --token "$VERCEL_TOKEN"`; use `DATABASE_URL` for runtime and `DATABASE_URL_UNPOOLED` (or `POSTGRES_URL_NON_POOLING`) for migrations. Set `DIRECT_URL` to that unpooled URL in the API env.
   - Verify with a `SELECT 1` before migrating. Fallback if the store API returns 401/403: use `npx vercel@latest integration add neon` (interactive) or ask the user for one Postgres URL; do not skip the database and pretend the deployment works.
3. **API Vercel project** `les-siap-api` in team `team_n2kJ7WjSHT4KayHKufHUYFWo`, root directory `apps/api`, install command `cd ../.. && pnpm install --frozen-lockfile --filter @lessiap/api...`, build command `pnpm build:vercel`, output `public`, function `api/index.js`, max duration 60. Set env, run migrations and seed locally against the production DB, deploy with `vercel --prod --token "$VERCEL_TOKEN"`. Verify `/api/health` returns `{ ok: true, db: true }`.
4. **Web Vercel project** `les-siap-web`, root directory `apps/web`, install `cd ../.. && pnpm install --frozen-lockfile --filter @lessiap/web...`, build `pnpm build`. Set `API_INTERNAL_URL` to the deployed API URL, `NEXT_PUBLIC_SITE_URL` to the web URL. Deploy. Then set the API `CORS_ORIGIN` to the web URL and redeploy the API.
5. **Smoke**: open the web URL, confirm the 3D intro, landing content, `/coba` 10 questions, register a test account, approve it as admin, log in, run a drill, see reasons, check leaderboard, check admin progress. Remove the test account or leave it suspended.
6. **Links**: write the actual web URL, API URL, health URL, and GitHub URL into README and the final handoff. If the project names are taken, use `les-siap-web-gauzamf22` and `les-siap-api-gauzamf22`; capture the real URLs, do not guess.

The Vercel token in `D:/gamagma new/.env.deploy` was verified working for account `gauzamf22`, team `team_n2kJ7WjSHT4KayHKufHUYFWo`. Use it if the user does not supply a newer one. If the token is rejected at deploy time, stop and report the exact CLI error; the functional build and local run still stand.

## Security

### Security controls to implement before the audit

- Auth/session, authorization, CSRF origin guard, CORS allowlist, rate limits, Argon2id, secure cookies, session rotation, generic errors.
- Zod validation, sanitized HTML, no raw SQL, parameterized Drizzle, no `dangerouslySetInnerHTML` outside the sanitized question renderer.
- CSP with nonce, HSTS, no sniff, frame deny, permissions policy.
- Secrets only in server env; `.env*` gitignored; no secrets in logs; redact cookies and authorization.
- No uploads, so no file type or path traversal surface.
- No server-side fetch of user-supplied URLs, so no SSRF.
- No open redirects; only internal paths.
- Audit log for approvals, role changes, password resets, content changes.
- Least privilege DB user; SSL required; pooled connection with `prepare: false`.

### Cloudflare security audit skill, full run

After functional verification and before the final production deploy:

```bash
git clone https://github.com/cloudflare/security-audit-skill.git ~/src/security-audit-skill
mkdir -p ~/.omp/agent/skills
rm -rf ~/.omp/agent/skills/security-audit
cp -rL ~/src/security-audit-skill/skills/security-audit ~/.omp/agent/skills/security-audit
node ~/.omp/agent/skills/security-audit/advise.cjs --repo "D:/les in aja"
```

Follow `SKILL.md` and `UNIT-REVIEW.md` for the full unit review:

1. Generate unit packets with `unit-review/plan-units.cjs`.
2. Run one read-only `security-reviewer` subagent per unit in parallel batches, feeding each packet prompt; use the skill's output contract.
3. Merge with `unit-review/merge-units.cjs`.
4. Run the second unit pass on the ranked third or all units, then the second check for every finding.
5. Run the cross-unit pass, entry point pass, lifecycle pass, and dependency check (`deps/scan-deps.cjs`, with network approval).
6. Write raw reports outside the repo (`D:/security-audits/les-siap/`), never commit exploitable findings.
7. Fix every confirmed high and medium finding, rerun the diff review on the fix commit, and document the fixed set in `SECURITY.md` without exploit details.
8. If a finding needs a product decision (for example, email enumeration on register), record the decision in `SECURITY.md` and keep the safer default where possible.

Also run `pnpm audit --prod`, `pnpm exec tsc --noEmit`, and a secret grep over the working tree before pushing.

## Verification

Run after the last edit, in this order:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm check:copy
```

Unit tests (Vitest, API):
- `canonicalAnswer` normalizes numbers, commas, spacing.
- FNV key recovery on a fixture question.
- Drill scoring: multiple choice, short answer, unanswered, expired attempt.
- Pending account cannot access student or admin routes; student cannot access admin routes.
- Question validation rejects an MC question with an out-of-range key and a short answer with an empty key.
- Trial token rejects tampering and expiry.
- Session token hash, expiry, and max sessions.

E2E (Playwright, Chromium + mobile viewport):
- Landing loads; 3D intro canvas appears; skip works; reload within session does not show it; reduced motion shows poster.
- Navigation and all landing sections render; no horizontal overflow at 390, 768, 1440.
- Rendered body text contains no letter-hyphen-letter pattern.
- `/coba` returns 10 questions, timer runs, submit shows your answer, correct answer, and a reason for every question.
- Register → pending page → admin approves → student logs in → dashboard.
- Start drill, answer all, submit, review shows correct/incorrect and explanation; XP and streak update.
- Admin sees the student in progress, opens detail, sees accuracy and recent attempts; adds a question with a key and the student can drill it.
- Leaderboard shows seeded students and own rank.
- Unauthenticated admin API returns 401; student admin API returns 403; mutation without Origin returns 403.
- Login rate limit returns 429 after the configured attempts (test with a throwaway IP or reset the limiter).
- Mobile screenshots: landing, trial, dashboard, admin table.

Deployed checks:
- `curl -fsS https://<api>/api/health` → `ok:true`, `db:true`.
- `curl -fsSI https://<web>` → 200 plus CSP, HSTS, nosniff, frame deny.
- Browser: intro, `/coba`, admin approve, drill, leaderboard, admin progress.
- Confirm cookies are `Secure`, `HttpOnly`, `SameSite=Lax`.
- Confirm no secrets in page source or client bundles (`grep -R "SEED_\|DATABASE_URL\|COOKIE_SECRET" apps/web/.next/static`).

Screenshots saved to `docs/screenshots/` for the handoff: landing desktop, landing mobile, trial, student dashboard, admin progress. Keep them under 1 MB each.

## Critical files and anchors

| File | Why |
|---|---|
| `apps/api/src/db/schema.ts` | Source of truth for all tables, enums, indexes, checks |
| `apps/api/src/modules/student/drills.ts` | Answer redaction, scoring, XP, review reasons |
| `apps/api/src/plugins/auth.ts` | `requireUser`, `requireActive`, `requireAdmin`, cookie options |
| `apps/web/src/components/three/intro-3d.tsx` | 3D scene, disposal, WebGL fallback, reduced motion |
| `apps/web/src/features/landing/tutors-hanging.tsx` | Hanging photo animation and mobile layout |
| `scripts/extract-modul.mjs` | 629 keys and decrypted explanations; fail on unresolved |
| `apps/web/src/lib/api/server.ts` | Cookie forwarding and dashboard gate |

## Assumptions and contingencies

- No payment gateway now. Packages show prices and hours; payment asks the student to contact admin Fikri on WhatsApp `+62 881 0107 88911`. If a payment provider is added later, it will attach to `enrollments`, not to the landing.
- Prices above are seed values, editable in admin. If the user changes them, no code change is needed.
- Testimonial photos are dummy and replaceable through admin. Tutor photos come from the module; if the user supplies newer photos, replace `public/media/tutors/*` and the seed URLs. The exact dummy set is fixed in the seed step above; do not hotlink remote images in production.
- Upstream `SEC2` is not reused as an API because its schema and auth do not match this project; the new API is deployed and the web app points to it. If `SEC2` is a Postgres URL, use it as the database connection.
- If the Vercel token is rejected, stop at the deploy step and report the exact error; local verification and the GitHub push still complete. Do not invent deployed links.
- If the Neon store API fails but an existing Neon store is connected to another project, pull its `DATABASE_URL` and create a separate schema `lessiap` with `DATABASE_SCHEMA=lessiap`; migrations and the client both set the schema. Do not mix tables in `public`.
- If the 3D intro fails on a device, show the poster and continue; the landing must never block on WebGL.
- If image generation fails, use the local SVG mascot and the DiceBear/Unsplash fallback chain above for dummy testimonial portraits; never ship broken image URLs.
- If a short-answer key cannot be recovered, the extractor fails and lists the question; resolve it from the decrypted explanation before committing. Do not ship a question with no key.
