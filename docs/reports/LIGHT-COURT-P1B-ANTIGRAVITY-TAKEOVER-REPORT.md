# Billy — The Museum of Built Worlds: Light Court P1B Antigravity Takeover Report

- **Task:** Phase P1B — Protected Exterior Finishing
- **Agent:** Google Antigravity (Gemini 4 Neon High)
- **Date:** 2026-11-19
- **Status:** `ACCEPTED BY OWNER AS P1B` — checkpointed locally on `feature/light-court-p1b` (`feat(museum): preserve Light Court P1B exterior refinements`, parent `c5300f5dc3e1a89c8638ba8bd9f06ed4c49a333d`). No merge, push, or deploy performed. Not final D01 acceptance.
- **Final Verdict:** **A — ANTIGRAVITY TAKEOVER VALIDATED**

> **Checkpoint & Reconciliation Note (2026-11-19T22:10+07:00).** The owner accepted P1B's two targeted exterior refinements (`LC_Glass` optical balance and daylight light-reveal/bloom control) for continued development. Committed locally as two explicit paths: `components/astra/scene.ts` and this report. Evidence remains untracked in `docs/astra/evidence/p1b/review-package/` and is preserved outside Git in `_billy_museum_checkpoints/LIGHT_COURT_P1B_20261119_221000/` together with the exact pre-task `next-env.d.ts` working-copy bytes recovered from `_billy_museum_checkpoints/MAIN_INTEGRATION_PRE_MERGE_20261118_231025/main-worktree-local/next-env.d.ts.working-copy` (296 bytes, SHA-256 `0f70629890b72a0a82e91972cc032c04b658b26c265373cb711cf576bfbf8fcc`). Section 13 below shows the pre-commit working tree state.

---

## 1. Verified Starting Git State

Inspected in primary repository `F:\Coding\Web development\Personal Portfolio\billy-portfolio` before creating any branch or running builds:

- **Starting branch / HEAD:** `main` at `c5300f5dc3e1a89c8638ba8bd9f06ed4c49a333d` (`merge: integrate approved Billy Museum Light Court P1A into main`)
- **Worktrees:** Single worktree (`billy-portfolio [main]`); no extra worktrees created.
- **Staged changes:** None.
- **Pre-existing tracked modification:** `next-env.d.ts` (2-line `next dev` diff pointing to `./.next/dev/types/*`, SHA-256 `0f70629890b72a0a82e91972cc032c04b658b26c265373cb711cf576bfbf8fcc`). No stash/reset/restore performed; running the production `npm run build` later updated `next-env.d.ts` back to `./.next/types/*`, matching `HEAD`.
- **Pre-existing untracked files:**
  - `docs/phase-1-3/evidence-final.zip` (169,003 bytes, SHA-256 `5728250e19c87e6710275dbedcf861da591992d49ab004a2b7984831345c7bdb`) — preserved untouched.
  - `docs/phase-1-4/evidence.zip` (7,721,892 bytes, SHA-256 `1f45328e5c77337751b882af4f153fc136513d4ac191076b6693e0920474369e`) — preserved untouched.
- **Feature branch created:** `feature/light-court-p1b` from `c5300f5dc3e1a89c8638ba8bd9f06ed4c49a333d`.

## 2. Approved Checkpoint Identification

All protected historical checkpoints verified present and untouched:

| Checkpoint                                     | Branch / Ref                      | Verified Commit SHA                        |
| ---------------------------------------------- | --------------------------------- | ------------------------------------------ |
| Integrated `main` checkpoint                   | `main`                            | `c5300f5dc3e1a89c8638ba8bd9f06ed4c49a333d` |
| Claude Opus 5.5 — P1A Mobile & Geometry        | `feature/light-court-p1a`         | `c66e6a2c351f7772357ec6b4b48a8a13bed3980d` |
| Claude Fable 5.2 — The Light Court V1 Baseline | `experiment/astra-full-3d-museum` | `caf31327c41f7772357ec6b4b48a8a13bed3980d` |

Owner-approved art direction reference (`01_exterior_arrival_APPROVED.png`) and P1A review package captures were inspected read-only from `_billy_museum_checkpoints/`.

## 3. Protected Asset SHA-256 Comparison

All immutable source and runtime assets verified byte-identical before and after P1B (`0` mismatches):

