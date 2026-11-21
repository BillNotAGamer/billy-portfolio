# BILLY — P2B-R1 SHADOW GALLERY: INDEPENDENT FINAL INTEGRATION AUDIT

**Auditor:** Google Antigravity — Gemini 4 Hydrogen High  
**Date:** 2026-11-21  
**Workspace:** `F:\Coding\Web development\Personal Portfolio\billy-portfolio`  
**Branch:** `feature/museum-p2b-shadow-gallery`  
**Baseline HEAD / Local `main` / `origin/main`:** `6b16c40917b6e81bf2d6a0aa12b7a8e41fef1e97`  
**Scope:** Strictly read-only integration, lifecycle, asset-integrity, and engineering audit of owner-accepted **P2B-R1 — The Shadow Gallery**. No Git commit, merge, push, deploy, or production code modification was executed.

---

## 1. FINAL AUDIT VERDICT

**Verdict:** **`READY_WITH_NONBLOCKING_DEFERRED_ITEMS`**

The P2B-R1 Shadow Gallery implementation on `feature/museum-p2b-shadow-gallery` is **verified safe for an explicit-manifest Git checkpoint and subsequent local `main` integration**. All 16 protected Light Court and approved Eclipse Option A assets match byte-for-byte, all 633 pre-existing owner untracked files remain completely intact, both R1 lifecycle remediations pass under deterministic unit tests and real-Chrome fault injection, all automated engineering and E2E suites pass on the current tree, and all runtime assets resolve cleanly under `BILLY_ASTRA=1` with zero Eclipse Option B or R1 cross-contamination.

Non-blocking deferred items are limited to Prettier whitespace warnings on 4 markdown docs and the Blender-generated inventory JSON, cross-loader sibling cleanup scope intentionally left outside protected `eclipse.ts`, unrun physical-mobile/Safari/Firefox/manual-AT passes, and P3A exhibit lighting/parallaxes explicitly outside P2B-R1 scope (detailed in Section 7).

---

## 2. GIT STATE, ANCESTRY, AND DIFF AUDIT

Verified directly before and after read-only audit validation:

| Check                           | Result                                                                                                                                                                                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Current branch                  | `feature/museum-p2b-shadow-gallery`                                                                                                                                                                                                               |
| `HEAD` / `main` / `origin/main` | All point to `6b16c40917b6e81bf2d6a0aa12b7a8e41fef1e97` (verified via `git ls-remote origin refs/heads/main`)                                                                                                                                     |
| Ancestry                        | Approved P2A Option A checkpoint (`5b36dc6261c4220837a0fd479ed0a5bbfadbb713`) and P2A `main` integration (`6b16c40917b6e81bf2d6a0aa12b7a8e41fef1e97`) are ancestors of `HEAD`; zero commits exist ahead of `main`                                 |
| Worktree & index                | Single worktree; `git diff --cached` is empty; `next-env.d.ts` unchanged before and after `npm run build` (`SHA-256: 1862ac4bbbc5192d4bf562161df66ea547ed3e67173100656ab606ae9797db2b`)                                                           |
| Tracked modified files (`2`)    | `components/astra/scene.ts`, `docs/astra/verify_geometry.py` (`2 files changed, 104 insertions(+), 24 deletions(-)`)                                                                                                                              |
| Untracked files total (`1,387`) | `633` pre-existing owner files (`owner-untracked-before.json`) + `753` P2B/P2B-R1 files (`55` non-media manifest + `698` local evidence/iteration/recovery files) + `1` new audit report (`PHASE_P2B_R1_GEMINI_INDEPENDENT_INTEGRATION_AUDIT.md`) |

### Diff Scope Review

