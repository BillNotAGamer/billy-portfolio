import { existsSync } from "node:fs";
import { defineConfig } from "vitest/config";
import { BaseSequencer, type TestSpecification } from "vitest/node";

/** Files share one disposable schema and build on each other (cms imports the content first), so
 * they always run in name order — never "previously failed first". */
class InNameOrder extends BaseSequencer {
  async sort(files: TestSpecification[]) {
    return [...files].sort((a, b) => a.moduleId.localeCompare(b.moduleId));
  }
}

// Integration tests use the owner's database and ImageKit account, but only through a disposable
// schema (billy_it_<random>) and a test folder (/billy-it/<schema>) that the run removes again.
for (const file of [".env.local", ".env"])
  if (existsSync(file)) process.loadEnvFile(file);

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/integration/**/*.test.ts"],
    globalSetup: ["tests/integration/global-setup.ts"],
    fileParallelism: false,
    sequence: { sequencer: InNameOrder },
    testTimeout: 60_000,
    hookTimeout: 120_000,
  },
});