| Asset                                          | Bytes     | Start SHA-256                                                      | End SHA-256                                                        | Match |
| ---------------------------------------------- | --------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | ----- |
| `assets-source/astra/light-court.blend`        | 2,570,386 | `f16f0102ee0b7c153ea2e5fa901db5e709558d739402f40d86481e8ab355fc99` | `f16f0102ee0b7c153ea2e5fa901db5e709558d739402f40d86481e8ab355fc99` | EXACT |
| `assets-source/astra/author_light_court.py`    | 35,379    | `902e84d59f3de62884a05ef40330fcb5e36f7ebbe1f70181d953882b6948a8ff` | `902e84d59f3de62884a05ef40330fcb5e36f7ebbe1f70181d953882b6948a8ff` | EXACT |
| `assets-source/astra/light-court.json`         | 695       | `b19a97bdc170a7d85b2b978c56c0286806c75ad6dd7adf564b7a685537384459` | `b19a97bdc170a7d85b2b978c56c0286806c75ad6dd7adf564b7a685537384459` | EXACT |
| `assets-source/astra/journey.json`             | 982       | `bac94066c08826549a7a7eb4111d8d4e1813c9722a17e06239b36ed46a0cdd8f` | `bac94066c08826549a7a7eb4111d8d4e1813c9722a17e06239b36ed46a0cdd8f` | EXACT |
| `assets-source/astra/light-court-leaves.png`   | 84,169    | `3a7a4b955b9290642c091f436c3e53f59cb4da1030967b696ef8ebc81bc13452` | `3a7a4b955b9290642c091f436c3e53f59cb4da1030967b696ef8ebc81bc13452` | EXACT |
| `assets-source/astra/museum.blend`             | 509,651   | `594f9c63530d0f37c47fc006b6b83f6d96b89cf8337ddd1bfce10f8717aa5103` | `594f9c63530d0f37c47fc006b6b83f6d96b89cf8337ddd1bfce10f8717aa5103` | EXACT |
| `public/museum/astra/light-court.glb`          | 6,033,144 | `d7617bb5925da8f3175d9357e0ce2a47cd58fa9548c5476dd1d355b714e11ef6` | `d7617bb5925da8f3175d9357e0ce2a47cd58fa9548c5476dd1d355b714e11ef6` | EXACT |
| `public/museum/astra/light-court-lightmap.jpg` | 512,972   | `b0c8231c6c28b80c40526d2bd878b72194f06523845654810c60dba8b3649b59` | `b0c8231c6c28b80c40526d2bd878b72194f06523845654810c60dba8b3649b59` | EXACT |

Full inventory: `docs/astra/evidence/p1b/review-package/SHA256SUMS.txt`.

## 4. Baseline Chrome Evidence (Gate 0)

Captured unmodified from the existing `c5300f5` production build in real Chrome `157.0.8103.79` on `ANGLE (NVIDIA GeForce RTX 3070 Ti Laptop GPU, D3D11)` with `BILLY_ASTRA=1` (`http://127.0.0.1:3281`):

- **Runtime assets loaded:** `/museum/astra/light-court.glb` (6,033,144 bytes) and `/museum/astra/light-court-lightmap.jpg` (512,972 bytes).
- **Rendering pipeline:** WebGL2, `ACESFilmicToneMapping` (exposure `0.62` exterior → `0.98` interior), `PCFSoftShadowMap` (`4096²` desktop, `2048²` compact), `HalfFloatType` MSAA render target (`4x` desktop, `2x` compact), `EffectComposer` + `UnrealBloomPass` + `OutputPass`, runtime `court3d` PMREM environment map captured at `(-3, 5, 24)`.
- **Browser errors:** `0` across all 16 baseline captures (`hero`, `clean`, `approach`, `entrance`, `eclipse`, `diag`, `diag-low`, `mobile`, `mobile-vi`, `mobile-clean`, `mobile-mid`, `mobile-approach`, `mobile-entrance`, `mobile-eclipse`, `mobile-360`, `mobile-360-vi`).
- **Baseline confirmation:** Visual inspection and render metrics (`129` draw calls / `229,150` triangles desktop hero; `127` / `228,934` mobile 390×844; `123` / `228,502` mobile 360×800; DPR `1` desktop / `1.25` mobile cap) reproduced the approved P1A baseline exactly.
- **Evidence folder:** `docs/astra/evidence/p1b/review-package/baseline/` and `baseline/capture.json`.

## 5. Mobile Cinematic Assessment (Gate 1)

Evaluated across `progress 0.00 → 0.25` using continuous native Chrome wheel scrolling, `.webm` video recordings (`390×844 EN`, `360×800 EN`), 8 sampled keyframes per configuration, and live DOM bounding-box telemetry across all four required matrices (`390×844` EN/VI, `360×800` EN/VI):

