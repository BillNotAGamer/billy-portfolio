# Light Court P1A — protected mobile composition and geometry safety

Handoff status: `ACCEPTED BY OWNER AS P1A` — checkpointed locally on `feature/light-court-p1a` (commit `feat(museum): preserve Light Court P1A mobile composition`, parent `caf3132`). Not final D01 acceptance.
Prepared at: `2026-11-18T22:45+07:00`; checkpoint note added `2026-11-18T23:00+07:00`.

> **Checkpoint note.** The owner accepted P1A as the protected mobile-composition and geometry-safety improvement to Light Court V1. It is committed as nine paths: the seven modified files, `docs/astra/verification/light-court-geometry-camera.json` (Prettier-formatted, data unchanged) and this report. Evidence, receipts and the `.blend1` stay untracked in the worktree. Copies with verified SHA-256 sums are in `_billy_museum_checkpoints/LIGHT_COURT_P1A_20261118_225736/` (120 files, 0 mismatches). §10 below shows the state before the commit.

## 1. Source checkpoint and isolation

| Item              | Value                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| Approved baseline | `caf31327c41f7772357ec6b4b48a8a13bed3980d` — THE LIGHT COURT V1, creative development baseline      |
| P1A worktree      | `F:\Coding\Web development\Personal Portfolio\billy-portfolio-museum-light-court-p1a` (new)         |
| P1A branch        | `feature/light-court-p1a`, created at `caf3132`; HEAD still `caf3132`                               |
| Untouched         | `main` (`54a0bd6`), `experiment/astra-full-3d-museum` (`caf3132`), production worktree (`26115d1`)  |
| Git actions       | Worktree/branch creation only. No commit, push, merge or deploy.                                    |
| Dependencies      | None added or upgraded. `node_modules` copied from the Astra worktree (Turbopack rejects junctions) |

## 2. Changed files

| Path                                        | Change                                                                                                                                        |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `assets-source/astra/journey.json`          | New `portrait` block: mobile opening keys 0–1 and per-key FOVs. Desktop keys 0–8 and stops unchanged                                          |
| `components/astra/scene.ts`                 | Reads the `portrait` block instead of hard-coded additive offsets; FOV blends back to 58° by key 2; debug-only `?lcfov=` for `?lcview=` shots |
| `components/astra/museum.module.css`        | Mobile arrival only (`max-width: 799px`, `data-beat="0"`): compact title block set lower, shorter dark gradient                               |
| `assets-source/astra/light-court.blend`     | One change: leaf image path made blend-relative. No geometry regenerated                                                                      |
| `assets-source/astra/author_light_court.py` | Writes the leaf image with a blend-relative path (3 lines)                                                                                    |
| `docs/astra/verify_geometry.py`             | Rewritten to verify `light-court.blend` with the exact runtime camera (see §4)                                                                |
| `docs/astra/capture-light-court.mjs`        | Mobile 360×800, mobile journey and interior shots; `LC_VIEW`/`LC_FOV` overrides                                                               |
| `docs/handoffs/LIGHT-COURT-P1A-…-REPORT.md` | This report (new)                                                                                                                             |

Not changed: `public/museum/astra/light-court.glb`, the lightmap, materials, lighting, post-processing and the desktop camera.

## 3. Mobile art direction

**Problem at `caf3132` (390×844):** the top ~45% was empty sky. The building was a cropped fragment on the right with the fin and prow cut off. The headline sat over the bridge and entrance, and a dark gradient covering 75% of the screen muddied the architecture. The camera stood about 3 m from a tree canopy.

**Cause:** at eye height the horizon lands at 55–57% of a portrait frame, exactly where the title block began. Eight camera-only candidates confirmed that no camera change frees the entrance without shrinking the building. The fix therefore has two parts:

1. **Camera.** A portrait arrival key from the south of the court, 68 m out, chosen by a plan-view search. The search kept the passage, oxide wall and fin inside the ~30° portrait width and kept trees off the sightline to the entrance. Position `[-2, 1.7, 68]`, target `[11.5, 9, 10]`, 66° vertical FOV. The canopy sweep and the fin hold the upper frame, and the bridge, oxide wall, passage and planter read above the text. The approach key keeps the `caf3132` mobile position at p = 0.13 (62° FOV), and the path rejoins the shared journey at key 2 (p = 0.25) at the original 58°.
2. **Layout, arrival beat only.** The title block is compacted and moved down, so it now starts at about 66% of the height instead of 54%. The gradient now fades out at 50% instead of 75%. Type sizes, hierarchy, the chapter rail, the language switch and the Archive link are unchanged.

**Viewports:** 390×844 EN and VI; 360×800 EN and VI. Vietnamese copy fits on single lines at both widths, with no collision with the chapter rail or bottom bar. Desktop 1440×900 is untouched (§5).

**Assessment, not acceptance:** I judge the mobile arrival clearly improved. It is recognisably the Light Court, with architecture on top and title below, and the entrance is readable. Remaining weaknesses:

