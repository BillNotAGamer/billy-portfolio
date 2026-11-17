import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import prettier from "prettier";
const dir = "docs/phase-2a-s0-ld1";
const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8" }).trimEnd();
const sha = (b) => createHash("sha256").update(b).digest("hex");
const initial = JSON.parse(
  await fs.readFile(`${dir}/INITIAL_HASHES.json`, "utf8"),
);
const changed = [];
for (const e of initial) {
  let actual;
  try {
    actual = sha(await fs.readFile(e.path));
  } catch {
    actual = "MISSING";
  }
  if (actual.toLowerCase() !== e.sha256.toLowerCase())
    changed.push({ path: e.path, actual });
}
const owners = JSON.parse(
  await fs.readFile(`${dir}/OWNER_HASHES.json`, "utf8"),
);
const ownerChanged = [];
for (const e of owners)
  if (sha(await fs.readFile(e.path)).toLowerCase() !== e.sha256.toLowerCase())
    ownerChanged.push(e.path);
const roots = [
  "F:/Coding/Web development/Personal Portfolio/billy-portfolio",
  "F:/Coding/Web development/Personal Portfolio/billy-portfolio/.git-worktree/phase0-museum-foundation",
  "F:/Coding/Web development/Personal Portfolio/billy-portfolio/.git-worktree/phase1-museum-architecture",
];
const lines = [];
for (const r of roots)
  lines.push(
    "ROOT " + r.replaceAll("/", "\\"),
    git("-C", r, "rev-parse", "HEAD"),
    git("-C", r, "status", "--short", "--branch"),
  );
const protectedState = lines.join("\n") + "\n";
await fs.writeFile(`${dir}/FINAL_PROTECTED_STATUS.txt`, protectedState);
const protectedMatch =
  protectedState.trim() ===
  (await fs.readFile(`${dir}/INITIAL_PROTECTED_STATUS.txt`, "utf8"))
    .replaceAll("\r", "")
    .trim();
const status = git("status", "--short", "--branch", "-uall");
await fs.writeFile(`${dir}/FINAL_STATUS.txt`, status + "\n");
await fs.writeFile(
  `${dir}/VALIDATION.json`,
  JSON.stringify({ status: "running" }),
);
const all = git("status", "--porcelain=v1", "-uall")
  .split(/\r?\n/)
  .filter(Boolean)
  .map((l) => l.slice(3).replace(/^"|"$/g, ""));
const known = new Set(initial.map((e) => e.path));
const added = all.filter((p) => !known.has(p));
const unexpected = added.filter(
  (p) =>
    !p.startsWith("assets-source/arrival-ld1/") &&
    !p.startsWith(dir + "/") &&
    !p.includes("MUSEUM-P2A-S0-LD1-LOOKDEV-DIAGNOSTIC-001.md") &&
    !p.includes("PHASE_2A_S0_LD1_LOOKDEV_DIAGNOSTIC_REPORT.md") &&
    !/^scripts\/.*arrival-ld1\.(mjs|py)$/.test(p),
);
const docs = [
  "assets-source/arrival-ld1/README.md",
  `${dir}/INITIAL_VISUAL_DIAGNOSIS.md`,
  "docs/reports/PHASE_2A_S0_LD1_LOOKDEV_DIAGNOSTIC_REPORT.md",
  "docs/handoffs/MUSEUM-P2A-S0-LD1-LOOKDEV-DIAGNOSTIC-001.md",
];
const scripts = [
  "scripts/capture-arrival-ld1.mjs",
  "scripts/compare-arrival-ld1.mjs",
  "scripts/verify-arrival-ld1.mjs",
];
const failures = [],
  links = [];
for (const p of [...docs, ...scripts]) {
  const text = await fs.readFile(p, "utf8");
  if (
    !(await prettier.check(text, {
      ...(await prettier.resolveConfig(p)),
      filepath: p,
    }))
  )
    failures.push("format:" + p);
  if (text.split(/\r?\n/).some((l) => /[\t ]+$/.test(l)))
    failures.push("whitespace:" + p);
  if (docs.includes(p))
    for (const m of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      if (/^(https?:|#)/.test(m[1])) continue;
      try {
        await fs.access(path.resolve(path.dirname(p), m[1].split("#")[0]));
        links.push({ from: p, to: m[1] });
      } catch {
        failures.push("link:" + p + " -> " + m[1]);
      }
    }
}
execFileSync("git", ["diff", "--check"]);
const staged = git("diff", "--cached", "--name-only");
const scene = JSON.parse(
  await fs.readFile(`${dir}/evidence/scene-reload-verification.json`, "utf8"),
);
const render = JSON.parse(
  await fs.readFile(`${dir}/evidence/studio-render-receipt.json`, "utf8"),
);
const result = {
  head: git("rev-parse", "HEAD"),
  branch: git("branch", "--show-current"),
  startingFilesChecked: initial.length,
  changedStartingFiles: changed,
  ownerFilesChecked: owners.length,
  ownerChanged,
  protectedStatusMatch: protectedMatch,
  addedFiles: added,
  unexpectedAddedFiles: unexpected,
  stagedFiles: staged ? staged.split("\n") : [],
  formatLinkWhitespaceFailures: failures,
  relativeLinksChecked: links.length,
  gitDiffCheck: true,
  sceneReloadVerified:
    scene.exact_position_topology_normal_uv_matrix_material_assignment_match,
  cyclesComplete: render.completed,
  optionalRealtimeExperiment:
    "NOT PERFORMED; offline whole-image target still unmet",
};
await fs.writeFile(`${dir}/VALIDATION.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify({ ...result, addedFiles: added.length }, null, 2));
if (
  changed.length ||
  ownerChanged.length ||
  !protectedMatch ||
  unexpected.length ||
  staged ||
  failures.length ||
  !render.completed
)
  process.exit(1);