- **`components/astra/scene.ts`:** Imports `LEGACY_GALLERY`, `createGallery`, `loadGallery` from `./gallery` and config from `@/assets-source/shadow-gallery/shadow-gallery.json`; adds `loadGallery(signal)` to the `Promise.all(...)` loader block; splits `LEGACY_GALLERY` meshes into `legacyBuckets` so they remain present solely for the initial exterior `court3d` PMREM capture (preserving the approved court reflection probe byte-for-byte conceptually), then disposes and deletes `legacyGallery` geometries before capturing the interior `hall` reflection probe; wraps `createEclipse` and `createGallery` inside `built()` so contract failures call `release()` before throwing; updates `pose(p)` to transition `fog.color` from `haze` to `hallAir` over `p in [0.4, 0.45]`, call `gallery.update(p)`, and report `galleryBytes`.
- **`docs/astra/verify_geometry.py`:** Adds optional `drop` prefix argument to unlink legacy gallery meshes during Blender BVH clearance sampling and inserts Shadow Gallery verification zones (`mouth frame`, `corona and ring beam`, `plinths`).

---

## 3. PROTECTED BASELINE & OWNER FILE INTEGRITY

### 3.1 Protected Light Court (8/8) & Eclipse Option A (8/8) Checksums

All 16 protected and approved Option A files matched expected SHA-256 hashes identically via independent `Get-FileHash` / `verify_r1.py` runs:

| Group                      | Count | Match | Key Verified Files                                                                                                                                                                                                                                                                                                        |
| -------------------------- | ----- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Light Court V1 / P1A / P1B | 8     | `8/8` | `light-court.blend` (`f16f0102...`), `author_light_court.py` (`902e84d5...`), `light-court.json` (`b19a97bd...`), `journey.json` (`bac94066...`), `light-court-leaves.png` (`3a7a4b95...`), `museum.blend` (`594f9c63...`), `light-court.glb` (`d7617bb5...`), `light-court-lightmap.jpg` (`b0c8231c...`)                 |
| Eclipse Option A           | 8     | `8/8` | `author_eclipse_r1.py` (`1af06230...`), `eclipse-r1.json` (`d3cf0522...`), `eclipse-r2-a.blend` (`c720b5aa...`), `eclipse-r2-a-inventory.json` (`7e42b2cc...`), `eclipse.glb` (`e16e68f5...`), `eclipse-daylight.jpg` (`7dd96c2d...`), `eclipse-light.jpg` (`a05a1e0e...`), `components/astra/eclipse.ts` (`dda5eff3...`) |

### 3.2 Pre-Existing Owner Untracked Files (633/633)

Every file listed in `docs/shadow-gallery/verification/owner-untracked-before.json` was hashed against disk:

- **Checked:** `633`
- **Changed:** `0`
- **Missing:** `0`

All prior Eclipse explorations (`assets-source/eclipse/{eclipse.blend*,eclipse-r1.blend,eclipse-r2-b.blend,author_eclipse.py,assembly.json,...}`, `public/museum/eclipse/{b/*,eclipse.glb,eclipse-daylight.jpg,eclipse-light.jpg}`), P2A handoff/reports, Phase 1.3/1.4 zips, and prior evidence directories remain completely untouched.

### 3.3 Secret & Private-Path Hygiene

Regex scan across all 56 new non-media files plus modified tracked files (`C:\Users`, `C:/Users`, `/Users/`, `AppData`, private keys, tokens, credentials) returned **`0` hits**.

---

## 4. BLENDER SOURCE, RUNTIME GLB, & SHADER/LIFECYCLE AUDIT

### 4.1 Source & Runtime Asset Closure

