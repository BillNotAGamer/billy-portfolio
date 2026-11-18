# Agent handoff — `ASTRA-FULL-3D-MUSEUM-RECOVERY`

Handoff status: `READY FOR REVIEW` (engineering) · artwork **NOT ACCEPTED** — owner inspection required
Prepared at: `2026-11-18T19:57+07:00`

> **Verdict in one paragraph.** Astra's experiment is a working, end-to-end, real-time Three.js museum: exterior → covered threshold → Eclipse → Shadow Gallery → three Signature Exhibits → Maker, driven by native scroll, with EN/VI, keyboard chapters, reduced-motion, no-JS and no-WebGL fallbacks, and clean GPU teardown. Every Astra status claim was checked against files and reproduced independently. **The engineering is complete. The artwork is not.** The geometry is grey-box massing with flat materials, a long way from the approved Light Court Frame 01. Treat it as a working spatial and camera prototype, not a candidate final look.

## 1. Responsibility

- Task identifier: `ASTRA-FULL-3D-MUSEUM-RECOVERY` (continuation of Astra's "full 3D museum" experiment)
- Responsible agent: Claude Code (Opus 5.5), taking over from GPT-6 Astra (Codex), whose usage ran out
- Reviewer/next agent: Owner (Billy), for visual inspection and a go/no-go decision
- Repository root: `F:/Coding/Web development/Personal Portfolio/billy-portfolio` (shared `.git`)
- Worktree path: `F:/Coding/Web development/Personal Portfolio/billy-portfolio-museum-astra`
- Branch: `experiment/astra-full-3d-museum`
- Starting HEAD = Final HEAD: `26115d1385f96acc130c46bbb30e6e7f7e0c51e1` ("chore(museum): establish focused production baseline")
- Commit status: **uncommitted**. All Astra and Claude work is untracked. No commit, push, merge or deploy has been made.

## 2. Initial repository state (recovered, before any Claude edit)

```text
## experiment/astra-full-3d-museum
?? app/(site)/[locale]/museum/
?? assets-source/astra/
?? components/astra/
?? docs/astra/
?? public/museum/astra/
```

- Tracked files modified: **none**. Staged: **none**. Astra changed no existing file; all of its work is additive.
- 141 untracked + 32 git-ignored log files (173 in total) were found under those five directories.
- **Preservation checkpoint:** `../_billy_museum_checkpoints/ASTRA_RECOVERY_20261118_195156/` holds a byte-for-byte copy of all 173 files (`worktree-copy/`), `files.txt`, `SHA256SUMS.txt` (copy hashes verified equal to source) and `GIT_STATE.txt`. It is 71 MB, taken **before** any Claude edit.
- Other worktrees: `billy-portfolio` (main), `.git-worktree/phase0…`, `.git-worktree/phase1…`, `billy-portfolio-museum-2a`, `billy-portfolio-museum-prod`. **None were modified by Claude.** Note that prod and main already carry their own uncommitted changes, which were not inspected or altered.
- Instructions applied: root `AGENTS.md`, `docs/ACTIVE_PROJECT_CONTEXT.md`, `docs/museum-foundation/templates/AGENT_HANDOFF_TEMPLATE.md`.

### Astra timeline reconstructed from file mtimes (2026-11-18)

| Time        | Astra step                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| 17:28       | v1 Blender authoring script, `.blend`, GLB and first Blender render                                                       |
| 19:23–19:30 | v2/v3 authoring; first lint/typecheck/unit/build                                                                          |
| 19:32       | `browser-final` capture, **465** opening draw calls                                                                       |
| 19:35–19:38 | Lighting correction, journey camera JSON, geometry clearance check, normals fix                                           |
| 19:39       | `browser-review`, **97** opening draw calls after material batching in `scene.ts`                                         |
| 19:42–19:44 | Topology check, final `author_museum.py` → `museum.blend` + public GLB; format/lint/typecheck/build ("delivery")          |
| 19:45       | `browser-delivery`: 21/21 checks pass, axe shows 0 violations                                                             |
| 19:46       | Continuous wheel-driven motion recording plus flag-isolation check. **Last Astra write.** No handoff/report was produced. |

## 3. Approved scope

- Objective: preserve and complete Astra's experiment handoff without restarting or redesigning it.
- In scope: audit, preservation, independent re-verification, minimal blocking-defect fixes, evidence, handoff.
- Non-goals: redesign, new modeling, dependency upgrades, merging into `phase-2a/living-museum-production` or `main`, deployment, artistic acceptance.
- Authorities: `docs/ACTIVE_PROJECT_CONTEXT.md` (Light Court Frame 01 is **APPROVED ART ONLY**; Frames 02–04 are **PROPOSED**; D01/Eclipse/Gallery/exhibits are **NOT ACCEPTED**).
- Gate: the owner inspects the running experience.

## 4. Files changed by Claude

| Path                                             | Change   | Reason                                                                                                                                                                                                         |
| ------------------------------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `components/astra/museum.tsx` line 128           | 1 string | **Defect fix.** The Vietnamese skip-link label was corrupted to `"N?i dung d? ?n"` (an encoding loss), so screen-reader and keyboard users on `/vi/museum` got garbage. It now reads `"Đến bộ sưu tập dự án"`. |
| `docs/astra/verify-recovery.mjs`                 | new      | Copy of Astra's `verify-delivery.mjs` with a new output folder and ports, plus 3 checks: VI skip-link text, flag-off `/en/museum` → 404, flag-off `/en/work` → 200.                                            |
| `docs/astra/evidence/claude-recovery/`           | new      | Fresh browser captures + `verification.json` (23 files, 9.9 MB).                                                                                                                                               |
| `docs/astra/verification/claude-recovery/`       | new      | Command logs for lint/typecheck/unit/format/build/browser/Phase 1.4, plus the HTML report.                                                                                                                     |
| `docs/handoffs/ASTRA-FULL-3D-MUSEUM-RECOVERY.md` | new      | This handoff.                                                                                                                                                                                                  |
| `.next/`                                         | rebuilt  | Generated output of the production build (git-ignored).                                                                                                                                                        |

No Astra file was overwritten, moved or deleted. Blender sources, the GLB, all Astra screenshots, the motion recording and the logs are untouched.

## 5. What exists (verified against files and the running browser)

### Functional scenes (route `/{en|vi}/museum`, **only** when `BILLY_ASTRA=1`; otherwise 404, `noindex`)

| #   | Chapter         | Scroll p  | State                                                                                             |
| --- | --------------- | --------- | ------------------------------------------------------------------------------------------------- |
| 1   | The Light Court | 0         | Exterior arrival: curved mineral wing, glazed bridge, red accent wall, ramp, reflecting pool, sky |
| 2   | The Eclipse     | 0.25–0.36 | Covered threshold, then exposure/fog crossfade from warm daylight to dark interior                |
| 3   | Shadow Gallery  | 0.47      | Skylit hall, three plinths, bench, ring light                                                     |
| 4   | Freight         | 0.60      | Stacked-slab monolith; "Reveal the layers" animates the slabs apart (z-offset)                    |
| 5   | Hospitality     | 0.72      | Twin ribbon sculpture; reveal parts the halves                                                    |
| 6   | Client Portal   | 0.84      | Paired panels (bilingual signal); reveal separates them                                           |
| 7   | The Maker       | 1.0       | Bench/table close-up against a lit wall, with a `mailto:` "Start a conversation" call to action   |

Below the stage: the semantic "Collection" (3 project articles → case studies, contact). It works without JS and without WebGL.

### Source assets and locations

| Asset                     | Path                                                                                                         |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Blender authoring (final) | `assets-source/astra/author_museum.py` (writes .blend + GLB + render in one run; Blender 5.3)                |
| Blender source (final)    | `assets-source/astra/museum.blend` (+ `museum.blend1` autosave)                                              |
| Superseded iterations     | `author_museum_v1..v3.py`, `author_museum_before_normal_fix.py`, `museum-v1..v3.blend`, `museum-v1.glb`      |
| Runtime GLB               | `public/museum/astra/museum.glb`: 1.71 MB (600 KB compressed transfer), 248 meshes, SHA-256 `a18d0499…dfdb9` |
| Camera path               | `assets-source/astra/journey.json`: 9 keyed positions/targets, per-interval smoothstep                       |
| Renderer                  | `components/astra/scene.ts`: direct Three.js 0.187 (no new dependencies)                                     |
| UI/editorial overlay      | `components/astra/museum.tsx`, `museum.module.css`                                                           |
| Route                     | `app/(site)/[locale]/museum/page.tsx`                                                                        |
| Inventory/receipts        | `docs/astra/ASSET_INVENTORY.json`, `docs/astra/REFERENCE_RECEIPT.json` (SHA-256 of all 9 references)         |

### Renderer engineering

ACES tone mapping, a PCF soft-shadowed sun, a Sky-derived PMREM environment, procedural mineral bump grain (no external textures), and the static architecture **merged per material** (97 draw calls at the opening, down from 465). Exhibit groups stay separate so they can animate. Render-on-demand stops the RAF loop when settled, pauses when the tab is hidden, and caps DPR at 1.5 (1.25 on mobile). Teardown handles abort-during-load, context loss, asset failure and route exit, disposing geometries, materials, textures, the PMREM target and the shadow map, then forcing context loss.

## 6. Verification (Claude re-ran everything on 2026-11-18)

| Command                                                        | Environment                                                      | Result                  | Evidence/notes                                                                                                                                                                                                              |
| -------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                                                 | PowerShell, Node 24.19, npm 10.8.1                               | PASS                    | `verification/claude-recovery/lint.log`                                                                                                                                                                                     |
| `npm run typecheck`                                            | same                                                             | PASS                    | `typecheck.log`                                                                                                                                                                                                             |
| `npm test` (Vitest)                                            | same                                                             | PASS: 4 files, 25 tests | `unit-powershell.log`                                                                                                                                                                                                       |
| `npm test`                                                     | Git Bash (npm 11.17)                                             | FAIL (environmental)    | `unit.log`. All 4 suites fail at load with `Cannot read properties of undefined (reading 'config')`. Git Bash resolves a different npm/Node shim than the fnm toolchain. Same code passes in PowerShell. Not a code defect. |
| `prettier --check components/astra app/(site)/[locale]/museum` | same                                                             | PASS                    | `format-app-code.log`. Astra's `docs/astra/*.mjs` evidence scripts are **not** Prettier-formatted (6 files); left untouched as Astra evidence.                                                                              |
| `npm run build` (attempt 1)                                    | same                                                             | FAIL (exit 1)           | `build.log`. `SecurityFatalError`: Next.js 16.4.3 has a known advisory. This is the **documented separate release blocker**. Per AGENTS.md no upgrade was run.                                                              |
| `npm run build` (retry)                                        | same                                                             | PASS                    | `build-retry.log`. 18/18 pages; `/[locale]/museum` is dynamic. Astra hit the identical first-attempt stop.                                                                                                                  |
| `node docs/astra/verify-recovery.mjs`                          | Chrome 157, `next start` prod :3281 (flag on) / :3282 (flag off) | **PASS 24/24**          | `evidence/claude-recovery/verification.json`                                                                                                                                                                                |
| axe-core (arrival, gallery, maker, mobile-en, mobile-vi)       | same                                                             | 0 violations            | Sampled states only, not exhaustive                                                                                                                                                                                         |
| `npx playwright test` (Phase 1.4 + portfolio regression)       | flag off, :3220                                                  | PASS: 28/28             | `phase-1-4.log`, `phase-1-4-report/`                                                                                                                                                                                        |

The 24 browser checks are 8 journey frames, 3 exhibit reveal/recompose interactions, keyboard chapter navigation with focus retained, GPU resource disposal on route exit, mobile EN + VI (390×844, no horizontal overflow), reduced-motion discrete stops, no-JS content, no-WebGL fallback, GLB-503 fallback with disposal, WebGL context-loss fallback with disposal, the VI skip-link label, flag-off 404 and Archive 200. No page errors were recorded.

Not run: physical-mobile/GPU-tier testing, Safari/Firefox, screen-reader walkthrough, Lighthouse, and regeneration of the Blender pipeline (it would overwrite Astra's evidence; the pipeline was inspected, not re-executed).

## 7. Visual evidence

All images below are **authentic Chrome captures of the running production build**, unless labelled otherwise.

| Need                              | Claude capture (`docs/astra/evidence/claude-recovery/`)             | Astra capture (`docs/astra/evidence/browser-delivery/`)                                                                                           |
| --------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Exterior Arrival                  | `arrival.png`                                                       | `arrival.png`                                                                                                                                     |
| Entrance / threshold              | `approach.png`                                                      | `approach.png`                                                                                                                                    |
| Eclipse                           | `eclipse.png`                                                       | `eclipse.png`                                                                                                                                     |
| Shadow Gallery                    | `gallery.png`                                                       | `gallery.png`                                                                                                                                     |
| Signature Exhibits                | `freight[-open].png`, `hospitality[-open].png`, `portal[-open].png` | same names                                                                                                                                        |
| Maker / Commission                | `maker.png`                                                         | `maker.png`                                                                                                                                       |
| Mobile EN / VI                    | `mobile-{en,vi}-{arrival,gallery,freight,maker}.png`                | same names                                                                                                                                        |
| Reduced motion / no-JS / no-WebGL | `reduced-motion.png`, `no-javascript.png`, `no-webgl.png`           | same names                                                                                                                                        |
| **Continuous scroll journey**     | not re-recorded (Claude's change is a text label only)              | `docs/astra/evidence/motion/continuous-wheel-journey.webm` (7.7 MB, valid WebM, 100 native wheel events at 1440×900, unedited) + `recording.json` |

Other evidence types, which must not be confused with browser output:

- **Blender Cycles/EEVEE renders** (offline, not runtime): `docs/astra/evidence/blender-arrival*.png`
- **Approved/proposed concept art** (reference only, never runtime): `docs/astra/references/01_exterior_arrival_APPROVED.png` (Frame 01, APPROVED ART ONLY) and `02–04_*_PROPOSED.png`, copied from `_billy_museum_checkpoints/RC1_20261117_213642/active-art/light-court-v1/`, with hashes in `REFERENCE_RECEIPT.json`
- **Historical iterations**: `browser-v1/`, `browser-v2/`, `browser-final/` (465 draw calls), `browser-review/`, `lighting-correction/`

## 8. Performance and security observations

Measured on an RTX 3070 Ti laptop (ANGLE/D3D11), DPR 1, 1440×900. These numbers are not mobile or low-end acceptance.

| Metric                         | Value                                                             |
| ------------------------------ | ----------------------------------------------------------------- |
| Draw calls (arrival → maker)   | 97 → 96 → 95 → 92 → 74 → 53 → 69 → 51                             |
| Triangles                      | 61.1 k (arrival) → 50.8 k (maker)                                 |
| Geometries / textures resident | 50 / 6                                                            |
| GLB                            | 1.71 MB raw, about 600 KB compressed transfer                     |
| Mount → first frame ready      | ≈1.09 s, of which ≈0.74 s is shader `compileAsync`                |
| Long tasks at load             | 302 ms and 725 ms (shader compile/upload)                         |
| Steady-state CPU per frame     | <4 ms max                                                         |
| rAF interval during recording  | p50 4.2 ms, p95 4.3 ms (240 Hz panel; includes recorder overhead) |
| Layout shift                   | ~0.000001                                                         |

The 725 ms long task at load is the main performance item: there is no loading-progress UI beyond the text label. Security is unchanged: the route is server-gated by an env flag, serves `noindex`, adds no API or auth surface, and uses only public fixture content. The Next.js advisory remains the open release blocker.

## 9. Architecture decisions

| Decision ID | Status   | Summary                                                                                             | Evidence/approver             |
| ----------- | -------- | --------------------------------------------------------------------------------------------------- | ----------------------------- |
| ASTRA-01    | PROPOSED | Experimental route `/[locale]/museum` behind `BILLY_ASTRA=1`, separate from `museum-lab`/production | Astra; owner not yet reviewed |
| ASTRA-02    | PROPOSED | Runtime batching: merge immobile architecture per material at load, keep exhibits animatable        | 465 → 97 draw calls           |
| ASTRA-03    | PROPOSED | Procedural Blender authoring script as the single source of `.blend` + GLB + render                 | `author_museum.py`            |

None of these is accepted for production.

## 10. Limitations and unresolved issues

### Artistic deficiencies (documented, deliberately **not** fixed, since a redesign is out of scope)

Compared against the approved Frame 01 (`references/01_exterior_arrival_APPROVED.png`):

1. **Material and lighting fidelity is grey-box.** The approved art has warm, raking golden-hour light, veined travertine, dappled foliage shadows, emissive soffit strips and reflections. The runtime has flat beige/grey Lambert-like surfaces, a pale blue sky and a near-uniform ambient. This is the single largest gap.
2. **Monumentality.** The massing reads as a low-poly model on an endless tiled plane. There is no site context, no landscape, no trees (Blender has one low-poly tree; it is absent from runtime) and no foreground framing elements.
3. **Modeling defect: floor-slab ledges pierce the curved glazing.** They float outside the facade in both the Blender render and the browser (`arrival.png`, right side).
4. **Eclipse/Gallery floor banding.** Horizontal striping is visible on the hall floor at p≈0.36. It is faint before batching (`browser-final/eclipse.png`) and stronger after the lighting correction, which suggests shadow acne or coplanar floor geometry rather than a batching regression.
5. **Eclipse is a fog/exposure crossfade**, not the architectural light-occlusion moment in the approved concept `02_eclipse_architectural_transition.png`.
6. **Signature Exhibits are primitive massing** (slab stack, twin ribbons, panel pair) with simple translate-apart reveals. They are legible but far from "art-directed".
7. **The Maker scene** is a bench close-up against a wall; it is a weak finale compared with `05_the_maker_commission.png`.
8. **Approach framing:** at p≈0.25 the bridge underside fills the top ~30% of the frame and crowds the header.

### Engineering limitations

- Single Chrome/NVIDIA environment only. Mobile was tested by emulation (390×844, DPR 1), not on physical devices.
- No loading progress indicator during the ~1 s shader compile.
- The Bash-vs-PowerShell npm mismatch on this machine breaks Vitest under Git Bash. Use PowerShell or fix the fnm shell setup.
- **Astra's orphaned `next start` servers are still running** (PID 21256 on :3271 and PID 33932 on :3272, started 19:44). Claude's rebuild replaced `.next` underneath them, and :3271 now serves 1 of 9 script chunks as non-200. **Do not use :3271/:3272 for review**; stop them (see §11).
- Unformatted Astra evidence scripts (`docs/astra/*.mjs`).

### Owner decisions required

1. Is this spatial and camera prototype worth carrying forward as the journey skeleton (route, scroll choreography, fallbacks, lifecycle), with the artwork re-done? Or is it reference only?
2. If carried forward: approve a bounded art pass (materials/lighting/landscape for Arrival first, gated on Frame 01) before any exhibit work.
3. Whether and when to address the Next.js 16.4.3 security advisory (separate task).
4. Authorization to commit this experiment to `experiment/astra-full-3d-museum` (recommended, for preservation). Nothing has been committed.

## 11. Local preview instructions (reproducible)

Run these in **PowerShell** (not Git Bash) from the Astra worktree:

```powershell
cd "F:\Coding\Web development\Personal Portfolio\billy-portfolio-museum-astra"

# 0. Stop Astra's stale servers if they are still running (they serve a mismatched build)
Stop-Process -Id 21256, 33932 -ErrorAction SilentlyContinue

# 1. Build (the first attempt stops on the Next.js security advisory; run it a second time)
npm run build
npm run build

# 2. Serve with the experiment flag
$env:BILLY_ASTRA = "1"
npx next start -p 3281 -H 127.0.0.1
```

Open <http://127.0.0.1:3281/en/museum> or <http://127.0.0.1:3281/vi/museum> and scroll; chapter buttons 01–07 are on the right. Without `BILLY_ASTRA=1`, the route returns 404.

Quick dev alternative: `$env:BILLY_ASTRA="1"; npm run dev`, then open `http://localhost:3000/en/museum`.

To re-verify (with servers on :3281 flag-on and :3282 flag-off): `node docs/astra/verify-recovery.mjs`. Note that this rewrites `docs/astra/evidence/claude-recovery/`.

### Next-agent instructions

1. `git -C <astra worktree> status --short --branch`, then compare against `_billy_museum_checkpoints/ASTRA_RECOVERY_20261118_195156/SHA256SUMS.txt`.
2. Wait for the owner's decision (§10). Do not start an art pass, a merge or a commit without it.
3. For any change: lint, typecheck, `npm test` (PowerShell), build ×2, `verify-recovery.mjs` with a **new** output folder, and `npx playwright test`.

## 12. Final repository state

```text
## experiment/astra-full-3d-museum
?? app/(site)/[locale]/museum/
?? assets-source/astra/
?? components/astra/
?? docs/astra/
?? docs/handoffs/ASTRA-FULL-3D-MUSEUM-RECOVERY.md
?? public/museum/astra/
```

- Tracked files changed: none. Staged: none.
- Claude-modified untracked file: `components/astra/museum.tsx` (1 string).
- Claude-added: `docs/astra/verify-recovery.mjs`, `docs/astra/evidence/claude-recovery/`, `docs/astra/verification/claude-recovery/`, this handoff.
- Generated/ignored: `.next/` (rebuilt), `*.log` under `docs/astra/`.
- Commit/push/deploy/merge status: **none performed.** `main` and `billy-portfolio-museum-prod` were not touched.
