# RC1 - Repository context reset

**Verdict: A - PRODUCTION WORKTREE READY for continued development.** This is workspace readiness, not production deployment or artistic acceptance. The separate Next.js security maintenance issue remains open.

## Repository and baseline

Original: `F:/Coding/Web development/Personal Portfolio/billy-portfolio-museum-2a`, branch `phase-2a/museum-creative-prototype`, HEAD `4b9d0ee45a7c0fdc66720d6519d4e0f6f3e8b25d`. Initial index empty; four owner-modified tracked files, 1,076 untracked files and 145 valuable ignored files preserved. The dirty tree was not used as the new baseline. Registered worktree/common-Git linkage and absent remotes were verified.

New: `F:/Coding/Web development/Personal Portfolio/billy-portfolio-museum-prod`, branch `phase-2a/living-museum-production`, created from exactly the accepted LAB1/LAB2 checkpoint above. No separate repository or clone. Main (`54a0bd6`), foundation (`64912f4`) and architecture (`5065533`) were inspected read-only. Their HEADs, statuses and pre-existing owner-file hashes remain unchanged. The accepted CP1 history is retained through the existing checkpoint ancestry.

## Preservation and classification

Verified external root: `F:/Coding/Web development/Personal Portfolio/_billy_museum_checkpoints/RC1_20261117_213642`.

All **1,740 files / 529,814,516 bytes** were copied with original relative paths and SHA-256 verification before worktree creation/pruning. This covers 519 tracked files, 1,076 untracked files and 145 ignored sources/evidence files. Classification: ACTIVE_PRODUCTION 162 (including extraction donors), ACTIVE_ART_REFERENCE 15, HISTORICAL_ARCHIVE 1,562, GENERATED 1. Dependency/build/cache trees were excluded, not deleted. Binary working-tree diff, empty index diff, NUL-safe status, worktree registration and remote metadata were preserved. Final recheck verified every original and copied hash, original status/index, and protected worktree state.

This is **same-drive preservation only; off-device disaster recovery is NOT VERIFIED**. No original asset, Blender source, review archive or experimental worktree was removed.

Machine-readable evidence at that external root:

- `ORIGINAL_CLASSIFICATION.json`: all file states, classifications, reasons, sizes and SHA-256; manifest SHA-256 `187100d43b09a19ccdbd6decc76344d841485ae8fccbd01b74d40bb54869a044`.
- `BASELINE_SELECTION.json` and `RETAINED_EXCLUDED_MANIFEST.json`: exact retained/excluded paths and disposition relationships.
- `BACKUP_RECEIPT.json`, `verification/PRESERVATION_RECHECK.json`: copy and protection verification.
- `PRODUCTION_INVENTORY.json`: complete new production file set, sizes, hashes and provenance.
- `COMMIT_RECEIPT.json`: actual local commit SHA, parent, exact committed inventory and final status, generated after the conditional commit.

## Curated production set

Retained 120 baseline files, including application/content, Professional Archive, current regression tests, security governance, Phase 1A-D contracts and five original approved concept references. Removed exactly 399 tracked historical files **only in the new branch**, using an audited manifest and absolute-path containment checks. Removals are recoverable from parent history, the unchanged original worktree and verified preservation copy.

Excluded default content: Arrival S0 study routes/modes, rejected sculptures, full LAB1/LAB2 demo scenes, historical GLBs/textures, screenshot collections, experiment-specific Playwright suites, old source-generation scripts and superseded implementation reports. Historical untracked S0-M0/VR1/VR2/Production-01/LC-B0 content was never imported. No large archive enters Git. Retained architecture/security specifications were not weakened or pruned.

The reusable LAB camera validator/interpolator, desktop/mobile samples, native scroll/settling pattern and renderer ownership/cleanup now live in artwork-independent modules. A small feature-disabled engineering check replaces dependency on entire demo scenes. It renders Grid/Axes helpers only. Both camera `.blend` sources are curve-only; **185,659 bytes total**, copied exactly from committed blobs. Required runtime JSON totals **231,633 bytes**. No final building, shader experiment or new artistic direction was created.

`docs/ACTIVE_PROJECT_CONTEXT.md` is the single active entrypoint and root AGENTS points to it. Historical evidence is physically outside this tree, rather than hidden by an invented AI ignore rule. Existing Phase 1 test source is retained as compatibility/evidence tooling; default browser selection runs current functional suites instead of generating old evidence.

## Active art

Five approved Museum concept PNGs remain under `docs/museum-foundation/references/visual-v1/concepts/` with their existing manifest. Light Court art is accessible in the verified external `active-art/light-court-v1/` folder, indexed by hashes and exact paths in `docs/art-direction/the-light-court/REFERENCE_INDEX.json`. The previous owner prohibition on committing these large binaries is respected. Owner README and continuity contract text are retained as supporting art instructions.

