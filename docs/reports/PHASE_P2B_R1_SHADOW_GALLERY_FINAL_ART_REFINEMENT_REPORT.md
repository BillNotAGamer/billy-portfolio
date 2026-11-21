# P2B-R1: The Shadow Gallery, final art refinement and runtime integrity

Status: `P2B_R1_ARTISTIC_REVIEW_READY` (owner artistic acceptance not given)
Date: 2026-11-21
Agent: Claude Opus 5.5 (Claude Code, VS Code extension)
Branch: `feature/museum-p2b-shadow-gallery`, HEAD `6b16c40917b6e81bf2d6a0aa12b7a8e41fef1e97` (unchanged; nothing committed)

---

## A. Executive summary

R1 refines the uncommitted P2B Gallery without redesigning it.

1. **Doorway.** The near-black disc seen through the gate from the court came from the far end of the hall: the travertine Maker niche, lit only by the electric wash, which is off at p 0. The niche head is now a daylight laylight fed by a light well behind the end wall. It is constant daylight in lightmap layer A. From the court, the disc now shows a softly lit far wall behind Hospitality and the Maker bench. Most of the hall stays dark. All doorway changes stay inside the approved aperture; see §E and §K.
2. **Corona.** The band was a smooth, mottled drum, and its evenly lit inner face read as a lampshade. Changes:
   - 36 vertical stone ribs, the hangers that carry the band from the ceiling, with bronze caps;
   - 1.2 m horizontal coursing;
   - a quieter stone tone;
   - the electric crown graze, raised from 40 to 70 and moved clear of the ribs;
   - a daylight roof slot beside it.

   Light now falls down the outer face and models every rib, so the band reads as hung masonry rather than a light fitting.
3. **Composition.**
   - The daylit niche gives the axis a lit destination.
   - The Freight plinth spot was lowered (7000 → 5000 W) to quiet the foreground.
   - The floor's probe reflection was tamed (1.6 → 1.25) after the lit niche mirrored as a glare patch.
   - The Freight placeholder's mass remains a P3A dependency.
4. **Lifecycle.** The Chrome tests confirmed two real defects, both fixed and tested:
   - an asset-contract failure, a mismatched GLB, leaked a live WebGL context, and the host was never marked disposed;
   - navigating away while Gallery lightmaps were pending kept the abandoned mount, and its context, alive for 3.4 s, until the lightmaps arrived.

**Unchanged:** the protected Light Court and Option A files, all 16 matching; the 633 owner files; the Exterior outside the approved doorway (0 changed pixels in every acceptance view); the Eclipse outside its aperture (0 pixels changed by more than 8/255 in 24 frames); camera clearance (identical to P2B); the camera path; the exhibits.

**Cost:**
- draw calls at p 0.47: 144 → 146;
- triangles: +872;
- Gallery download: +170,468 B, to 1,440,597 B.

**Validation:** recovery 24/24, Gallery lifecycle 4/4 + 8/8, unit tests 32/32, Playwright 28/28, build, typecheck and lint.

---

## B. Starting state

The starting state was verified read-only before any edit.

- Branch `feature/museum-p2b-shadow-gallery`; HEAD = `main` = `origin/main` (local ref, not fetched) = `6b16c40`. One worktree; no stash.
- Tracked changes: `M components/astra/scene.ts`, `M docs/astra/verify_geometry.py` (the P2B integration).
- Untracked P2B work: `components/astra/gallery.ts`, `assets-source/shadow-gallery/`, `public/museum/shadow-gallery/`, `docs/shadow-gallery/`, the P2A closure report, the P2B report and the handoff.
- 633 pre-existing owner untracked files.
- `AGENTS.md`, the P2B report, the P2B handoff and the P2A closure report were read.
- Servers left by an earlier session run on ports 3295 (a flag-on `next dev` serving this checkout), 3296 and 3297 (`next start`). None were stopped. Port 3295 was used read-only for iteration, because a second `next dev` cannot start in the same directory. Final evidence came from my own production servers on 3281 (flag on) and 3282 (flag off).

---

## C. Pre-R1 preservation