1. **Blender Source (`assets-source/shadow-gallery/shadow-gallery.blend`):** Verified directly with Blender 5.3.0 (`--factory-startup --python-expr`): contains solely scene `SG_ShadowGallery`, objects `["SG_Accent_freight", "SG_Accent_hospitality", "SG_Accent_portal", "SG_Glow", "SG_Shell", "SG_Static"]`, the 24 `SG_*` materials, and `0` packed/linked images (`images: []`). `author_shadow_gallery.py` opens `light-court.blend` read-only and never saves it, and reads Eclipse `eclipse-r1.json` / Option A `eclipse.glb` read-only as bake occluders.
2. **Runtime Assets (`public/museum/shadow-gallery/`):**
   - `gallery.glb`: `594,252` B (`29fa9e3f13e60445a401e483b5e7daa90331b99d2ee2805617a7e40df16821f1`) — `0` embedded images, 3 meshes (`SG_Glow`, `SG_Shell`, `SG_Static`), all `24` GLB materials matched 1:1 with `shadow-gallery-inventory.json` and mapped in `components/astra/gallery.ts`.
   - `gallery-daylight.jpg`: `412,597` B (`a12a29e39becca7c75fa3ae642ecb8130bb928b81130a8e44c5cd555e92e79c3`)
   - `gallery-light.jpg`: `433,748` B (`97325532f79ab9857a2ff99f9d2e6003ce3f165c84a1d2e58cfbe8778fbddaa7`)
   - Total download delta over Light Court + Eclipse: `1,440,597` B.
3. **Shader Patching & Fog Continuity (`components/astra/gallery.ts`, `components/astra/scene.ts`):**
   - `gallery.ts` applies fail-fast assertions confirming Three.js shader chunk anchors exist (`BEGIN === T.ShaderChunk.lights_fragment_begin` throws, missing `sgLevel * lightMapIntensity` throws), and compiles cleanly across all 24 materials without WebGL warnings/errors.
   - `FogExp2(air, 0.0032)` in `scene.ts` copies initial `haze`; `pose(p)` keeps `fog.color` equal to `haze` through the exterior and Eclipse (`p <= 0.4`) and smoothly interpolates toward `hallAir` (`[0.012, 0.0092, 0.0068]`) across `p in [0.4, 0.45]`.

### 4.2 Async Lifecycle & Resource Disposal Review

- **`loadGallery(signal)` (`components/astra/gallery.ts`):** Races `Promise.all([fetch, day, lit])` against `aborted(signal)`, re-checks `signal.throwIfAborted()` after `response.arrayBuffer()` and `GLTFLoader().parseAsync()`, and attaches `.then((x) => x.dispose(), () => {})` to both `[day, lit]` texture promises inside `catch` so late-arriving textures from aborted/failed mounts are disposed once and never leak.
- **`built()` Wrapper (`components/astra/scene.ts`):** Both `createEclipse(...)` and `createGallery(...)` execute inside `built()`, ensuring contract errors (e.g., stale/mismatched GLB missing materials) trigger `release()` (disposing batched geometries, materials, textures, composer/PMREM targets, losing the WebGL context, removing the canvas, and marking `data-disposed="true"`).
- **Non-blocking Residual Observation:** Inside `scene.ts` lines 409–422, sibling loaders (`loadEclipse(signal)` and `TextureLoader().loadAsync(LIGHTMAP)`) still participate in `Promise.all` without per-promise abort/disposal if another sibling rejects non-abortedly before assignment; however, no textures are uploaded to GPU prior to `compileAsync`, and every failure path calls `release()` / `forceContextLoss()`. Leaving `eclipse.ts` untouched avoids mutating an approved Option A file.

---

## 5. INDEPENDENT ENGINEERING & RUNTIME VALIDATION RESULTS

All checks below were independently executed by this audit on the unedited `feature/museum-p2b-shadow-gallery` tree (all Playwright / Chrome temporary artifacts written strictly outside the repository in the conversation scratch directory; temporary isolated `next start` servers on ports `3281` / `3282` terminated cleanly afterward). Prior session servers observed on `3295` / `3296` / `3297` were left undisturbed.

