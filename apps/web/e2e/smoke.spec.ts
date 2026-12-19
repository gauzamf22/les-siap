import { expect, request as requestFactory, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { randomBytes } from "node:crypto";

const API = process.env.E2E_API_URL ?? "http://localhost:3001";

function readEnvPassword(key: string): string {
  const env = readFileSync(resolve(process.cwd(), "../api/.env"), "utf8");
  const line = env.split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  const raw = line?.slice(key.length + 1).trim();
  const value = raw?.replace(/^["']|["']$/g, "");
  if (!value) throw new Error(`${key} tidak ada di apps/api/.env`);
  return value;
}

const STUDENT = { identifier: "fikri.siap", password: readEnvPassword("SEED_FIKRI_PASSWORD") };
const ADMIN = { identifier: "siap.root", password: readEnvPassword("SEED_ADMIN_PASSWORD") };

async function login(page: Page, credentials: { identifier: string; password: string }, target: RegExp | string) {
  await page.goto("/masuk");
  await page.fill("#identifier", credentials.identifier);
  await page.fill("#password", credentials.password);
  await page.click('button[type="submit"]');
  await page.waitForURL(target, { timeout: 20_000 });
}

async function skipIntro(page: Page) {
  const skip = page.locator("#intro-skip");
  if (await skip.isVisible().catch(() => false)) await skip.click();
}

test.describe("landing, copy, and intro", () => {
  test("intro shows once per session, can be skipped, and landing renders", async ({ page }) => {
    await page.goto("/");
    const skip = page.locator("#intro-skip");
    await expect(skip).toBeVisible({ timeout: 10_000 });
    await expect(page.locator("canvas")).toBeVisible();
    await skip.click();
    await expect(skip).toBeHidden();
    await expect(page.getByRole("heading", { name: /Belajar yang/i })).toBeVisible();

    await page.reload();
    await expect(page.locator("#intro-skip")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /Belajar yang/i })).toBeVisible();
  });

  test("landing sections and anchors exist", async ({ page }) => {
    await page.goto("/");
    await skipIntro(page);
    await expect(page.getByRole("heading", { name: "Pilih ritme yang bisa kamu jaga." })).toBeVisible();
    await expect(page.getByText("Rp 650.000").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: /Pertanyaan yang sering muncul/i })).toBeVisible();
  });

  test("no horizontal overflow at 390, 768, and 1440 widths", async ({ page }) => {
    test.skip(test.info().project.name !== "chromium", "desktop-only layout sweep");
    await page.goto("/");
    await skipIntro(page);
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `overflow at ${width}px`).toBeLessThanOrEqual(1);
    }
  });

  test("visible landing copy has no word dash word pattern", async ({ page }) => {
    await page.goto("/");
    await skipIntro(page);
    const landing = await page.locator("body").innerText();
    expect(landing).not.toMatch(/[A-Za-z]\s*[-–—]\s*[A-Za-z]/);
  });
});

test.describe("trial flow", () => {
  test("ten questions, timer, submit, and a reason for every question", async ({ page }) => {
    await page.goto("/coba");
    await skipIntro(page);
    await page.getByRole("button", { name: "Mulai kuis" }).click();
    await expect(page.locator('[role="radiogroup"], #jawaban-singkat').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('[role="timer"]')).toBeVisible();

    for (let i = 0; i < 10; i += 1) {
      const radio = page.locator('[role="radio"]').first();
      if ((await radio.count()) > 0) {
        await radio.click();
      } else {
        await page.fill("#jawaban-singkat", "1");
      }
      if (i < 9) {
        const next = page.getByRole("button", { name: "Berikutnya" });
        if (await next.isVisible()) await next.click();
      }
    }
    await page.getByRole("button", { name: "Kumpulkan" }).last().click();
    await expect(page.getByText("Pembahasan setiap soal")).toBeVisible({ timeout: 20_000 });
    const articles = page.locator("article");
    await expect(articles).toHaveCount(10);
    await expect(page.locator("text=KENAPA")).toHaveCount(10);
    await expect(page.getByText("Jawabanmu").first()).toBeVisible();
    await expect(page.getByText("Kunci").first()).toBeVisible();
  });
});