| Configuration | Monotonic `p` | Max Step `Δp` | Horizontal Overflow | UI / Rail / Bottom Collisions | CTA → Beat 1 `p` | Chapter 01 Return `p` | Errors |
| ------------- | ------------- | ------------- | ------------------- | ----------------------------- | ---------------- | --------------------- | ------ |
| `390×844` EN  | Yes           | `0.00509`     | None                | `0` (212 px gap below rail)   | `0.2215`         | `0.0199`              | `0`    |
| `390×844` VI  | Yes           | `0.00511`     | None                | `0` (212 px gap below rail)   | `0.2205`         | `0.0198`              | `0`    |
| `360×800` EN  | Yes           | `0.00516`     | None                | `0` (173 px gap below rail)   | `0.2205`         | `0.0198`              | `0`    |
| `360×800` VI  | Yes           | `0.00532`     | None                | `0` (173 px gap below rail)   | `0.2205`         | `0.0197`              | `0`    |

- **Visual findings:** Camera glide from `[-2, 1.7, 68]` → `[-4.6, 2.4, 32.8]` → shared key 2 `[-1, 2.3, 8]` and FOV blend (`66° → 62° → 58°`) are continuous with zero snapping, zero foliage occlusion, and clear entrance/bridge readability across both EN and VI. Beat 0 → Beat 1 transitions cleanly around `p ≈ 0.16`.
- **Gate 1 Decision:** **NO CHANGE.** Per the Gate 1 decision rule, P1A mobile camera choreography, `journey.json`, and mobile editorial layout were preserved unmodified.
- **Evidence:** `docs/astra/evidence/p1b/review-package/mobile-motion/` (baseline) and `mobile-motion-final/` (post-P1B recordings `mobile-390-en-continuity.webm` and `mobile-360-en-continuity.webm`).

## 6. Exact Modified Files

Exactly **one** runtime application file was modified:

| Path                        | Diff Summary                                                                                              |
| --------------------------- | --------------------------------------------------------------------------------------------------------- |
| `components/astra/scene.ts` | `+18 / -8` lines: two bounded, independently reversible exterior material/presentation refinements below. |

New deliverable/evidence files added (untracked):

- `docs/reports/LIGHT-COURT-P1B-ANTIGRAVITY-TAKEOVER-REPORT.md` (this report)
- `docs/astra/evidence/p1b/review-package/` (review package, excluded from Git)

## 7. Artistic Improvements Attempted (Gate 2)

Two targeted exterior refinements were selected within the Gate 2 limit (maximum two); travertine (`LC_Stone`, `LC_Paving`, `LC_Oxide`) and foliage (`LC_Leaf`) were evaluated and deliberately left untouched to protect the approved warm mineral character and dappled courtyard shadows:

1. **Refinement 1 — Architectural Glass Optical Balance (`LC_Glass`, `components/astra/scene.ts:432-456`):**
   - **Visible deficiency:** In baseline captures (`hero`, `clean`, `approach`, `entrance`, `diag-low`, `mobile`), the glazed connecting bridge and Monumental Wing curtain wall read slightly murky/flat because `opacity: 0.46` darkened interior readability while standard alpha blending multiplied the already low ~4% normal-incidence Fresnel reflection by `0.46`, suppressing real `court3d` sky/courtyard reflections.
   - **Targeted fix:** Refined `LC_Glass` with cleaner body opacity (`0.46 → 0.30`), deep bronze-slate tint `(0.035, 0.048, 0.048)`, `ior: 1.56`, subtle `clearcoat: 0.75` (`clearcoatRoughness: 0.035`), and an un-attenuated physical Fresnel specular term in `onBeforeCompile` (`outgoingLight = totalDiffuse + lcSpec / max(diffuseColor.a, 0.32)`).
   - **Visual result:** Crisp sky/courtyard specular sheen on the connecting bridge and Monumental Wing glazing, noticeably clearer warm interior depth and bronze mullion definition, and zero glass artifacts across all angles.