- The prow tip and West Stone are outside the portrait frame.
- The chapter rail sits over the fin.
- The p = 0.065–0.13 frames still carry the full title block over the court.

Owner judgement is required.

## 4. Camera and geometry verification

`docs/astra/verify_geometry.py` previously opened Astra's superseded `museum.blend`, and its mobile offset did not match the runtime. It now:

- opens `light-court.blend` by default;
- reads `journey.json`, including the `portrait` block;
- poses the camera exactly as `scene.ts` does (per-interval smoothstep, portrait keys and FOVs, the desktop off-axis offset).

It samples 801 poses per profile (desktop 1440×900, portrait 390×844, portrait 360×800) and separates:

- **architecture clearance** (camera centre and near-plane corners), naming the nearest element by zone: bridge, passage, oxide wall, West Stone, upper mass, wing root, Mineral Wing/canopy/soffit/glazing, prow fin, interior chapters, planter, plinth;
- **ground** (eye height) and **foliage** clearance;
- **path collisions** (successive-sample segment ray casts);
- **view occlusion** (camera to look target), which is informational, because looking at a wall through a passage is intended.

A `legacy_portrait=1` mode reproduces the `caf3132` mobile offsets, so the baseline is measured by the same tool.

| Profile            | Architecture clearance (nearest element)                  | Foliage | Eye height | Path collisions | Result |
| ------------------ | --------------------------------------------------------- | ------- | ---------- | --------------- | ------ |
| Desktop (both)     | 1.553 m — passage bronze ceiling at the gallery threshold | 4.58 m  | 1.77 m     | 0               | PASS   |
| Mobile `caf3132`   | 1.543 m — same point (shared interior path, p = 0.42)     | 3.31 m  | 1.76 m     | 0               | PASS   |
| Mobile P1A 390/360 | 1.543 m — same point                                      | 6.10 m  | 1.65 m     | 0               | PASS   |

Interpretation:

- No camera collision exists in either version.
- The tightest point is the same interior threshold for every profile and is unchanged by P1A, which only alters p < 0.25.
- P1A moves the mobile arrival off the tree canopy at (−12, 76): foliage clearance rises from 3.3 m to 6.1 m. The nearest foliage is now the planter grasses.
- **View occlusion is intended:**
  - the bridge occludes the look target at p ≈ 0.08–0.18, because the camera aims at the bridge;
  - the passage end does so at p = 0.2;
  - the interior chapters do so later.
- No correction to the shared journey was needed, so none was made.

Thresholds: architecture at least 1.0 m, eye height at least 1.4 m. Limits: the check is point-sampled and is not a swept-volume or full-frustum proof. Exhibit animation offsets are not modelled. The runtime-only skylight lid is not in the blend.

## 5. Visual evidence

Review package: `docs/astra/evidence/p1a/review-package/`. All images are real, unretouched Chrome 157 captures of production builds. Before = the approved `caf3132` build, after = P1A, at matched dimensions and scroll states.

| Sheet                              | Content                                                                                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `01-desktop-before-after.png`      | Desktop hero, no-overlay hero, approach and entrance: **pixel-identical** (0 differing pixels in all four, plus mid p = 0.065)                 |
| `02-mobile-en-before-after.png`    | Mobile 390×844 EN arrival                                                                                                                      |
| `03-mobile-vi-before-after.png`    | Vietnamese at 390×844 and 360×800                                                                                                              |
| `04-mobile-360-before-after.png`   | 360×800 EN                                                                                                                                     |
| `05-entrance-readability.png`      | Mobile architecture without overlay, then p = 0.065, 0.13 and 0.20                                                                             |
| `06/07-interior-unchanged*.png`    | Eclipse and Gallery: desktop pixel-identical; mobile Eclipse pixel-identical; mobile Gallery differs by at most 1/255 on 0.16% mean (rounding) |
| `08-camera-geometry-clearance.png` | Plan of camera paths with element zones and trees, plus clearance along the whole journey for the three profiles                               |
| `raw/before`, `raw/after`          | Full-resolution source captures for the key frames                                                                                             |
| `receipts/`                        | 24-check browser JSON, geometry JSONs (baseline and P1A), Phase 1.4 log, metrics, verifier log                                                 |

## 6. Blender source portability

| Check                | Result                                                                                                                                                                                                                |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Defect confirmed     | The leaf image path was absolute. In this new worktree it resolved to the **Astra worktree's** PNG, which proves the cross-checkout dependency                                                                        |
| Method               | Blend-relative link `//light-court-leaves.png` (PNG committed beside the blend). Packing was rejected because it would duplicate a texture the script regenerates                                                     |
| Targeted source edit | Opened the approved blend, changed that one path, saved. Fingerprint of all 134 objects (transforms, vertices, faces, UVs, material slots) identical before and after                                                 |
| Side effect          | Blender's save purged four zero-user Astra-era materials (`Bark`, `Limestone`, `Olive`, `Water`; verified 0 users, no fake user). No object referenced them                                                           |
| Moved-checkout test  | Blend and PNG copied to an unrelated folder: texture resolves, 512×512, pixels load. With the PNG removed it fails cleanly (0×0). No absolute paths remain                                                            |
| Script consistency   | Full clean rebuild with the edited script (220 s, isolated scratch copy): the blend gets the relative path; all 134 objects identical; lightmap and leaves pixel-identical; inventory identical                       |
| Runtime GLB          | **Not replaced.** A future script run would differ from the committed GLB only in the embedded image's label (`light-court-leaves` → `LC_LeafAtlas`, 8 bytes). The runtime matches by material name, so this is inert |
| Recoverable original | `assets-source/astra/light-court.blend1` is byte-identical to the `caf3132` blend (untracked); Git also holds it                                                                                                      |

