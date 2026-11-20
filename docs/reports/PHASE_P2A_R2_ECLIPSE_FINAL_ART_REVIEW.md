# Phase P2A-R2 — The Eclipse: final art review and exterior sightline reconciliation

Date 2026-11-20 (+07:00). Agent: Claude Code (Opus 5.5). Branch `feature/museum-p2a-eclipse`. **Uncommitted; owner decisions required (§14).**

## Summary

- **Gate:** the R1 gate has been refined into a carved stone threshold. The luminous oxide ring is gone; the oxide now sits in a rebate of radial voussoirs, framed by a chamfered arris, a bronze lip and a deep concealed light joint. A floor slot grazes the gate face.
- **Soffit:** close-range joints are quieter.
- **Two gate options are built, baked and verified**, sharing the R1 room:
  - **Option A — R1 refined:** the circular aperture. This is my recommendation.
  - **Option B — sightline priority:** a round-headed arch with shallower linings.
- **Doorway sightline:** neither option restores the approved deep Gallery view through the doorway.
  - The ray measurement in §4 shows that **the accepted R1 hall itself**, with no gate at all, hides about a third of the approved Gallery view from the court.
  - Full restoration would mean removing the compression the owner accepted.
  - Option B recovers about a quarter of the view R1 lost; Option A keeps R1's sightline.
  - Either way the doorway glimpse changes, so this remains an owner decision. I do not claim Exterior pixel identity.
- **Unchanged:** all protected assets and the camera; every exterior pixel outside the doorway; the Gallery key and all later chapters.
- **Continuity:** no geometry toggles, and no pops in forward or reverse travel.

## 1. Starting state

| Item | Actual |
|---|---|
| Branch / HEAD | `feature/museum-p2a-eclipse` / `6aa05c944fac49f30b8c6dbc3d1880f5b068d47f`; only worktree; nothing staged |
| Tracked modifications | `components/astra/scene.ts` (+32/−5), `docs/astra/verify_geometry.py` (+15/−4); both from R1 and unchanged in R2 |
| Untracked | R1 Eclipse source, runtime assets, `docs/eclipse-r1/`; Codex P2A files (unreferenced); 184 pre-existing owner files |
| Stray folder | an untracked folder named after the R1 capture shot list held 282 R1 sweep frames. My R1 evidence script had written them there by mistake (PowerShell variables are case-insensitive). I moved it into the R1 checkpoint below; nothing was deleted |
| Other processes | another agent's `next dev` server on port 3295 from this repository, left running. I used it read-only for one iteration capture |

## 2. R1 preservation checkpoint