| Check                  | Command / Harness                                                      | Result                     | Key Observed Figures                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------- | ---------------------------------------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript check       | `npm run typecheck` (`tsc --noEmit`)                                   | **PASS**                   | `0` errors                                                                                                                                                                                                                                                                                                                                                                                    |
| ESLint                 | `npm run lint` (`eslint .`)                                            | **PASS**                   | `0` errors; `1` pre-existing warning in untracked `docs/eclipse/capture-continuity.mjs` (unused `mkdir`)                                                                                                                                                                                                                                                                                      |
| Vitest unit suite      | `npm test` (`vitest run`)                                              | **PASS (`32/32`)**         | 5 files passed: `content.test.ts` (`6`), `camera-path.test.ts` (`12`), `case-studies.test.ts` (`4`), `gallery-loader.test.ts` (`7`), `project-evidence.test.ts` (`3`)                                                                                                                                                                                                                         |
| Production build       | `npm run build` (`next build`)                                         | **PASS**                   | Compiled in `3.3s`, TS `1573ms`, `18/18` static/SSG routes built; `next-env.d.ts` SHA-256 unchanged                                                                                                                                                                                                                                                                                           |
| Blender blend check    | `blender -b --factory-startup ...shadow-gallery.blend`                 | **PASS**                   | Scene `SG_ShadowGallery` only, `6` objects, `24` `SG_*` materials, `0` external/packed images                                                                                                                                                                                                                                                                                                 |
| Integrity closure      | `python -I docs/shadow-gallery/verify_r1.py`                           | **PASS**                   | `16/16` protected/Option A, `633/633` owner files untouched, `24/24` GLB materials mapped & matched                                                                                                                                                                                                                                                                                           |
| Network asset trace    | Real Chrome on `127.0.0.1:3281` (`BILLY_ASTRA=1`) vs `3282` (flag off) | **PASS**                   | Fetched strictly 8 HTTP-200 assets (`/museum/astra/{light-court.glb,light-court-lightmap.jpg}`, `/museum/eclipse/a/{eclipse.glb,eclipse-daylight.jpg,eclipse-light.jpg}`, `/museum/shadow-gallery/{gallery.glb,gallery-daylight.jpg,gallery-light.jpg}`); EN/VI `200`, flag-off `404`; `0` page/console errors                                                                                |
| Runtime telemetry      | Real Chrome `data-metrics` at 7 stops                                  | **PASS**                   | `p=0`: `167` calls / `231,792` tris; `p=0.47`: `146` calls / `218,714` tris; `p=0.60`: `121` calls / `211,186` tris; `p=1`: `90` calls / `118,288` tris; stable `94` geometries, `28` textures                                                                                                                                                                                                |
| Full recovery suite    | `node docs/astra/verify-recovery.mjs`                                  | **PASS (`24/24`)**         | `0` page errors, `0` axe violations across all 5 audited views (`arrival`, `gallery`, `maker`, `mobile-en`, `mobile-vi`)                                                                                                                                                                                                                                                                      |
| P2B lifecycle suite    | `node docs/shadow-gallery/lifecycle.mjs`                               | **PASS (`4/4`)**           | GLB & both lightmap 503 fallbacks clean + disposed; 3 remount cycles stable (`94` geos, `28` textures, `121` calls)                                                                                                                                                                                                                                                                           |
| P2B-R1 lifecycle suite | `node docs/shadow-gallery/lifecycle-r1.mjs`                            | **PASS (`8/8`)**           | Abort release `36 ms` (GLB), `41 ms` (lightmaps pending), `47 ms` (parse); 503s & mismatched GLB fall back with `disposed="true"` & lost context; 3 remount+abandon cycles stable (`6/6` abandoned contexts lost, final `94` geos / `28` textures)                                                                                                                                            |
| Portfolio & 1.4 E2E    | `npx playwright test --reporter=list`                                  | **PASS (`28/28`)**         | All `28` desktop Chrome tests passed in `16.5s`                                                                                                                                                                                                                                                                                                                                               |
| Prettier format check  | `npx prettier --check` on P2B files                                    | **Partial (non-blocking)** | All `.ts` files (`scene.ts`, `gallery.ts`, `gallery-loader.test.ts`), `shadow-gallery.json`, and this audit report pass; `5` other files warn (`shadow-gallery-inventory.json`, `PHASE_P2B_SHADOW_GALLERY_HANDOFF.md`, `PHASE_P2A_FORMAL_CLOSURE_2026-11-20.md`, `PHASE_P2B_SHADOW_GALLERY_ARCHITECTURAL_PRODUCTION_REPORT.md`, `PHASE_P2B_R1_SHADOW_GALLERY_FINAL_ART_REFINEMENT_REPORT.md`) |

