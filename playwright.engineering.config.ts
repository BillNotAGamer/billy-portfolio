import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "camera-engineering.spec.ts",
  workers: 1,
  retries: 0,
  outputDir: "test-results/engineering",
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    channel: "chrome",
    baseURL: "http://127.0.0.1:3221",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm.cmd run start -- --hostname 127.0.0.1 --port 3221",
    url: "http://127.0.0.1:3221/en/museum-engineering",
    env: { BILLY_MUSEUM_ENGINEERING: "1" },
    reuseExistingServer: false,
    timeout: 120000,
  },
});
