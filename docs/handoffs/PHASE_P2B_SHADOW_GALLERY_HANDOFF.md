# Agent handoff — `P2B-SHADOW-GALLERY`

Handoff status: `READY FOR REVIEW`
Prepared at: `2026-11-20T15:30+07:00`

## 1. Responsibility

- **Task identifier:** P2A formal closure, then P2B, The Shadow Gallery
- **Responsible agent and surface/version:** Claude Opus 5.5 (Claude Code, VS Code extension)
- **Reviewer/next agent:** the owner, for artistic review and the doorway decision
- **Repository root and worktree path:** `F:\Coding\Web development\Personal Portfolio\billy-portfolio` (single worktree)
- **Branch:** `feature/museum-p2b-shadow-gallery`, created with `git switch -c` from `main`
- **Starting HEAD / final HEAD:** `6b16c40917b6e81bf2d6a0aa12b7a8e41fef1e97` (unchanged)
- **Commit status:** `uncommitted`

## 2. Initial repository state

`## main`. Tracked files were clean against HEAD. There were 633 untracked owner files (504.4 MB), hashed in `docs/shadow-gallery/verification/owner-untracked-before.json`.

- **Existing owner changes protected:** all 633 untracked files were verified unchanged afterwards.
- **Other active worktrees/branch owners:** none. Servers left by an earlier session on ports 3295–3297 were not touched.
- **Applicable instruction files:** `AGENTS.md`, `docs/ACTIVE_PROJECT_CONTEXT.md` (stale; see the closure report).
- **Actual loading verification:** both files were read in this session.

## 3. Approved scope

- **Objective:** verify P2A closure, then build an original Shadow Gallery hall, light it, stage the three exhibits, and deliver browser evidence.
- **Non-goals:** P3 Signature exhibits; any Exterior, Eclipse or journey change; CMS; commit, merge, push or deploy.
- **Authoritative documents:** the owner brief (P2A formal closure → P2B), `03_shadow_gallery.png` (SHA-256 `2ec229bb…ce67717`).
- **Acceptance gates:** owner visual review.

## 4. Files changed

| Path | Change | Reason |
| --- | --- | --- |
| `components/astra/gallery.ts` | Added | Shadow Gallery runtime module |
| `components/astra/scene.ts` | Modified | Load the Gallery; legacy batching and removal; hall probe; post-gate fog |
| `docs/astra/verify_geometry.py` | Modified | Optional `drop=` argument and Gallery zones (defaults unchanged) |
| `assets-source/shadow-gallery/*` | Added | Authoring script, config, Blender source, inventory |
| `public/museum/shadow-gallery/*` | Added | Runtime GLB and two lightmaps |
| `docs/shadow-gallery/*` | Added | Tools, verification JSON, evidence (evidence stays local) |
| `docs/reports/PHASE_P2A_FORMAL_CLOSURE_2026-11-20.md` | Added | Deliverable A |
| `docs/reports/PHASE_P2B_SHADOW_GALLERY_ARCHITECTURAL_PRODUCTION_REPORT.md` | Added | Deliverable B |

## 5. Implementation summary

See the P2B report, §§A, D and E. Boundaries were preserved:
- no protected file was edited;
- the legacy gallery is removed at runtime by name, after the court probe capture;
- the four legacy point lights are unchanged, because the approved Eclipse frames depend on them;
- the Gallery materials ignore live light.

## 6. Verification

| Command | Result |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS (1 pre-existing warning) |
| `npm test` | PASS 25/25 |
| `npm run build` | PASS |
| `node docs/astra/verify-recovery.mjs` | PASS 24/24, 0 axe violations |
| `node docs/shadow-gallery/lifecycle.mjs` | PASS 4/4 |
| `npx playwright test` | PASS 28/28 |
| `verify_geometry.py` (with Eclipse A and Gallery, legacy dropped) | GEOMETRY_PASS |
| Hash checks (8 protected, 8 Option A, 633 owner files) | all match |

Not run: physical devices, Safari and Firefox, manual screen-reader pass.

## 7. Visual/browser evidence

- **Browser and evidence:** Chrome 157.0.8103.79. Desktop 1440×900, mobile 390×844 EN/VI and 360×800 VI. Frames, comparisons, masks, sweeps and recordings are under `docs/shadow-gallery/evidence/`.
- **Exhibits:** the exhibits remain placeholders (P3). No client media or claims were added.

## 8. Security and performance findings

No server, auth, content or media code was touched. Flag isolation is verified. Performance is covered in report §I.

## 9. Architecture decisions

| Decision | Status | Summary |
| --- | --- | --- |
| P2B-01 | PROPOSED | The Shadow Gallery replaces Astra's legacy gallery blockout at runtime (by name) instead of re-exporting the protected GLB |
| P2B-02 | PROPOSED | Baked-only hall lighting (two layers) plus a local probe; live lights reserved for the exhibits |
| P2B-03 | OWNER DECISION | Exterior doorway disc darkening (report §G.3) |

## 10. Limitations and unresolved issues

See report §§K and L. Owner decisions required:
1. the doorway disc;
2. artistic acceptance;
3. commit approval.

## 11. Exact next-agent instructions

1. `git status --short --branch`, then confirm HEAD is still `6b16c40` and re-hash `docs/shadow-gallery/verification/protected-and-option-a-after.json`.
2. Apply only owner-requested refinements via `assets-source/shadow-gallery/shadow-gallery.json` and `author_shadow_gallery.py`. Rebake with `blender -b --factory-startup --python assets-source/shadow-gallery/author_shadow_gallery.py -- bake=1 lm=2048 samples=256`.
3. Rerun the checks in §6 and `docs/shadow-gallery/regression.py` against `docs/shadow-gallery/evidence/baseline/protected`.

## 11a. P2B-R1 update (2026-11-21)

R1 (final art refinement and lifecycle hardening) is applied on top of this handoff, still uncommitted. The verdict is `P2B_R1_ARTISTIC_REVIEW_READY`. The report is `docs/reports/PHASE_P2B_R1_SHADOW_GALLERY_FINAL_ART_REFINEMENT_REPORT.md`.

- **Pre-R1 state** (restorable): `_billy_museum_checkpoints/P2B_PRE_R1_20261121_003845/`.
- **Changes:** Corona ribs and graze; a daylight crown slot; a daylight laylight in the Maker niche (doorway glimpse); Freight spot 5000 W; floor reflection 1.25; the `loadGallery()` abort and dispose fix; scene `built()` release on asset-contract errors; the new unit test `tests/unit/gallery-loader.test.ts`.
- **Final bake:** `... -- bake=1 lm=2048 samples=384` (about 19 minutes).
- **Next agent:** verify HEAD `6b16c40`, re-hash with `python -I docs/shadow-gallery/verify_r1.py <out.json>`, and rerun `docs/shadow-gallery/lifecycle-r1.mjs`.
- **Owner decisions pending:** the doorway appearance; artistic acceptance; commit approval.

## 12. Final repository state

- **Tracked:** `M components/astra/scene.ts`, `M docs/astra/verify_geometry.py`.
- **New untracked:** `components/astra/gallery.ts`, `assets-source/shadow-gallery/`, `public/museum/shadow-gallery/`, `docs/shadow-gallery/` (including `r1/`), `tests/unit/gallery-loader.test.ts`, the three reports and this handoff, plus the pre-existing owner files.
- **Intended staged files:** none.
- **Commit/push/deploy/merge status:** none.