Verified geometry clearance from `docs/shadow-gallery/r1/verification/geometry-camera.json`: `desktop 1440x900` (`pass=true`, min arch `1.048 m`, min eye `1.715 m`, `0` path collisions), `portrait 390x844` (`pass=true`, `1.053 m`, `1.543 m`, `0` collisions), and `portrait 360x800` (`pass=true`, `1.054 m`, `1.543 m`, `0` collisions). Visual R1 acceptance renders inspected directly (`01-arrival-1440.png`, `04-eclipse-1440.png`, `06-gallery-1440.png`, `10-maker-1440.png`, `comparisons/01-doorway-three-way-crops.png`, `comparisons/03-corona-detail-crops.png`, `comparisons/04-gallery-establishing-desktop.png`, `comparisons/06-gallery-mobile.png`) confirm the ribbed masonry Corona, daylit Maker niche laylight, warm doorway depth, and clean mobile EN/VI typography.

---

## 6. COMMIT MANIFEST VS EXCLUSION INVENTORY

Because the working tree currently holds `1,387` untracked files (including `633` pre-existing owner files and `698` P2B/R1 screenshots, videos, recovery captures, and exploratory iterations), **never run `git add .` or `git add -A`**. Stage strictly by explicit pathspec.

### 6.1 Proposed Safe Checkpoint Commit Manifest (`58` files total)

Matching the P2A checkpoint convention (`5b36dc6`): runtime/test code, authoring source/blend/inventory, runtime GLB/lightmaps, geometry/verification scripts, verification JSON/logs, handoffs, and reports — excluding binary PNG/WebM evidence and iteration renders.

1. **Modified Tracked Files (`2`):**
   - `components/astra/scene.ts`
   - `docs/astra/verify_geometry.py`
2. **New Runtime Module & Unit Test (`2`):**
   - `components/astra/gallery.ts`
   - `tests/unit/gallery-loader.test.ts`
3. **Blender Authoring Source & Inventory (`4`):**
   - `assets-source/shadow-gallery/author_shadow_gallery.py`
   - `assets-source/shadow-gallery/shadow-gallery.json`
   - `assets-source/shadow-gallery/shadow-gallery.blend`
   - `assets-source/shadow-gallery/shadow-gallery-inventory.json`
4. **Runtime 3D & Lightmap Assets (`3`):**
   - `public/museum/shadow-gallery/gallery.glb`
   - `public/museum/shadow-gallery/gallery-daylight.jpg`
   - `public/museum/shadow-gallery/gallery-light.jpg`
5. **Verification Scripts (`10`):**
   - `docs/shadow-gallery/aperture_isolation.py`
   - `docs/shadow-gallery/checkpoint.py`
   - `docs/shadow-gallery/compare3.py`
   - `docs/shadow-gallery/contact.mjs`
   - `docs/shadow-gallery/heatmap.py`
   - `docs/shadow-gallery/lifecycle-r1.mjs`
   - `docs/shadow-gallery/lifecycle.mjs`
   - `docs/shadow-gallery/record.mjs`
   - `docs/shadow-gallery/regression.py`
   - `docs/shadow-gallery/verify_r1.py`