test.describe("auth and role gates", () => {
  test("register, pending page, admin approval, login, dashboard", async ({ page, browser }) => {
    const tag = randomBytes(4).toString("hex");
    const email = `e2e-${tag}@lessiap.test`;
    const password = `E2e!${tag}Pass27`;

    await page.goto("/daftar");
    await skipIntro(page);
    await page.fill("#name", `Siswa E2E ${tag}`);
    await page.fill("#email", email);
    await page.fill("#username", `e2e.${tag}`);
    await page.fill("#password", password);
    await page.fill("#school", "SMA Uji");
    await page.fill("#targetCampus", "UGM");
    await page.getByRole("button", { name: "Daftar akun" }).click();
    await page.waitForURL("**/menunggu", { timeout: 20_000 });
    await expect(page.getByText(/sedang diperiksa/i).first()).toBeVisible();

    // Pending session cannot open dashboard or student API.
    await page.goto("/dashboard");
    await page.waitForURL("**/menunggu", { timeout: 15_000 });
    const blocked = await page.request.get(`${API}/api/student/overview`);
    expect(blocked.status()).toBe(403);

    // Admin approves through the API (same contract as the dashboard checkbox).
    const adminApi = await requestFactory.newContext({
      baseURL: API,
      extraHTTPHeaders: { origin: "http://localhost:3000", "content-type": "application/json" },
    });
    const adminLogin = await adminApi.post("/api/auth/login", { data: ADMIN });
    expect(adminLogin.ok()).toBeTruthy();
    const list = await adminApi.get(`/api/admin/users?q=${encodeURIComponent(email)}`);
    const listed = await list.json();
    const created = listed.items?.find((row: { email: string }) => row.email === email);
    expect(created?.id).toBeTruthy();
    const approve = await adminApi.patch(`/api/admin/users/${created.id}`, { data: { status: "active" } });
    expect(approve.ok()).toBeTruthy();
    await adminApi.dispose();

    // New student logs in and sees the dashboard.
    const studentContext = await browser.newContext();
    const studentPage = await studentContext.newPage();
    await login(studentPage, { identifier: email, password }, /\/dashboard$/);
    await expect(studentPage.getByRole("link", { name: "Latihan" }).first()).toBeVisible();

    // Student API cannot reach admin.
    const forbidden = await studentPage.request.get(`${API}/api/admin/overview`);
    expect(forbidden.status()).toBe(403);

    await studentContext.close();
  });

  test("unauthenticated admin API is 401 and mutations need a trusted origin", async ({ request }) => {
    const unauth = await request.get(`${API}/api/admin/overview`);
    expect(unauth.status()).toBe(401);

    const noOrigin = await request.post(`${API}/api/auth/login`, {
      data: { identifier: STUDENT.identifier, password: STUDENT.password },
    });
    expect(noOrigin.status()).toBe(403);

    const badOrigin = await request.post(`${API}/api/auth/login`, {
      headers: { origin: "http://evil.test" },
      data: { identifier: STUDENT.identifier, password: STUDENT.password },
    });
    expect(badOrigin.status()).toBe(403);
  });
});

test.describe("student drill and leaderboard", () => {
  test("start drill, answer 12, submit, review reasons, history", async ({ page }) => {
    test.skip(test.info().project.name !== "chromium", "covered once on desktop");
    await login(page, STUDENT, /\/dashboard$/);
    await page.goto("/dashboard/latihan?bab=PK01");
    await expect(page.getByRole("heading", { name: "Pilih satu fokus." })).toBeVisible();
    await page.getByRole("button", { name: "Mulai latihan" }).click();
    await page.waitForURL(/\/dashboard\/latihan\/[0-9a-f-]{36}$/, { timeout: 20_000 });

    for (let i = 0; i < 12; i += 1) {
      await expect(page.getByText(`Soal ${i + 1} dari 12`)).toBeVisible({ timeout: 15_000 });
      const radio = page.locator('[role="radio"]').first();
      if ((await radio.count()) > 0) await radio.click();
      else await page.fill("#jawaban", "1");
      if (i < 11) await page.getByRole("button", { name: "Berikutnya" }).click();
    }
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Kumpulkan" }).last().click();
    await page.waitForURL(/\/hasil$/, { timeout: 20_000 });
    await expect(page.getByText("Pembahasan setiap soal")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("text=KENAPA")).toHaveCount(12);
    await expect(page.getByText("Jawabanmu").first()).toBeVisible();
    await expect(page.getByText("Kunci").first()).toBeVisible();

    await page.goto("/dashboard/riwayat");
    await expect(page.getByRole("heading", { name: "Jejak latihanmu." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Pembahasan" }).first()).toBeVisible();
  });

  test("leaderboard shows seeded students and own rank", async ({ page }) => {
    await login(page, STUDENT, /\/dashboard$/);
    await page.goto("/dashboard/peringkat");
    await expect(page.getByRole("heading", { name: /Belajar bareng/i })).toBeVisible();
    await expect(page.getByRole("main").getByText(/Fikri|Fadhil/).first()).toBeVisible();
    await expect(page.getByText(/Peringkatmu/)).toBeVisible();
    await page.getByRole("tab", { name: "Semua waktu" }).click();
    await expect(page).toHaveURL(/range=all/);
  });
});

test.describe("admin", () => {
  test("admin sees progress and opens a student detail", async ({ page }) => {
    test.skip(test.info().project.name !== "chromium", "covered once on desktop");
    await login(page, ADMIN, /\/dashboard$/);
    await page.goto("/dashboard/admin/progres");
    const row = page.locator("tr", { hasText: "Fikri" }).first();
    await expect(row).toBeVisible({ timeout: 15_000 });
    await row.getByRole("link", { name: "Fikri" }).click();
    await expect(page.getByText("Akurasi per subtes")).toBeVisible({ timeout: 15_000 });
  });
});

test.describe("mobile screenshots", () => {
  test("capture landing, trial, dashboard on phone", async ({ page }) => {
    test.skip(test.info().project.name !== "mobile", "mobile project only");
    await page.goto("/");
    await skipIntro(page);
    await page.screenshot({ path: "../../docs/screenshots/landing-mobile.png" });

    await page.goto("/coba");
    await page.getByRole("button", { name: "Mulai kuis" }).click();
    await expect(page.locator('[role="radiogroup"], #jawaban-singkat').first()).toBeVisible({ timeout: 20_000 });
    await page.screenshot({ path: "../../docs/screenshots/trial-mobile.png" });

    await login(page, STUDENT, /\/dashboard$/);
    await page.screenshot({ path: "../../docs/screenshots/dashboard-mobile.png" });
  });
});
