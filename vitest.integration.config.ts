import { defineConfig } from "vitest/config";
import { BaseSequencer, type TestSpecification } from "vitest/node";

/** Files share one disposable schema and build on each other (cms imports the content first), so
 * they always run in name order — never "previously failed first". */
class InNameOrder extends BaseSequencer {
  async sort(files: TestSpecification[]) {
    return [...files].sort((a, b) => a.moduleId.localeCompare(b.moduleId));
  }
}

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
