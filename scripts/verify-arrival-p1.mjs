import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import prettier from "prettier";
const root = process.cwd(),
  dir = "docs/phase-2a-s0-p1";
const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8" }).trimEnd();
const sha = (b) => createHash("sha256").update(b).digest("hex");
const initial = JSON.parse(
  await fs.readFile(`${dir}/INITIAL_HASHES.json`, "utf8"),
);
const allowed = new Set([
  "components/museum-prototype/folio-scene.ts",
  "components/museum-prototype/blender-study.ts",
]);
const changes = [];
for (const entry of initial) {
  let actual;
  try {
    actual = sha(await fs.readFile(entry.path));
  } catch {
    actual = "MISSING";
  }
  if (actual.toLowerCase() !== entry.hash.toLowerCase())
    changes.push({
      path: entry.path,
      expected: entry.hash,
      actual,
      authorized: allowed.has(entry.path),
    });
}
if (changes.some((c) => !c.authorized))
  throw new Error(JSON.stringify(changes));
const lines = git("status", "--porcelain=v1", "-uall")
  .split(/\r?\n/)
  .filter(Boolean);
const all = lines.map((l) => l.slice(3).replace(/^"|"$/g, ""));
const known = new Set(initial.map((i) => i.path));
const added = all.filter((p) => !known.has(p));
const protectedNow = await fs.readFile(
  `${dir}/FINAL_PROTECTED_STATUS.txt`,
  "utf8",
);
const protectedBefore = await fs.readFile(
  "docs/phase-2a-s0-c1/FINAL_PROTECTED_STATUS.txt",
  "utf8",
);
const sameProtected =
  protectedNow.replace(/\r/g, "").trim() ===
  protectedBefore.replace(/\r/g, "").trim();
if (!sameProtected) throw new Error("Protected Git state changed");
if (git("diff", "--cached", "--name-only"))
  throw new Error("Unexpected staged paths");
execFileSync("git", ["diff", "--check"]);
await fs.writeFile(
  `${dir}/FINAL_STATUS.txt`,
  git("status", "--short", "--branch", "-uall") + "\n",
);
await fs.writeFile(
  `${dir}/SCOPE_VALIDATION.json`,
  JSON.stringify({ status: "verification running" }),
);
const docs = [
  `${dir}/G1_DECISION.md`,
  "assets-source/arrival-p1/README.md",
  "docs/reports/PHASE_2A_S0_P1_FOLIO_CORE_HERO_PRODUCTION_REPORT.md",
  "docs/handoffs/MUSEUM-P2A-S0-P1-HERO-ASSET-PRODUCTION-001.md",
];
const source = [
  "components/museum-prototype/folio-scene.ts",
  "components/museum-prototype/blender-study.ts",
  "components/museum-prototype/paper-backdrop.ts",
  "scripts/capture-arrival-p1.mjs",
  "scripts/capture-arrival-p1-g1.mjs",
  "scripts/measure-arrival-p1.mjs",
  "scripts/landmarks-arrival-p1.mjs",
  "scripts/verify-arrival-p1.mjs",
  "tests/e2e/arrival-production.spec.ts",
];
const failures = [],
  links = [];
for (const p of [...docs, ...source]) {
  const s = await fs.readFile(p, "utf8");
  const config = await prettier.resolveConfig(p);
  if (!(await prettier.check(s, { ...config, filepath: p })))
    failures.push(`${p}: formatting`);
  if (s.split(/\r?\n/).some((l) => /[\t ]+$/.test(l)))
    failures.push(`${p}: trailing whitespace`);
  if (!s.endsWith("\n")) failures.push(`${p}: missing final newline`);
  if (docs.includes(p))
    for (const m of s.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      const target = m[1];
      if (/^(https?:|#)/.test(target)) continue;
      const absolute = path.resolve(path.dirname(p), target.split("#")[0]);
      try {
        await fs.access(absolute);
        links.push({ from: p, to: target, exists: true });
      } catch {
        failures.push(`${p}: broken link ${target}`);
      }
    }
}
const result = {
  head: git("rev-parse", "HEAD"),
  branch: git("branch", "--show-current"),
  startingFilesChecked: initial.length,
  changedStartingFiles: changes,
  addedFiles: added,
  protectedGitStateMatchesPriorC1: true,
  stagedFiles: [],
  gitDiffCheck: true,
  scopedFormattingAndWhitespace: failures.length === 0,
  links,
  failures,
};
await fs.writeFile(
  `${dir}/SCOPE_VALIDATION.json`,
  JSON.stringify(result, null, 2),
);
await fs.writeFile(
  `${dir}/FINAL_STATUS.txt`,
  git("status", "--short", "--branch", "-uall") + "\n",
);
console.log(
  JSON.stringify(
    {
      startingFilesChecked: initial.length,
      changedStartingFiles: changes.map((c) => c.path),
      addedCount: added.length,
      links: links.length,
      failures,
    },
    null,
    2,
  ),
);
if (failures.length) process.exit(1);
