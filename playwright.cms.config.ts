import { defineConfig, devices } from "@playwright/test";

/**
 * Database-backed verification (run through `npm run test:e2e:cms`, which prepares a disposable
 * schema, a test owner and an isolated production build, and sets E2E_BASE_URL). The accepted museum
 * suites run first against the imported content; the administration suite then changes content
 * and restores it.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: true,
  retries: 0,
  workers: 2,
  timeout: 120_000,
  // The disposable database is remote (about 100 ms per round trip); publishing commits many.
  expect: { timeout: 20_000 },
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3221",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "media-picker",
      testMatch: ["media-picker.spec.ts"],
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    {
      name: "museum",
      testMatch: [
        "portfolio.spec.ts",
        "phase-1-4-showcase.spec.ts",
        "museum-runtime.spec.ts",
        "gallery.spec.ts",
        "phase-06-captures.spec.ts",
        "studio.spec.ts",
      ],
      fullyParallel: true,
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    {
      name: "admin",
      testMatch: ["admin.spec.ts"],
      fullyParallel: false,
      dependencies: ["museum"],
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    // Phase 06 compatibility: other engines and phone emulations (read-only; browser emulation,
    // not real devices). They run after the administration suite has restored the content.
    ...(
      [
        ["compat-firefox", devices["Desktop Firefox"]],
        ["compat-webkit", devices["Desktop Safari"]],
        ["compat-android", devices["Pixel 7"]],
        ["compat-iphone", devices["iPhone 14"]],
      ] as const
    ).map(([name, device]) => ({
      name,
      testMatch: ["compat.spec.ts", "studio.spec.ts"],
      dependencies: ["admin"],
      // Playwright's own engine builds (Chromium for the Android emulation).
      use: { ...device },
    })),
  ],
});
