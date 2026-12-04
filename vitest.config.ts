import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // The same "@/…" paths as tsconfig.json.
  resolve: { alias: { "@": path.resolve(import.meta.dirname) } },
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.ts"],
  },
});
