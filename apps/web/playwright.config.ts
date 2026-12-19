import { defineConfig, devices } from "@playwright/test";
import { randomInt } from "node:crypto";

const testIp = () => `10.77.${randomInt(1, 250)}.${randomInt(1, 250)}`;

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], channel: "chrome", extraHTTPHeaders: { "x-forwarded-for": testIp() } },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], channel: "chrome", extraHTTPHeaders: { "x-forwarded-for": testIp() } },
    },
  ],
  outputDir: "test-results",
});