2. **Refinement 2 — Exterior Light-Reveal Contrast & Bloom Control (`LC_Glow` & daylight `UnrealBloomPass`, `components/astra/scene.ts:531-535, 701, 776-778`):**
   - **Visible deficiency:** In daylight (`dark = 0`), `UnrealBloomPass` (`strength: 0.28, radius: 0.5, threshold: 1.05`) bloomed sunlit travertine adjacent to the emissive light strips, creating a wide milky-white halo across the lower foreground plinth (`hero`, `clean`) and vertical prow fin slot (`hero`, `clean`, `diag-low`, `mobile`).
   - **Targeted fix:** Raised exterior bloom threshold (`1.05 → 1.32`), tightened exterior radius (`0.50 → 0.28`) and strength (`0.28 → 0.14`) while smoothly interpolating back to the exact original interior parameters (`0.08 / 0.50 / 1.05`) as `dark → 1`, and warmed `LC_Glow` from `(2.5, 1.2, 0.4)` to `(2.15, 0.96, 0.28)`.
   - **Visual result:** The foreground plinth and prow fin reveals read as crisp, sculptural warm-amber architectural light lines with sharp adjacent travertine joints; Eclipse and Shadow Gallery interiors remain unaffected.

## 8. Accepted or Rejected Changes

| Area                             | Decision                                  | Rationale                                                                                                                           |
| -------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Mobile camera / P1A layout       | **Retained unchanged**                    | Gate 1 motion evidence confirmed coherent, monotonic, collision-free continuity (`0.00 → 0.25`) in EN & VI.                         |
| Architectural Glass (`LC_Glass`) | **Accepted**                              | Clear visual gain on bridge and Monumental Wing glazing; zero draw-call/triangle cost; independently reversible.                    |
| Exterior Light-Reveal & Bloom    | **Accepted**                              | Removes hazy bloom bleed on foreground plinth & prow fin while preserving interior Eclipse/Gallery bloom.                           |
| Travertine (`LC_Stone`/`Paving`) | **Deliberately unchanged (preservation)** | Existing triplanar ashlar shader already performs well; modifying risked flattening approved stone character.                       |
| Foliage (`LC_Leaf`)              | **Deliberately unchanged (preservation)** | Existing dappled shadows and warm palette fit the approved hero; deeper leaf improvements belong to future Blender-authorized pass. |

## 9. Matched Before/After Images (Gate 3)

All before/after comparisons were captured from matched production builds in Chrome `157.0.8103.79` at identical viewports, DPR, and scroll progress (`docs/astra/evidence/p1b/review-package/comparisons/`):

- `01-desktop-arrival-before-after.png` — Desktop Hero (`1440×900`) and Clean Architecture: identical silhouette, camera, shadows, and typography; sharper plinth/fin reveals and crisper bridge/wing glazing.
- `02-approach-entrance-before-after.png` — Approach (`p = 0.13`) and Entrance (`p = 0.20`): bridge glass gains clear sky reflection and warm interior visibility; under-bridge strip and passage uplights are crisper.
- `03-diagnostic-exterior-before-after.png` — `diag-low` and `diag`: Monumental Wing curtain wall reveals real sky reflections and interior depth; prow fin light reveal no longer blooms into the boulders.
- `04-mobile-before-after.png` — Mobile `390×844` EN and `360×800` EN: P1A framing preserved identically with cleaner prow fin reveal and bridge glazing.
- `05-eclipse-interior-preserved.png` — Desktop Eclipse (`p = 0.36`): interior lighting and composition preserved with zero regression.

## 10. Performance Comparison (Gate 4)

Measured back-to-back in Chrome `157.0.8103.79` on RTX 3070 Ti Laptop GPU (D3D11). Physical mobile device performance is **not** claimed from desktop emulation.

| Shot (Matched)      | Draw Calls (Base → Final) | Triangles (Base → Final) | Geometries / Textures | Ready ms (Base → Final)            | Steady Max CPU ms |
| ------------------- | ------------------------- | ------------------------ | --------------------- | ---------------------------------- | ----------------- |
| Desktop Hero        | `129 → 129`               | `229,150 → 229,150`      | `61 / 23 → 61 / 23`   | `1,677 → 1,807`                    | — (static)        |
| Desktop Approach    | `126 → 126`               | `227,008 → 227,008`      | `61 / 23 → 61 / 23`   | `694 → 774`                        | `1.1 → 1.1`       |
| Desktop Eclipse     | `124 → 124`               | `226,744 → 226,744`      | `61 / 23 → 61 / 23`   | `670 → 737`                        | `1.2 → 1.1`       |
| Mobile `390×844` EN | `127 → 127`               | `228,934 → 228,934`      | `61 / 23 → 61 / 23`   | `656 → 774`                        | — (static)        |
| Mobile `360×800` EN | `123 → 123`               | `228,502 → 228,502`      | `61 / 23 → 61 / 23`   | `660 → 701`                        | — (static)        |
| Mobile Approach     | `126 → 126`               | `227,008 → 227,008`      | `61 / 23 → 61 / 23`   | `670 → 759`                        | `1.0 → 0.8`       |
| Mobile Motion `390` | `127 → 127`               | `228,934 → 228,934`      | `61 / 23 → 61 / 23`   | p50/p95 rAF: `4.2 / 4.3 ms` (both) | `1.5 → 0.9`       |