`_billy_museum_checkpoints\P2A_R1_PRE_R2_20261120_094412\` (outside Git), created before any change:
- **`files/`:** 208 files, 144.9 MB. This includes the Eclipse source and blend, runtime assets, `eclipse.ts`, `scene.ts`, `verify_geometry.py`, the R1 report, and the tools, evidence and verification in `docs/eclipse-r1/`.
- **`r1-vs-HEAD.patch`:** the full tracked diff.
- **`integrity-manifest.json`:** the Git state and the protected hashes.
- **`SHA256SUMS.txt`:** `sha256sum -c` all OK.
- **`r1-sweep-frames/`:** the relocated sweep frames.

## 3. Exact changed files in R2

| File | Change |
|---|---|
| `assets-source/eclipse/author_eclipse_r1.py` | `variant=` argument; R2 gate (profile-based circle or arch, chamfer, voussoir rebate, bronze lip, stone reveal, deep light joint, graze slot); per-variant outputs |
| `assets-source/eclipse/eclipse-r1.json` | v2: `variant` (served option, currently `"a"`), `variants` (a, b), corona and graze levels, runtime base path |
| `components/astra/eclipse.ts` | loads `/museum/eclipse/<variant>/`; maps `EC_Graze`; quieter joints on horizontal stone faces (soffit and lintel) |
| `docs/eclipse-r1/compare.py` | configurable headers; aspect-correct panels |
| **New** `assets-source/eclipse/eclipse-r2-a.blend`, `eclipse-r2-b.blend` (+ inventories) | editable Eclipse-only source per option |
| **New** `public/museum/eclipse/a/`, `public/museum/eclipse/b/` | per-option GLB and two lightmaps |
| **New** `docs/eclipse-r2/` | `sightline.py`, `sightline_rays.py`, `evidence/`, `verification/` |
| **New** this report | |

**Not changed in R2:** `scene.ts`, the journey and camera data, all protected assets, the Gallery and the other chapters.

**Superseded but still present:** R1's runtime files (`public/museum/eclipse/eclipse.glb` and its two JPGs) and `eclipse-r1.blend`. The runtime no longer loads them. The R1 row of the ray analysis uses them, and they are preserved in the checkpoint. They should not be part of a final commit.

## 4. Exterior sightline analysis

**Pixel view** (`verification/sightline.json`; crops in `evidence/comparisons/00-exterior-doorway-crops.png`). For every option, **0 pixels change outside the doorway**. Inside it, the share of pixels still within 8/255 of the approved frame is:

| Frame | R1 | Option A | Option B |
|---|---|---|---|
| Desktop Arrival | 47.7% | 47.7% | 51.0% |
| Desktop clean view | 47.6% | 47.6% | 51.0% |
| Courtyard Approach | 40.3% | 40.4% | 44.8% |
| Mobile 390 Arrival | 43.9% | 43.4% | 47.3% |
| Mobile 360 Arrival | 44.5% | 44.1% | 48.0% |

Changed pixels in the desktop Arrival: R1 7,146, A 7,147, B 6,688, against 0 in the approved frame. The pixel metric also counts relit room surfaces, so it understates the difference between options.

**Geometric view** (`docs/eclipse-r2/sightline_rays.py` → `verification/sightline-rays.json`).
- **Method:** rays from each approved eye through a 120 × 60 grid on the passage mouth, with the protected scene opened read-only.
- **Measure:** the share of the doorway through which the **Gallery** is still visible, independent of lighting. In brackets: that share as a fraction of the approved one.

| Configuration | Desktop Arrival | Portrait Arrival | Desktop Approach | Portrait Approach |
|---|---|---|---|---|
| Approved (no Eclipse) | 30.8% | 51.9% | 25.0% | 32.5% |
| R1 | 12.4% (40%) | 15.8% (30%) | 8.1% (32%) | 9.9% (30%) |
| **Option A** | 12.5% (41%) | 15.9% (31%) | 8.2% (33%) | 10.0% (31%) |
| **Option B** | 14.4% (47%) | 19.6% (38%) | 9.8% (39%) | 12.1% (37%) |
| Diagnostic: R1 hall, gate removed | 22.7% (74%) | 35.0% (67%) | 16.7% (67%) | 22.2% (68%) |

**Demonstrated constraint.** The approved Arrival eyes look almost straight down the passage from 60–70 m away.
- **The hall costs about a third on its own.** The accepted hall (fluted linings, low soffit, lintel) hides 26–33% of the approved Gallery view before any gate is added.
- **The gate costs a further 30–40%.** Any aperture narrower than the hall removes another share; the round-headed arch (B) loses less than the circle (A).
- **Only removing the room restores the view.** That would mean removing the Eclipse room, or making it invisible from the court, which would be a visibility trick.
- **No physically coherent gate does better without giving up the R1 compression.** I found no such option and did not fake one.

## 5. Option A and Option B (real Chrome frames)

Sheets in `docs/eclipse-r2/evidence/comparisons/`:

| Sheet | Frames shown |
|---|---|
| `01-exterior-desktop.png` | Arrival, clean view, Approach |
| `02-exterior-mobile.png` | 390 and 360 Arrival |
| `03-eclipse-compression.png` | p 0.27, 0.30, 0.33 |
| `04-eclipse-gate-and-reveal.png` | p 0.36, 0.40, 0.43 (Gallery reveal) |
| `05-mobile-eclipse.png` | mobile EN/VI |

Columns: approved pre-P2A | R1 | Option A | Option B. Raw frames are in `evidence/option-a/` and `evidence/option-b/`.

| | Option A — R1 refined | Option B — sightline priority |
|---|---|---|
| Form | circle r 2.3 m (centre 2.2), carved rebate to 2.55 m | round-headed arch r 2.55 m on 1.95 m jambs, rebate to 2.8 m |
| Hall linings | x ±4.2 (as R1) | x ±4.6 (shallower) |
| Walk-through width at floor | about 1.3 m (moon gate) | 5.1 m |
| Eclipse identity | strong: a disc of light in dark stone | weaker: reads as a classical arched doorway |
| Compression | as R1 | slightly reduced (9.2 m hall width) |
| Doorway Gallery visibility (rays) | about R1 | +1.6–3.7 points absolute over A (+6–7 points of the approved view) |
| Clearance (min) | 1.048 m (gate, p 0.4165) | 1.074 m (soffit edge, p 0.3965) |

## 6. Architectural gate improvements (both options)

Profile-driven geometry, so circle and arch share the same detailing:
1. **Chamfered arris** (50 mm) where the cut meets the gate face.
2. **Carved rebate**, 200 mm wide and 200 mm deep, built from **radial voussoirs** in matte oxide stone: 24 on the circle; 18 arch voussoirs plus 6 jamb blocks on the arch. They have 24 mm joints and stand 40 mm proud of a joint bed. The oxide is now a structural material that catches light on its arrises, not a lit ring.
3. **Bronze lip** at the inner edge of the rebate.
4. **Stone reveal** through the 1 m wall, replacing the oxide reveal. It carries a **deep concealed light joint** (70 mm wide, 160 mm deep, source set back): a fine warm line, with its glow on the joint's walls.
5. **Floor graze slot** at the foot of the gate face, with a bronze walking sill across the opening, so the face reads from the bottom up.
6. **Light balance:**
   - The corona's strength drops from 28 to 16, and its runtime colour moves from saturated orange to warm-neutral.
   - The new graze is set at 14.
   - Layer B's p99 irradiance falls from 23.5 to about 18. The opening stays the brightest element; the stone mass stays dark.

## 7. Lighting and material refinements

- **Light layers:** the room light (coves, seam, floor lines), the daylight bake, the wake curve and the Eclipse exposure dip are unchanged from R1.
- **Bakes:** new 1024² lightmaps per option (3 passes, 256 samples, about 4 min each; clipping at most 0.6% of texels per layer).
- **Materials:** the bounce albedos are unchanged.

## 8. Soffit refinement (justified by R1 evidence)

- **Problem:** R1's close-range frames (mobile 390 at p 0.30) showed heavy joint lines on the lintel and soffit. The cause was that horizontal faces used the shader's default full-strength joints (`floor.w = 1`).
- **Fix:** I set horizontal joint strength to 0.30 (`EC_Stone`) and 0.25 (`EC_Shadow`). This is runtime only, with no geometry change; form and clearance are unchanged.
- **Result:** `05-mobile-eclipse.png` row 1 shows the softer joints.

## 9. Continuous motion verification (served Option A, production build)

| Check | Result |
|---|---|
| Frames at p 0.214/0.216, 0.379/0.381, 0.464/0.466 | continuous; the room is present on both sides (`evidence/option-a/eclipse/` and `option-b/eclipse/`) |
| Dense sweep, desktop and 390×844 (Δp 0.002, 0.20–0.48, 141 frames each) | only the known 0.478/0.480 flag, a ratio artefact as the camera settles on the p 0.47 key, also present in the original; no other step above 1.5× its neighbours |
| `eclipse-1440x900-en-forward-reverse.webm` | p 0.118 → 0.492 → 0.118 in one unedited take (Courtyard → Eclipse → Gallery → Eclipse → Courtyard); rAF intervals p50 4.2 ms, p95 4.3, max 8.4; 0 page errors |
| `eclipse-390x844-vi-forward-reverse.webm` | p 0.119 → 0.491 → 0.119; max 8.3 ms; 0 page errors |
| Build consistency | the served build's p 0.36 frame is pixel-identical to the Option A evidence frame |

Input was native automated wheel events after one seek to the courtyard, not manual scrolling. Intervals were measured on this desktop GPU, not on phones.

## 10. Engineering checks (final build serves Option A)

| Check | Result |
|---|---|
| TypeScript / ESLint / Prettier (changed files) | PASS / PASS, 0 errors (1 pre-existing warning in Codex's untracked file) / PASS |
| Unit tests | 25/25 |
| Production build (Next 16.4.6) | PASS on first attempt for A, for B, and for the final A build |
| Museum recovery harness: 7 chapters, interactions, keyboard, lifecycle, mobile EN/VI, reduced motion, no-JS, no-WebGL, asset failure, context loss | 24/24; 0 page errors; 0 axe violations in 5 sampled states |
| Phase 1.4 / Professional Archive | 28/28 |
| Feature flag | museum 200 with the flag on; 404 for `/en` and `/vi` with it off; `/en/work` 200 |
| Camera clearance (Blender BVH: protected scene plus the option's baked GLB; runtime near 0.3 m; 2,001 poses per profile) | A **PASS** (1.048 / 1.053 / 1.054 m); B **PASS** (1.079 / 1.074 / 1.074 m); eye height ≥ 1.54 m; 0 path collisions for both |
| Unchanged chapters | Gallery key p 0.47 desktop: pixel-identical to the original for both options. Rear diagnostic: identical |

Notes:
- The verifier's zone label "circular aperture" is generic; for B it refers to the arch.
- The sampled poses plus inter-sample ray casts are not a swept-volume proof.

**Performance compared with R1** (Chrome 157, single runs; draw calls / triangles):

| | R1 | Option A | Option B |
|---|---|---|---|
| p 0.30 | 139 / 232,712 | 140 / 239,624 | 140 / 239,628 |
| p 0.36 | 138 / 232,688 | 139 / 239,600 | 139 / 239,604 |
| p 0.47 | 123 / 225,568 | 123 / 228,928 | 123 / 228,928 |
| Geometries / textures | 70 / 25 | 71 / 25 | 71 / 25 |
| Eclipse download | 347 KB | 496 KB (GLB 286 KB) | 477 KB |
| Cold readiness / compile | 2,007 / 1,551 ms | 2,255 / 1,789 ms | 2,191 / 1,723 ms |

## 11. Protected asset integrity

- **Protected assets:** all 8 match their pre-P2A SHA-256 values (`verification/protected-assets-after.json`). These are `light-court.blend`, `author_light_court.py`, `light-court.json`, `journey.json`, `light-court-leaves.png`, `museum.blend`, `light-court.glb` and `light-court-lightmap.jpg`.
- **Owner files:** all 184 pre-existing owner files are unchanged.
- **How the protected scene was used:** both bakes and both verifier runs opened `light-court.blend` read-only and never saved it.

## 12. Remaining artistic trade-offs

- **Doorway glimpse:** the Arrival and Approach doorway glimpse differs from the approved frames under every option. This is a consequence of the accepted R1 hall (§4).
- **Gate face:** the hall face of the gate is better articulated at its edge and base but remains a broad plane above the aperture. Further relief would add geometry for little gain at the viewing distances used.
- **Option A walking width:** a moon gate about 1.3 m wide at floor level is deliberate, but it is narrow for a public museum route if read literally.
- **Option B identity:** the arch is more conventional and less "Eclipse".
- **Not tested:** physical mobile hardware.

## 13. Recommended final option

**Option A — R1 refined.**
- It keeps the circular "eclipse" identity the owner accepted as the design direction.
- The carved rebate, stone reveal and concealed joint remove the sci-fi reading, and its Arrival doorway glimpse matches R1.
- Option B buys a modest gain from the courtyard (about +6–7 points of the approved Gallery view) at the cost of identity and some compression.

If the owner rates the Exterior glimpse above the Eclipse motif, choose B: set `"variant": "b"` in `eclipse-r1.json` and rebuild; both are fully baked and verified.

## 14. Owner decisions still required

1. **Accept or reject the doorway glimpse change** in the Arrival and Approach frames (`00-exterior-doorway-crops.png`, `01`, `02`). It cannot be avoided without removing the accepted hall.
2. **Choose Option A or Option B.** The repository currently serves A.
3. **Approve a checkpoint commit.** It would contain:
   - `scene.ts`, `verify_geometry.py`, `eclipse.ts`;
   - `assets-source/eclipse/` (author script, JSON, the chosen option's blend and inventory);
   - `public/museum/eclipse/<chosen>/`;
   - the R2 tools and this report.

   It would exclude the Codex P2A files, R1's superseded runtime files and blend, the unchosen option and the bulky evidence folders.
4. **Optional:** delete the superseded R1 runtime files and the unreferenced Codex P2A files. They are preserved in the checkpoints, and nothing has been deleted.

**Review package** (outside Git): see the final message for the path. It contains this report, the sheets, the key frames for both options, the recordings, the receipts, the source and the runtime assets, with SHA-256 checksums.

## Final Git state

- Branch `feature/museum-p2a-eclipse`, HEAD `6aa05c9`; nothing staged or committed.
- No merge, push, deploy, reset, clean, stash or new worktree.
- Tracked modifications: `components/astra/scene.ts`, `docs/astra/verify_geometry.py`. Everything else is untracked as listed in §3.