Remaining limitation: the blend needs `light-court-leaves.png` beside it (both are committed together).

## 7. Engineering verification (P1A production build)

| Check                                     | Result                                                                                                                                                    |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`, `npm run typecheck`       | PASS                                                                                                                                                      |
| `npm test`                                | PASS 25/25                                                                                                                                                |
| Prettier on changed JS/TS/CSS/JSON        | PASS                                                                                                                                                      |
| `npm run build`                           | Attempt 1 stops with `SecurityFatalError` (Next.js 16.4.3 advisory, identified cause); attempt 2 PASS. No upgrade                                         |
| `verify-recovery.mjs` (24 checks, Chrome) | PASS 24/24: frames, interactions, keyboard, lifecycle cleanup, mobile EN/VI, reduced motion, no-JS, no-WebGL, asset failure, context loss, flag isolation |
| axe                                       | 0 violations: arrival, gallery, maker, mobile EN, mobile VI                                                                                               |
| Page errors                               | 0                                                                                                                                                         |
| `npx playwright test` (Phase 1.4)         | PASS 28/28                                                                                                                                                |
| Feature flag                              | `/en/museum` 200 flag-on, 404 flag-off; `/en/work` 200 flag-off                                                                                           |
| Geometry (§4)                             | PASS, all profiles                                                                                                                                        |

`next dev` (used for iteration) rewrote the generated `next-env.d.ts`; the production build restored it, and it shows no diff.

## 8. Performance (RTX 3070 Ti laptop, Chrome; baseline and P1A measured back to back)

| Shot            | Draw calls | Triangles         | Ready after mount |
| --------------- | ---------- | ----------------- | ----------------- |
| Desktop hero    | 129 → 129  | 229,150 → 229,150 | 1,732 → 1,810 ms  |
| Mobile 390×844  | 129 → 127  | 229,150 → 228,934 | 707 → 674 ms      |
| Mobile 360×800  | 129 → 123  | 229,150 → 228,502 | 748 → 678 ms      |
| Mobile approach | 126 → 126  | 227,008 → 227,008 | 755 → 684 ms      |

There is no material change in runtime cost. Ready-time differences are run-to-run noise (shader compile dominates). The FOV blend adds one projection update per frame on mobile during p < 0.25. Not measured: physical phones, mid-range GPUs, mobile frame intervals under touch scrolling. No device performance is claimed.

## 9. Remaining limitations

1. **Mobile:** the prow tip and West Stone sit outside the portrait arrival, the chapter rail overlaps the fin, and the title block remains over the court until beat 1.
2. **Geometry:** the check is point-sampled, not a swept volume. The 1.55 m interior threshold clearance is shared and was not altered.
3. **Blender:** the source depends on the adjacent PNG.
4. **Next.js 16.4.3 security advisory:** a separate release blocker, not addressed in P1A.
5. **Out of scope:** physical-device verification, Safari/Firefox, and the creative backlog (materials, landscape, reflections, Eclipse, Gallery).

## 10. Git status (P1A worktree)

```text
## feature/light-court-p1a
 M assets-source/astra/author_light_court.py
 M assets-source/astra/journey.json
 M assets-source/astra/light-court.blend
 M components/astra/museum.module.css
 M components/astra/scene.ts
 M docs/astra/capture-light-court.mjs
 M docs/astra/verify_geometry.py
?? assets-source/astra/light-court.blend1
?? docs/astra/evidence/
?? docs/astra/verification/light-court-geometry-camera.json
?? docs/astra/verification/p1a/
?? docs/handoffs/LIGHT-COURT-P1A-MOBILE-AND-GEOMETRY-REPORT.md
```

HEAD `caf3132`. Nothing staged or committed. If the owner approves a commit, the intended set is the seven modified files, this report, and `docs/astra/verification/light-court-geometry-camera.json`. Evidence, `p1a/` receipts and `.blend1` would be archived outside Git.

## 11. Reproduce

```powershell
# from the P1A worktree, PowerShell
npm run build; npm run build                                   # first stops on the advisory
$env:BILLY_ASTRA = "1"; npx next start -p 3281 -H 127.0.0.1    # second shell without the flag on 3282
node docs/astra/verify-recovery.mjs
node docs/astra/capture-light-court.mjs http://127.0.0.1:3281 <out> hero mobile mobile-vi mobile-360 mobile-360-vi
& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup --python docs/astra/verify_geometry.py
```