6. **Structured P2B & P2B-R1 Verification JSON / Text Receipts (`32`):**
   - `docs/shadow-gallery/verification/*.json` (`16` JSON files, excluding `recovery/`) — needed directly by `verify_r1.py` (`owner-untracked-before.json`, `protected-and-option-a-after.json`) and pre/post-R1 delta traceability
   - `docs/shadow-gallery/r1/verification/*.json` and `*.txt` (`16` non-PNG/non-recovery files: `eclipse-aperture-isolation-vs-p2b.json`, `eclipse-aperture-isolation.json`, `eclipse-vs-approved-option-a.json`, `evidence-run-log.txt`, `final-bake-log.txt`, `geometry-camera.json`, `integrity-and-closure.json`, `lifecycle-after-fix-dev.json`, `lifecycle-after-fix.json`, `lifecycle-before-fix.json`, `lifecycle-p2b-suite.json`, `mobile-recapture-vs-approved.json`, `protected-exterior-vs-approved-p2a.json`, `protected-exterior-vs-p2b.json`, `sweep-desktop-0.36-0.62.json`, `sweep-m390-vi-0.36-0.62.json`)
7. **Reports & Handoffs (`5`):**
   - `docs/handoffs/PHASE_P2B_SHADOW_GALLERY_HANDOFF.md`
   - `docs/reports/PHASE_P2A_FORMAL_CLOSURE_2026-11-20.md`
   - `docs/reports/PHASE_P2B_SHADOW_GALLERY_ARCHITECTURAL_PRODUCTION_REPORT.md`
   - `docs/reports/PHASE_P2B_R1_SHADOW_GALLERY_FINAL_ART_REFINEMENT_REPORT.md`
   - `docs/reports/PHASE_P2B_R1_GEMINI_INDEPENDENT_INTEGRATION_AUDIT.md`

### 6.2 Strict Exclusion Inventory (`1,331` untracked files left cleanly in place)

Do **NOT** stage, commit, delete, or clean any of the following:

1. **Pre-existing Owner & Prior-Phase Untracked Files (`633`):**
   - `assets-source/eclipse/{assembly.json,author_eclipse.py,eclipse-r1-inventory.json,eclipse-r1.blend,eclipse-r2-b-inventory.json,eclipse-r2-b.blend,eclipse.blend,eclipse.blend1}` (`8`)
   - `public/museum/eclipse/{b/*,eclipse.glb,eclipse-daylight.jpg,eclipse-light.jpg}` (`6`)
   - `docs/astra/*` (`182`), `docs/eclipse/*` (`110`), `docs/eclipse-r1/*` (`187`), `docs/eclipse-r2/*` (`134`, minus tracked Option A files already in `main`), `docs/handoffs/PHASE_P2A_ECLIPSE_HANDOFF.md` (`1`), `docs/phase-1-3/*` (`1`), `docs/phase-1-4/evidence.zip` (`1`), `docs/reports/{PHASE_P2A_ECLIPSE_CINEMATIC_ARCHITECTURAL_PRODUCTION_REPORT.md,PHASE_P2A_OPTION_A_SAFE_CHECKPOINT_REPORT.md,PHASE_P2A_R1_CLAUDE_ARCHITECTURAL_RECOVERY_REPORT.md}` (`3`)
2. **P2B & P2B-R1 Local Media / Iteration / Recovery Evidence (`698`):**
   - `docs/shadow-gallery/evidence/` (`227` PNGs/WebMs/capture JSONs)
   - `docs/shadow-gallery/r1/evidence/` (`390` PNGs/WebMs/capture JSONs)
   - `docs/shadow-gallery/r1/iter/` (`34` PNGs/capture JSONs)
   - `docs/shadow-gallery/verification/recovery/` (`23` files: `22` PNGs + `verification.json`)
   - `docs/shadow-gallery/r1/verification/recovery/` (`23` files: `22` PNGs + `verification.json`)
   - `docs/shadow-gallery/r1/verification/mobile-capture-fault-first-attempt.png` (`1` diagnostic PNG)

---

