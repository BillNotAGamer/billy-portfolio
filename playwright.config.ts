import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: [
    "portfolio.spec.ts",
    "phase-1-4-showcase.spec.ts",
    "museum-runtime.spec.ts",
    "gallery.spec.ts",
    "studio.spec.ts",
    "studio-immersive.spec.ts",
  ],
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: 2,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:3220",
    channel: "chrome",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop-chrome",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm.cmd run start -- --hostname 127.0.0.1 --port 3220",
    url: "http://127.0.0.1:3220/en",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