Light Court ZIP SHA-256: `98323998b1b3d5851ada026249d382f0446655cfffd47043c82b84f3059059f5`; eight original members remain available. Frame 01 is approved ART ONLY. Frames 02-04 are PROPOSED. Geometry/clearance is unsolved. LAB2 camera coordinates are reference fixtures, not immutable production constraints. Required design references must be restored externally when moving to another machine; the app itself builds without them.

## Dependency, import and security verification

Node 26.7.0, npm 11.19.0; Next 16.4.3, React 19.3.1, Three 0.187.0. Logged `npm ci --offline --no-audit --no-fund` succeeded using the existing lock/cache. `npm ls --depth=0` passed. No dependency or lockfile Git change. Git's CRLF checkout conversion explains raw LF-blob versus worktree hash differences; JSON identity and normalized Git object identity were verified. Initial raw-byte lock assertion was corrected to those checks; no dependency was rewritten.

All imports typecheck and the default build includes only the existing public routes plus the internal engineering route. Required fixed camera URLs are present. Active Markdown link audit found zero missing targets. No old GLB/texture/exterior is a runtime dependency. Native source inspection found only two LAB1 and four LAB2 curves. The exporter reads world-space curves, uses `(x,z,-y)` and refuses existing output paths. Both original camera exports reproduce with zero coordinate/progress error (241 / 321 samples), using Blender **5.3.0** at the supplied absolute path.

Credential/private-key/token/environment/private-media screening found no checkpoint candidates requiring exclusion. Seven binaries were reviewed individually: five already committed approved reference PNGs, two original curve-only native sources. Source/provenance review is not a formal penetration test. No secrets, owner portrait, client media, third-party model or unverified screenshot was imported. Fixed local path selection prevents arbitrary external model requests. The disabled route is an internal flag, not authentication; never enable it on a public deployment.

## Actual engineering checks

| Check                                     | Outcome                                                                                                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Scoped Prettier                           | PASS for changed authored files; baseline formatting debt preserved                                                                                          |
| ESLint                                    | PASS                                                                                                                                                         |
| TypeScript                                | PASS after fixing one implicit-this annotation in the new browser test                                                                                       |
| Unit tests                                | PASS: 25 tests / 4 files                                                                                                                                     |
| Default Turbopack build, first invocation | FAILED after compilation: installed Next.js security reminder                                                                                                |
| Same build, unchanged retry               | PASS; vulnerability warning remains                                                                                                                          |
| Public/Phase 1.4 Chrome                   | PASS: 28 tests; EN/VI, routes, keyboard, reduced motion, no-JS, overflow and axe                                                                             |
| Shared camera Chrome                      | PASS: 6 tests; both profiles, native scroll, keyboard, idle rendering stops, mobile VI reduced motion, asset failure, no-WebGL, context loss/disposal, no-JS |
| Flag-off / removed routes                 | PASS: engineering and old prototype URLs return 404 normally                                                                                                 |
| Blender load/export and coordinate parity | PASS: both native sources, zero numeric discrepancy                                                                                                          |
| Original/protected file recheck           | PASS: original 1,740 hashes and protected owner state unchanged                                                                                              |

Logs and JSON receipts are under external `verification/`. The output wrapper initially hit a Windows console Unicode encoding error after the first build; the complete build log was preserved and inspected. No tests were inferred from that wrapper's exit. Dependency installation also reports an existing ESLint support/deprecation warning; dependency maintenance is separate. No GPU FPS, animation acceptance, physical-device testing, production security acceptance or final artistic PASS is claimed.

## Exact changes and checkpoint

Only the new branch is eligible for the single authorized local commit, `chore(museum): establish focused production baseline`. The complete path manifest and security/protection/verification receipts are the staging gate; exact paths only, no broad staging. The report is prepared before commit; `COMMIT_RECEIPT.json` records the resulting SHA and final tree/status without an additional receipt-only commit. If any gate fails, no commit is authorized.

Original dirty changes and all excluded history remain in place; there is no goal to make that worktree clean. The new worktree excludes generated dependencies/build/test output from Git. No remotes were changed and no fetch/push/merge/deploy operation occurred.

## Remaining risks and next task

The development workspace is focused and reproducible. It is not release-ready: known Next security maintenance, unsolved artistic/spatial production, external reference portability and off-device backup remain open. A future merge must review the intentional removal of old prototype URLs, accepted camera module boundaries, Phase 1C DTO/media/locale parity, new assets/rights, full public regression and the security update. CMS/auth/database/provider implementation is unchanged and outside RC1.

Recommended next task: obtain owner authorization for **one camera-aware Light Court architectural design/blockout gate** with explicit opening silhouette, traversable court/bridge, desktop/mobile clearance and continuous-journey rejection criteria. Begin from approved art and active contracts; do not import rejected LC-B0 or Production-01 geometry. D01 Arrival and final Eclipse/Gallery/exhibits remain unaccepted. No new implementation is automatically authorized by this checkpoint.