## 7. NON-BLOCKING DEFERRED ITEMS

1. **Sibling Texture Disposal Across Independent Loaders:** `loadEclipse(signal)` and `TextureLoader().loadAsync(LIGHTMAP)` in `components/astra/scene.ts` are not wrapped with per-promise disposal if a sibling rejects without aborting; zero GPU memory leaks exist because `release()` destroys the WebGL context prior to upload.
2. **Synchronous Parse/Compile Release Boundary:** Aborting during synchronous `GLTFLoader().parseAsync()` or `compileAsync()` finishes that step before `signal.throwIfAborted()` (`47 ms` prod / `~3.1 s` dev), then disposes cleanly.
3. **Prettier Warnings (`5` generated/doc files):** `shadow-gallery-inventory.json` and 4 markdown reports/handoffs trigger `prettier --check` warnings. Optional non-blocking formatting can be applied to the 4 markdown docs prior to commit (no code files affected).
4. **Hardware & Cross-Browser Matrix:** Physical mobile hardware, Safari, Firefox, and manual screen-reader passes remain deferred to a dedicated compatibility milestone.
5. **P3A Dependencies:** Freight live-lit placeholder brightness and static hall probe parallax (`env` `1.25`) belong to P3A / future exhibit refinement.
6. **External Background Servers:** Earlier-session Next.js processes (`3295`, `3296`, `3297`) were left running untouched; they do not affect Git state or build output.

---

## 8. RECOMMENDED SAFE CHECKPOINT & MAIN INTEGRATION PROCEDURE

Execute only after owner confirmation of this audit:

1. **Pre-stage check:** Verify `git rev-parse --abbrev-ref HEAD` is `feature/museum-p2b-shadow-gallery`, `HEAD` == `6b16c40917b6e81bf2d6a0aa12b7a8e41fef1e97`, and `git diff --cached` is empty.
2. **Stage strictly the 58 manifest files** (never `git add .`):
   - `git add -- components/astra/scene.ts components/astra/gallery.ts docs/astra/verify_geometry.py tests/unit/gallery-loader.test.ts assets-source/shadow-gallery/ public/museum/shadow-gallery/ docs/handoffs/PHASE_P2B_SHADOW_GALLERY_HANDOFF.md docs/reports/PHASE_P2A_FORMAL_CLOSURE_2026-11-20.md docs/reports/PHASE_P2B_SHADOW_GALLERY_ARCHITECTURAL_PRODUCTION_REPORT.md docs/reports/PHASE_P2B_R1_SHADOW_GALLERY_FINAL_ART_REFINEMENT_REPORT.md docs/reports/PHASE_P2B_R1_GEMINI_INDEPENDENT_INTEGRATION_AUDIT.md docs/shadow-gallery/*.py docs/shadow-gallery/*.mjs docs/shadow-gallery/verification/*.json docs/shadow-gallery/r1/verification/*.json docs/shadow-gallery/r1/verification/*.txt`
3. **Verify `git diff --cached --stat`** shows exactly those 58 files, zero PNGs/WebMs, zero `owner-untracked-before` files, and zero protected files.
4. **Create the feature checkpoint commit** on `feature/museum-p2b-shadow-gallery` (e.g., `feat(museum): integrate P2B-R1 Shadow Gallery architecture`).
5. **Switch & integrate cleanly into local `main`:**
   - `git switch main` (safe since all `1,331` remaining untracked files are untracked-not-conflicting and `git status` has no staged/modified tracked diffs)
   - `git merge --no-ff feature/museum-p2b-shadow-gallery -m "merge: P2B-R1 Shadow Gallery"`
6. **Post-merge verification:** Re-run `python -I docs/shadow-gallery/verify_r1.py <scratch.json>`, `npm run typecheck`, `npm test`, and `npm run build`, and confirm `633/633` owner files and `16/16` protected/Option A hashes remain unchanged. Do **not** push or deploy unless separately authorized.