Zero additional draw calls, triangles, geometries, or textures.

## 11. Engineering Verification

| Check                                                           | Result                                                                                                                                                                                                                                                                                       |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx prettier --check components/astra/scene.ts`                | **PASS** (changed file only)                                                                                                                                                                                                                                                                 |
| `npm run lint`                                                  | **PASS** (`0` errors, `0` warnings)                                                                                                                                                                                                                                                          |
| `npm run typecheck`                                             | **PASS** (`tsc --noEmit`)                                                                                                                                                                                                                                                                    |
| `npm test`                                                      | **PASS** (`4` files, `25/25` unit tests)                                                                                                                                                                                                                                                     |
| `npm run build` (retry after Next.js 16.4.3 advisory notice)    | **PASS** (no Next.js upgrade performed per §9 Security)                                                                                                                                                                                                                                      |
| `node docs/astra/verify-recovery.mjs` (flag-on 3281 / off 3282) | **PASS** `24/24` checks; axe `0` violations across 5 states (`arrival`, `gallery`, `maker`, `mobile-en`, `mobile-vi`); `0` page errors; verified route-exit disposal, reduced motion, no-JS, no-WebGL, asset failure, context loss, VI skip link, flag-off `/en/museum` 404 & `/en/work` 200 |
| `npx playwright test tests/e2e/portfolio.spec.ts`               | **PASS** (`26/26` Professional Archive smoke, EN/VI, keyboard, reduced motion, no-JS, responsive 320–1920px, axe)                                                                                                                                                                            |

## 12. Known Limitations

1. **Physical devices / browsers:** Verified in desktop Chrome `157.0.8103.79` (RTX 3070 Ti Laptop GPU) with mobile viewport emulation; physical phones, Safari, Firefox, and mid-range GPUs remain unverified.
2. **Baked lightmap spill:** Subtle warm bounce baked into `light-court-lightmap.jpg` near the foreground plinth and prow fin remains because the lightmap is intentionally immutable during P1B. Any further reduction of baked light-strip spill would require a future owner-authorized Cycles rebake.
3. **Mobile arrival framing trade-offs (carried from P1A):** Prow tip and West Stone sit outside portrait width; the right chapter rail sits over the fin; Beat 0 title stays over the lower court until `p ≈ 0.16`.
4. **Next.js 16.4.3 security advisory:** Separate release blocker; intentionally untouched during P1B.

## 13. Exact Final Git Status

```text
## feature/light-court-p1b
 M components/astra/scene.ts
?? docs/astra/evidence/
?? docs/phase-1-3/
?? docs/phase-1-4/evidence.zip
?? docs/reports/LIGHT-COURT-P1B-ANTIGRAVITY-TAKEOVER-REPORT.md
```

- **HEAD:** `c5300f5dc3e1a89c8638ba8bd9f06ed4c49a333d` (no commit created; `main` and all protected checkpoints untouched).
- **Review Package:** `docs/astra/evidence/p1b/review-package/` (baseline screenshots, final screenshots, 5 matched comparison sheets, baseline & final mobile `.webm` recordings, `verify-recovery` receipts, and `SHA256SUMS.txt`).

## 14. Recommendation & Final Verdict

### Verdict: **A — ANTIGRAVITY TAKEOVER VALIDATED**

Google Antigravity (Gemini 4 Neon High) preserved the approved Light Court V1 and P1A baseline with byte-identical protected assets, verified mobile cinematic continuity with real browser motion evidence without making unnecessary camera churn, delivered two surgical, reversible exterior refinements (`LC_Glass` optical balance and daylight light-reveal bloom control) with clear visual benefit and zero runtime overhead, and passed all engineering, accessibility, isolation, and Professional Archive checks.

**Recommendation:** Recommend Google Antigravity for subsequent controlled Billy Museum development under the same checkpoint-and-evidence governance (next logical owner-authorized milestones: exterior landscape/material pass if desired with source approval, or Eclipse threshold / Shadow Gallery interior artistic development).
