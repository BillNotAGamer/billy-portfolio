import { defineConfig } from "@playwright/test";
import prototype from "./playwright.prototype.config";
export default defineConfig({
  ...prototype,
  use: { ...prototype.use, baseURL: "http://127.0.0.1:3211" },
});