The checkpoint is at `F:\Coding\Web development\Personal Portfolio\_billy_museum_checkpoints\P2B_PRE_R1_20261121_003845\`. It was created by `docs/shadow-gallery/checkpoint.py` before any P2B file was edited.

| Item | Result |
| --- | --- |
| P2B and tracked files copied (`files/<repo path>`) | 241, read back byte-identical (0 mismatches) |
| Contents | `gallery.ts`, `scene.ts` and `verify_geometry.py` working copies; author script; config; `shadow-gallery.blend`; inventory; `gallery.glb` and both lightmaps; the P2A closure report, P2B report and handoff; P2B tools and verification; P2B baseline captures and final captures (protected, eclipse, gallery, motion, sweeps, masks, comparisons) |
| Git diff | `tracked.diff`, a binary diff against HEAD |
| Manifest | `SHA256SUMS.txt`, 243 entries; `sha256sum -c`: all OK |
| Receipt | `RECEIPT.json`: branch, HEAD, owner reconciliation, protected hashes, restore instructions |
| Owner files | 633/633 match the P2B inventory; 0 changed, 0 missing, 0 new |
| Protected and Option A | 16/16 hashes match |
| Size | 157,135,294 B |
| Left in place, not copied | `docs/shadow-gallery/evidence/iter/` (P2B exploratory frames) |

To restore, copy `files/<path>` back to the repository. `tracked.diff` applies to HEAD with `git apply --binary`. Originals were never moved.

---

## D. Exterior doorway diagnosis

Measured on matched Chrome frames (`evidence/comparisons/01-…`) against the hall's real geometry.

- **What fills the disc.** Rays through the gate cross the Eclipse and the hall and land on the hall's far end, about 96 m from the camera: the 14 m × 9 m travertine Maker niche, the end wall, and the floor in front of them. The Hospitality ribbon and plinth sit in front. The Maker bench is visible on mobile.
- **Why it was black.** P2B lit the niche only with the electric wash, in lightmap layer B. Layer B is scaled by the wake, which is 0 at p ≤ 0.14, so the far wall received no light at all at Arrival. The other candidate causes contributed little:
  - The Gallery materials take diffuse light only from the two baked layers, by design. The legacy point lights and hemisphere light that once lit Astra's beige blockout no longer reach the hall surfaces.
  - The albedos are dark: floor 0.07, walls 0.15.
  - ACES tone mapping crushes these low values.
  - At p 0 the fog is minor: `FogExp2` density 0.0032 over 96 m attenuates by about 9 %.
  - The old pale disc was largely that beige `FogExp2` haze, which never follows `air`. Restoring it would wash out the hall again.
- **What did not help.** `runtime.standby` (P2B) wakes the electric layer uniformly. At 0.4 it barely changed the disc, because the wash contributes weakly to the far wall and lifting it everywhere also lifts the hall's darkness.

---

## E. Doorway reconciliation

| Option | Assessment |
| --- | --- |
| Raise `standby` (electric light never sleeps) | Rejected. Tested in P2B: weak at the far wall, and lifts the hall uniformly. |
| Restore beige fog | Rejected. Fake, and washes out the hall. |
| Emissive panel or backlit wall at the end | Rejected. Unmotivated, and reads as a screen. |
| Full-height daylight slot (niche raised to the ceiling) | Rejected. A Maker backdrop geometry change beyond a lighting refinement, with a severe falloff. |
| **Daylight laylight in the niche head, fed by a light well in the end wall's poché** | **Selected.** |
| Daylight crown slot around the Corona (also R1) | Kept for the Corona (§F). From the court it changes nothing: the Corona is above every sightline through the gate. |

The selected treatment:
- **Geometry.** A 0.25 m stone lip hides the electric wash. Behind it, a 0.6 m-deep well rises above the niche head to a diffuser (`SG_NicheLight`, emission 30), recessed so that no hall viewpoint sees the source. From the hall it reads as a thin lit slot at the top of the niche.
- **Light.** It is daylight, so it is baked into layer A and is constant. The travertine shows a natural top-to-bottom gradient.
- **Electric wash.** Reduced from 24 to 12, because daylight now carries the niche.
- **Iteration.** In iteration 1 the diffuser was 0.15 m deep at emission 40. The top band clipped and dominated the hall. Iteration 2 deepened the well and lowered the emission.

From the court, the disc now holds a dim, warm far wall with the Hospitality ribbon and the Maker bench in silhouette. The approach view gains the lit jamb of the niche and its reflection in the floor. The hero view stays mostly dark behind the ribbon. The Gallery still reads as dark and is not revealed.

Pixels changed by more than 8/255, measured in real Chrome on matched frames (`r1/verification/protected-exterior-vs-approved-p2a.json`, `protected-exterior-vs-p2b.json`). "Inside" is the approved doorway region.

| Frame | R1 vs approved P2A, inside / outside | R1 vs P2B, inside / outside | Max change outside |
| --- | --- | --- | --- |
| Desktop Arrival `hero` | 1,886 / **0** | 63 / 0 | 0 |
| Desktop clean | 1,889 / **0** | 63 / 0 | 0 |
| Courtyard Approach | 8,385 / **0** | 3,109 / 0 | 0 |
| Mobile 390 Arrival | 4,454 / **0** | 4,107 / 0 | 0 |
| Mobile 360 Arrival | 3,905 / **0** | 3,637 / 0 | 0 |
| Mobile 360 VI Arrival | 3,905 / **0** | 3,637 / 0 | 0 (1 level against P2B) |

Honest reading: the change from P2B is clear in the approach view and on mobile (a lit far wall instead of black). It is slight in the desktop hero and clean views, where the ribbon and the dark hall fill most of the visible disc.

The first `mobile` capture of the evidence run was faulty: the page was offset by 16 px and the web fonts were not loaded. It is kept as `r1/verification/mobile-capture-fault-first-attempt.png`. The frame was re-captured, and the clean re-capture is the one used above.

Diagnostic, non-acceptance views (against P2B):
- `diag` and `diag-rear`: 0 changed pixels, so the roof is unchanged by R1;
- `diag-low`: 5,552 pixels, inside the same gate-circle box as P2B's (307–477 × 712–790).

This is a new appearance of the approved doorway. **The owner must decide whether it is acceptable**, alongside the P2B dark disc and the approved P2A pale disc. The evidence is `comparisons/01-doorway-three-way-crops.png` and `02-doorway-three-way-full.png`.

---

## F. Corona architectural refinement

Inspected at p 0.36, 0.40, 0.43, 0.47, 0.53, 0.60, 0.66 and 0.72, using the real camera path.

| Issue (P2B) | Cause | R1 change |
| --- | --- | --- |
| Outer face heavy, flat, and like a lighting fixture | A 4–5 m smooth band. The hall's bounce light is nearly uniform around it, and the crown graze was weak (40) and only electric. | **36 ribs**: one segment wide (about 0.22 m), 0.14 m proud, about 1.8 m apart, running from the lower edge to the ceiling with bronze bottom caps. They read as the hangers that carry the band, which gives it its structural connection. The **crown graze** is raised from 40 to 70 and moved to 0.17 m off the face, clear of the ribs. A **daylight roof slot** (`SG_CrownDay`, emission 24, layer A) runs beside it. |
| Mottling | Low-frequency tone and vein variation, plus bake noise | Tone spread 0.06 → 0.025, vein contrast 0.1 → 0.06, pores 0.2 → 0.1. 1.2 m horizontal coursing (joint 0.5) gives the band masonry scale. Final bake at 384 samples (P2B: 256). |
| Depth between outer face, underside, inner face and laylight | The outer and inner faces were equally soft | The outer face is graded from the top down and striated by the ribs. The underside keeps its bronze soffit and lip. The inner face and the recessed laylight are unchanged, so the layers separate by direction of light, not by brightness alone. |

Preserved:
- the spiral (410°, radii 8.3–9.95 m, lower edge 8.0–12.3 m);
- its relationship with the Eclipse gate;
- the ring beam, laylight and ceiling;
- the camera path, the exhibit positions and the bay rhythm.

Evidence:
- `comparisons/03-corona-detail-crops.png`: P2B against R1 at c-0.43, c-0.47, c-0.53 and d-0.40;
- `04-gallery-establishing-desktop.png`: eight matched clean frames from 0.43 to 1.00;
- `07`/`08`: the Corona seen through the Eclipse gate;
- `09`/`10`: the contact sheets of the continuous recordings.

In every matched frame the band now reads as coursed stone hung on ribs, graded by light from above, instead of a smooth mottled drum. The inner face and laylight still separate cleanly below it.

---

## G. Gallery composition

- **Hierarchy at p 0.47.** The daylit niche now terminates the axis, behind Portal and the Maker. The ribbed Corona crowns the frame. The Freight spot on the plinth was lowered from 7000 to 5000 W, so the foreground tier is less bright.
- **Floor.** The polished floor's probe reflection was lowered from 1.6 to 1.25. The static hall probe has no parallax, so the newly lit niche mirrored at full strength as a glare patch in mid-floor, seen from the Eclipse.
- **Maker niche.** It is lit by daylight and is lighter and calmer. The Maker exhibit, its light, its camera and its interaction are unchanged.
- **P3A dependency, not solved here.** The Freight slab is a protected, live-lit placeholder. It still occupies the left foreground of the protected 0.47 camera, and its brightness comes from the legacy point light at (−8, 8, −29), which the approved Eclipse frames depend on. Fixing it needs the P3A sculpture, or a re-lit exhibit.

---

## H. Asset lifecycle audit

**Inspected:**
- `loadGallery()`;
- `mount()`: the `Promise.all` loading block, `release()`, `dispose()`, the second `try` around compile and probe capture, and the post-mount abort listener;
- `museum.tsx`: AbortController on unmount, `!alive` disposal of a late handle, the `.catch` to fallback;
- `loadEclipse()`, read-only;
- every `throw` in `scene.ts`, `eclipse.ts` and `gallery.ts`.

**Static findings:**
1. `createEclipse` (pre-existing) and `createGallery` (P2B) run after the WebGL context exists but outside every `try`. A material-contract error skips `release()`.
2. `TextureLoader` ignores the AbortSignal. `loadGallery` therefore waited for pending lightmaps even after an abort, and the mount with it.
3. Lightmaps that resolved, or that resolve later, for a failed load were never disposed. Examples: a sibling failed, parsing failed, or the load was aborted after the download.
4. No unhandled-rejection path was found. `Promise.all` subscribes to every member, and the component catches the mount's rejection.

**Chrome tests** (`docs/shadow-gallery/lifecycle-r1.mjs`, real Chrome, Playwright routing). The harness instruments every WebGL context (lost or live), GPU texture create and delete counts, museum images that finish after the mount was abandoned, unhandled rejections, page errors, and the time from navigating away to `data-disposed`. Before the fix (`r1/verification/lifecycle-before-fix.json`) against after (`lifecycle-after-fix.json`, production server):

| Scenario | Before | After |
| --- | --- | --- |
| 1. Abort during the Gallery GLB download | pass; released 987 ms after leaving | pass; released 42 ms after leaving |
| 2. Abort while both lightmaps are pending | **FAIL**: mount and context held 3,411 ms, until the lightmaps arrived | pass; released 44 ms after leaving |
| 3. GLB HTTP 503 while lightmaps load | pass: fallback, disposed, context lost | pass |
| 4. One lightmap 503, the other arrives 2 s later | pass: fallback; the late lightmap arrives and is unowned | pass: the late one is disposed (unit test) |
| 5. Abort as the GLB completes (read and parse) | pass; released after the mount's current parse and compile step (about 3.1 s) | pass; released 47 ms after leaving |
| 6. Mismatched GLB (stale asset, unknown materials) | **FAIL**: live WebGL context left behind; host not disposed | pass: context lost, host disposed |
| 7. Failed mount, then a successful remount | pass | pass |
| 8. Three remount rounds, including one abandoned mid-load | pass: counts stable; all earlier contexts lost | pass |
| Unhandled rejections or page errors, all scenarios | 0 | 0 |

**Environment note.** The before run used the flag-on dev server on 3295, because the code had not yet been fixed when it was available. The after run is from my production server on 3281. The same suite was also run on the dev server after the fix (`lifecycle-after-fix-dev.json`): all 8 passed, with scenario 1 at 127 ms, scenario 2 at 114 ms and scenario 5 at 3,123 ms. So the fix explains the improvements in scenarios 1, 2 and 6. Scenario 5's faster production time comes from faster production parsing and compiling, not from the fix.

**Fixes:**
- **`scene.ts`** (+12 lines): a `built()` wrapper runs `createEclipse` and `createGallery` and calls `release()` before rethrowing. This fixes the Eclipse case too without editing the protected `eclipse.ts`.
- **`gallery.ts` `loadGallery()`:**
  - It races the loads against the AbortSignal (a pre-handled rejection), so an abort settles at once.
  - It checks the abort again after GLTF parsing, so it never resolves stale.
  - On any failure it disposes both lightmaps, now or whenever they arrive. Disposal is single, because the scene registers the lightmaps only after a successful load.
  - The public contract is unchanged.
  - The JSON import became relative so the module loads under Vitest.

**Unit test.** `tests/unit/gallery-loader.test.ts` covers seven deterministic cases: success; abort during the GLB; abort with lightmaps pending; one lightmap failing; HTTP 503; parse failure; abort during parsing. Each asserts rejection, no stale resolution, and exactly-once disposal. Result: 7/7.

**Not changed, and why:**
- **Late textures are not a GPU leak.** Textures from the protected `loadEclipse()` or the Light Court lightmap that arrive after a scene-level failure are never registered. But they are also never uploaded: upload happens only on render. Every failure path force-loses the context, which the tests verify. Their CPU image memory is unreachable and garbage-collected.
- **The approximately 3 s release in scenario 5 is pre-existing.** An abandoned mount finishes its current non-cancellable parse or compile step before its next abort check. This is deterministic and releases correctly.

---

## I. Blender and runtime implementation

| File | Change in R1 |
| --- | --- |
| `assets-source/shadow-gallery/author_shadow_gallery.py` | Corona ribs with bronze caps; crown slot clears the ribs; daylight crown slot (`SG_CrownDay`); niche lip, light well and daylight laylight (`SG_NicheLight`), both in layer A; docstring |
| `assets-source/shadow-gallery/shadow-gallery.json` | `corona.ribs`, `niche.lip` and `niche.well`, `glow.nicheLaylight` 30, `glow.crownDaylight` 24, crown 40 → 70, wash 24 → 12, Freight accent 7000 → 5000 W |
| `assets-source/shadow-gallery/shadow-gallery.blend`, `shadow-gallery-inventory.json` | Regenerated by the final bake |
| `public/museum/shadow-gallery/gallery.glb`, `gallery-daylight.jpg`, `gallery-light.jpg` | Regenerated (2048 px, 384 samples) |
| `components/astra/gallery.ts` | `loadGallery()` lifecycle fix; two new constant daylight glow materials; Corona stone parameters; floor reflection 1.6 → 1.25; relative JSON import |
| `components/astra/scene.ts` | `built()` releases the context when a chapter asset breaks its contract (+12 lines on top of P2B) |
| `tests/unit/gallery-loader.test.ts` | New: 7 lifecycle cases |
| `docs/shadow-gallery/checkpoint.py`, `lifecycle-r1.mjs`, `compare3.py`, `verify_r1.py` | New tools |
| `docs/shadow-gallery/r1/` | Verification JSON (committable) and evidence (local only) |

Not touched: `eclipse.ts`, `journey.json`, every protected Light Court file, every Option A file, the exhibits, the P1A mobile camera, and the P1B glass and bloom.

Final bake: `blender -b --factory-startup --python assets-source/shadow-gallery/author_shadow_gallery.py -- bake=1 lm=2048 samples=384`. The log is in `r1/verification/final-bake-log.txt`. The protected `light-court.blend` is opened read-only and never saved. Eclipse A is imported as an occluder. The outputs are the GLB, both lightmaps, `shadow-gallery.blend` (Gallery datablocks only) and the inventory.

| Runtime asset | P2B bytes | R1 bytes | R1 SHA-256 |
| --- | --- | --- | --- |
| `gallery.glb` | 550,028 | 594,252 | `29fa9e3f…16821f1` |
| `gallery-daylight.jpg` | 299,689 | 412,597 | `a12a29e3…5e92e79c3` |
| `gallery-light.jpg` | 420,412 | 433,748 | `97325532…78fbddaa7` |
| Total | 1,270,129 | 1,440,597 | +170,468 B (+13.4 %) |

Static mesh:
- `SG_Static`: 6,802 vertices and 5,072 faces before lightmap UV seams;
- `SG_Glow`: 3,299 vertices and 1,974 faces;
- `SG_Shell`: 1 face.

Bake statistics:
- layer A: mean irradiance 0.430, p99 5.99, clipped 0.69 % of texels;
- layer B: mean 0.814, p99 13.57, clipped 1.09 % (iteration 3 at 96 samples: 1.75 %).

Closure (`r1/verification/integrity-and-closure.json`):
- the GLB holds 24 materials, all mapped in `gallery.ts`, identical to the inventory;
- 0 embedded images and no external texture references; the two lightmaps are the only dependencies, and both are present.

Iteration history, all in `r1/iter/`, local:
- it1: 1024 px, 64 samples;
- it2: deeper well, lower niche light;
- it3: daylight crown slot;
- final: 2048 px, 384 samples, about 19 minutes on the RTX 3070 Ti Laptop (OptiX).

---

## J. Visual acceptance evidence

All frames are unedited Chrome 157.0.8103.79 captures from the production build, 1440×900 at DPR 1, or mobile emulation at DPR 2. Paths are under `docs/shadow-gallery/r1/evidence/`.

| Sheet (`comparisons/`) | Content |
| --- | --- |
| `01-doorway-three-way-crops.png` | Approved P2A → P2B → R1, enlarged doorway crops: hero, clean, approach, mobile 390, 360, 360 VI |
| `02-doorway-three-way-full.png` | The same, full frames: hero, approach, 360 VI |
| `03-corona-detail-crops.png` | Corona crops, P2B against R1 |
| `04-gallery-establishing-desktop.png` | Clean frames at 0.43, 0.47, 0.53, 0.60, 0.66, 0.72, 0.84 and 1.00 |
| `05-gallery-ui-frames.png` | UI frames at 0.47, 0.66 and 0.84 |
| `06-gallery-mobile.png` | 390 EN at 0.47, 0.60, 0.72 and 0.84; 360 VI at 0.47 and 0.60 |
| `07-eclipse-three-way.png` | Approved Option A → P2B → R1 at 0.30, 0.33, 0.36, 0.379, 0.40 and 0.43 |
| `08-eclipse-mobile-three-way.png` | The same on 390 and 360 VI |
| `09`/`10` recording contact sheets | Desktop EN and 390 VI |
| `11-concept-correspondence.png` | Concept, P2B 0.47, R1 0.47, and R1 from the Eclipse |

Raw frames are in `protected/`, `eclipse/` (24), `gallery/` (32), `sweep-desktop/` and `sweep-m390-vi/` (131 each), with masks in `masks/`.

**Continuous motion** (`motion/*.webm`). Each is one unedited take with native wheel input: Eclipse (0.30) → Gallery → Freight approach (0.64) → Gallery → Eclipse.

| Take | Range | Frame interval (R1) | P2B | Page errors |
| --- | --- | --- | --- | --- |
| 1440×900 EN | 0.298–0.644 | p50 4.2, p95 4.3, max 8.3 ms | max 8.4 | 0 |
| 390×844 VI | 0.299–0.643 | p50 4.2, p95 4.3, max 12.5 ms | max 12.3 | 0 |

**Continuity sweeps** (Δp 0.002, 0.36 → 0.62, settled frames; `sweep-*.json`):
- desktop: 131 frames, 0 flagged, maximum neighbour ratio 1.23 at the range end (P2B 1.23);
- 390 VI: 131 frames, 0 flagged, maximum 1.35 at the range end (P2B 1.34).

There are no pops and no progress-gated visibility. The only progress-driven element is still the electric wake.

**Concept fidelity** (`11`), within P2B's scope:
- R1 moves toward the concept's overhead band raked by vertical light: the ribs and top-down graze echo the concept's vertical light streaks.
- The lit far wall gives the axis the destination depth the concept shows.
- Still not matched: the concept's luminous, polished, almost metallic band surface, its glass, and its overall brightness. The exhibits remain placeholders and are not judged here.

---

## K. Protected baseline verification

**Bytes** (`r1/verification/integrity-and-closure.json`):
- 16/16 protected Light Court and approved Option A hashes match;
- 633/633 pre-existing owner files are unchanged;
- `journey.json`, `eclipse.ts`, the protected blends and GLBs are untouched; the protected `light-court.blend` was opened read-only for the bake and never saved.

**Exterior.** See §E. Every acceptance view has 0 changed pixels outside the approved doorway when compared with the approved post-P2A baseline. Every change is inside the doorway.

**Eclipse** (`eclipse-vs-approved-option-a.json`, `eclipse-aperture-isolation.json`, `eclipse-aperture-isolation-vs-p2b.json`). 24 frames: 12 desktop from 0.13 to 0.47, plus 6 each on 390 and 360 VI.
- Outside the gate aperture, 0 pixels change by more than 8/255 in every frame, against both the approved Option A and P2B.
- The maximum outside change is ≤ 8: bloom spread from brighter Gallery content seen through the gate, the same character as P2B.
- The gate geometry, stone, soffit and floor are unchanged. No geometry was added near the passage.
- Intended differences seen through the gate: the ribbed and top-lit Corona, the daylit niche, and the floor reflection (`07`, `08`). There are no abrupt lighting changes: the sweeps are 0-flagged.

The `eclipse-vs-approved-option-a.json` regression has no region, so it counts every pixel change as "outside". The aperture isolation is the meaningful metric.

**Geometry and clearance** (`r1/verification/geometry-camera.json`). Same method as P2B: Blender BVH, 2,001 samples per profile, near plane 0.3 m, Eclipse A and Gallery GLBs, legacy dropped. GEOMETRY_PASS, identical to P2B:

| Check | Desktop | 390 | 360 |
| --- | --- | --- | --- |
| Global minimum (approved Eclipse gate) | 1.048 m | 1.053 m | 1.054 m |
| Gallery minimum, p ≥ 0.432 | 1.22 m | 1.19 m | 1.19 m |
| Minimum eye height | 1.715 m | 1.543 m | 1.543 m |
| Path collisions | 0 | 0 | 0 |

---

## L. Performance

Single cold runs on one machine (Chrome 157, RTX 3070 Ti Laptop). These are not physical-mobile measurements and not budgets. Figures come from the scene's `data-metrics` in the matched captures.

| Metric | P2B | R1 |
| --- | --- | --- |
| Desktop p 0.47: draw calls / triangles | 144 / 217,842 | 146 / 218,714 |
| Desktop p 0.60 | 120 / 210,316 | 121 / 211,186 |
| Desktop Arrival p 0 | 165 / 230,920 | 167 / 231,792 |
| Mobile 390 p 0.47 | 123 / 215,674 | 125 / 216,546 |
| Geometries / textures | 92 / 28 | 94 / 28 |
| Gallery download | 1,270,129 B | 1,440,597 B |
| Readiness, desktop (single run) | 2,329 ms | 2,334 ms |
| Readiness, 390 (single run) | 903 ms | 851 ms |
| Recording frame interval p95 | 4.3 ms | 4.3 ms |

- **Draw calls (+2) and geometries (+2):** the two new daylight emitter materials in the glow mesh.
- **Triangles (+872):** the ribs and the niche well.
- **Lightmaps:** the larger daylight JPEG (+113 KB) carries more detail at 384 samples.
- **Readiness:** varies with shader-cache warmth, so no readiness delta is claimed.
- **Disposal:** three remount rounds keep identical counts (P2B suite and R1 scenario 8). Abandoned mounts lose their WebGL context in every scenario.

---

## M. Functional validation

| Command | Result |
| --- | --- |
| `npm run typecheck` | PASS. The first run caught a mock signature type error in the new unit test, which was fixed. |
| `npm run lint` | PASS: 0 errors, 1 pre-existing warning (`docs/eclipse/capture-continuity.mjs`, untracked Codex file) |
| `npm test` | PASS: 5 files, 32/32 (25 existing + 7 new) |
| `npm run build` | PASS: 18/18 pages |
| Prettier on changed code and config | PASS (formatting applied only to the two new files) |
| `docs/astra/verify-recovery.mjs` (3281 on / 3282 off) | PASS 24/24. Covers keyboard navigation, mobile EN/VI, reduced motion, no-JavaScript, no-WebGL, asset failure, context loss, route-exit cleanup and the VI skip link. 0 axe violations in 5 states; 0 page errors. |
| `docs/shadow-gallery/lifecycle.mjs` (P2B suite) | PASS 4/4 |
| `docs/shadow-gallery/lifecycle-r1.mjs` | Before the fix: 6/8, 2 FAIL (§H). After the fix: 8/8 on production, 8/8 on dev. |
| `npx playwright test` (Archive and Phase 1.4) | PASS 28/28 |
| Flag isolation | `/en` and `/vi` museum: 404 flag-off, 200 flag-on; `/en/work` 200 on both |
| Geometry clearance | GEOMETRY_PASS (§K) |
| Sweeps, recordings, regressions | §J, §K |

Not run:
- physical mobile devices;
- Safari and Firefox;
- a manual screen-reader pass.

No database, migration or network-mutating command was run.

---

## N. Artistic self-critique

**Improved:**
- The Corona now reads as built: ribs, coursing, a bronze-capped edge, and light falling down its outer face. It reads as structure carried from the ceiling, not a light fitting. This is the largest visible gain.
- The axis has a destination. The daylit niche gives depth from the court, from the Eclipse and inside the hall, and the Maker backdrop is no longer heavy.
- From the Eclipse, the circle-within-circle view now shows the ribbed Corona and the lit far wall: real anticipation.

**Still below intent:**
1. **Doorway.** The gain is real on approach and mobile but slight on the desktop hero and clean views, where the disc stays mostly dark behind the ribbon. Whether this dark glimpse, P2B's black disc, or P2A's pale disc is right is the owner's call.
2. **Niche brightness.** Inside the hall at about 0.53, the niche is the brightest architectural surface and can read as a lit panel. Lower `glow.nicheLaylight` (30) if it competes, at the cost of the doorway glimpse.
3. **Floor reflection.** The static probe still reflects without parallax. At 1.25 the glare is tamed, but the reflection's position is approximate. A box-projected probe is the proper fix and is out of scope.
4. **Corona.** The inner face and laylight are unchanged and still read slightly as a lampshade from directly below. Slight lightmap mottling remains on large dark walls.
5. **Freight.** The live-lit placeholder still dominates the 0.47 foreground (P3A).
6. **Concept.** The luminosity, polish and glass are still not matched.

---

## O. Risk register

| Risk | Type | Status and mitigation |
| --- | --- | --- |
| Owner rejects the new doorway glimpse | Creative | Open. One parameter (`glow.nicheLaylight`, rebake) dims or brightens it. The P2B assets are in the pre-R1 checkpoint. |
| The niche competes with the exhibits in the hall | Creative | Open. Same knob; also `glow.wash`. |
| Probe reflections without parallax | Technical/visual | Open. Tamed (1.25). A box-projected probe is a candidate for a later phase. |
| Late, never-uploaded textures from `loadEclipse()` or the Light Court lightmap after a scene-level failure | Technical | Accepted. No GPU impact, because the context is lost in every failure path (tested). It is fixable only by editing the protected `eclipse.ts`, or by a broader loader change. |
| Abandoned mount finishes its current parse or compile before releasing (about 3 s on dev) | Technical | Accepted. Pre-existing, deterministic, and released correctly. |
| Desktop-only performance evidence | Technical | Open. Physical mobile is untested. |
| Uncommitted work | Process | The pre-R1 checkpoint and the R1 review package exist. Committing needs owner approval. |
| A `next start` server from an earlier session (3296/3297) serves a stale build or public listing | Process | Not touched. Its 404 on the Gallery assets is expected. |

---

## P. Final verdict

**`P2B_R1_ARTISTIC_REVIEW_READY`**

| Gate | Result |
| --- | --- |
| 1. Preservation | PASS: verified checkpoint; 16/16 protected hashes; 633/633 owner files |
| 2. Doorway | Refined, with the evidence above. 0 changed pixels outside the aperture. **The owner must approve the appearance.** |
| 3. Corona | Visibly improved in matched Chrome frames (`03`, `04`, `07`) without changing its form or attachment |
| 4. Runtime | Two confirmed lifecycle defects fixed and tested. No loading, disposal, accessibility or rendering regression. |
| 5. Artistic review | More convincing than P2B on the evidence. **Not owner-accepted.** |

Owner decisions required:
1. the doorway appearance (approved P2A, P2B or R1);
2. artistic acceptance of the R1 Gallery;
3. approval to commit.

Proposed commit content:
- `components/astra/{gallery.ts, scene.ts}`, `docs/astra/verify_geometry.py`;
- `assets-source/shadow-gallery/*`, `public/museum/shadow-gallery/*`;
- `tests/unit/gallery-loader.test.ts`;
- `docs/shadow-gallery/*.{py,mjs}` and the verification JSON;
- the reports and handoff.

Leave out:
- `docs/shadow-gallery/evidence/` and `docs/shadow-gallery/r1/{evidence,iter}/` (local evidence);
- every pre-existing owner file.

No commit, merge, push or deploy was made. P3A was not started.
