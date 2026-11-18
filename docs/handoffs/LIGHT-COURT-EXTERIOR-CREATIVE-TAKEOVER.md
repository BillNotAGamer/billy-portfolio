# Agent handoff — `LIGHT-COURT-EXTERIOR-CREATIVE-TAKEOVER`

Handoff status: `READY FOR REVIEW` — stopped for owner review of the Exterior Arrival. Artwork **NOT ACCEPTED** until the owner says so.

> **Update (owner review):** the composition is accepted as the **creative development baseline**, not as final artwork, and checkpointed in Git. See `LIGHT-COURT-CREATIVE-BASELINE.md`. Statements below that nothing is committed describe the state when this handoff was written.
> Prepared at: `2026-11-18T22:10+07:00`

## 1. Responsibility

- Responsible agent: Claude Code (Fable 5.2), creative production takeover of Astra's seven-chapter museum
- Worktree / branch: `billy-portfolio-museum-astra` / `experiment/astra-full-3d-museum`
- Starting HEAD = current HEAD: `a8c88bb` (Astra foundation checkpoint). **Nothing committed in this task.**
- Not touched: `main`, `billy-portfolio-museum-prod`, remotes. No push, merge or deploy.

## 2. What was made

The whole exterior was redesigned and rebuilt; Astra's interior chapters, journey skeleton, lifecycle, EN/VI, fallbacks and exhibit interactions are kept.

| Layer        | Before (Astra)                                | Now                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------ | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture | Extruded ribbon wing, box bridge, flat ground | Canopy wing rising 18 → 32 m with a canted stone fascia and deep soffit, continuing as a free cantilevered prow to ~39 m; 31 m prow fin with a bronze-lined return and light line; faceted West Stone monolith (18 m); glazed bronze bridge; rebuilt uplit passage; oxide wall; battered plinth with a light line; raised garden terrace; planter with boulders and grasses; benches; eleven trees |
| Light        | Sun + hemisphere, no ambient occlusion        | Real-time golden-hour sun with shadow-mapped, alpha-tested leaf shadows, plus a Cycles-baked lightmap of sky ambient, bounced sun and all warm emissive light (direct sun is excluded from the bake so shadows stay live)                                                                                                                                                                          |
| Stone        | Flat colour + 128 px grain                    | Custom triplanar travertine shader: world-space coursing with running bond, per-panel tone, veining, pores, derivative bump, roughness variation. No UV stretching on sculpted forms                                                                                                                                                                                                               |
| Glass        | Uniform transparency                          | Fresnel-weighted opacity; reflections come from an environment captured inside the lit court, so the glazing and paving reflect the real scene                                                                                                                                                                                                                                                     |
| Image        | Direct render                                 | HDR target (MSAA), bloom restricted to the warm light lines, ACES output, art-directed sky dome with clouds, warm haze                                                                                                                                                                                                                                                                             |
| Editorial    | Cream type on a dark veil                     | Arrival only (desktop, live scene): ink on warm light, as in the approved frame. Other chapters, mobile and fallback keep Astra's overlay                                                                                                                                                                                                                                                          |

Fixes made along the way to Astra's interior: the Shadow Gallery no longer takes direct sun through its skylight (this removed the floor banding defect), its lights fade up as the visitor enters so the passage reads dark from the court, and the stray journey polyline is no longer exported into the GLB.

## 3. Files

| Path                                                                                      | Status   | Purpose                                                                                               |
| ----------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `assets-source/astra/author_light_court.py`                                               | new      | Editable, reproducible authoring: opens Astra's `museum.blend`, replaces the exterior, bakes, exports |
| `assets-source/astra/light-court.blend`                                                   | new      | Editable Blender scene (with native hero, approach and three-quarter cameras)                         |
| `assets-source/astra/light-court.json`                                                    | new      | Shared art direction (sun, sky, lightmap encoding) read by Blender and the runtime                    |
| `assets-source/astra/light-court-leaves.png`                                              | new      | Original procedural leaf-cluster card, generated by the script                                        |
| `public/museum/astra/light-court.glb`                                                     | new      | Runtime asset, 6.0 MB                                                                                 |
| `public/museum/astra/light-court-lightmap.jpg`                                            | new      | Baked lightmap, 2048², 0.5 MB                                                                         |
| `components/astra/scene.ts`                                                               | modified | Renderer: material library, shaders, sky, lighting, post, reflection capture                          |
| `components/astra/museum.module.css`                                                      | modified | Arrival daylight theme                                                                                |
| `assets-source/astra/journey.json`                                                        | modified | New hero and approach camera keys (keys 0–1); interior keys unchanged                                 |
| `docs/astra/verify-recovery.mjs`                                                          | modified | Asset-failure check points at the new GLB; output folder configurable                                 |
| `docs/astra/capture-light-court.mjs`, `record-light-court.mjs`, `compare-light-court.mjs` | new      | Evidence tooling                                                                                      |
| `docs/astra/LIGHT_COURT_INVENTORY.json`                                                   | new      | Object inventory written by the authoring script                                                      |

Astra's `museum.blend`, `author_museum.py` and `public/museum/astra/museum.glb` are untouched and remain in Git at `a8c88bb`; the three modified tracked files are recoverable from that commit. No third-party assets, textures or dependencies were added: every texture is generated procedurally.

## 4. Visual evidence (real Chrome 157 captures of the production build unless labelled)

All under `docs/astra/evidence/light-court/`:

- `comparison.png` — approved art → Astra → now, one sheet
- `hero.png`, `clean.png` (same frame without the overlay), `mid.png`, `approach.png`, `entrance.png`
- `diag.png` — three-quarter diagnostic; `diag-rear.png`, `diag-low.png`
- `mobile.png`, `mobile-vi.png` (390×844 @2x emulation)
- `motion/exterior-approach.webm` — continuous, unedited wheel-driven recording from Arrival to the threshold, with `recording.json`
- `verification/` — the 24-check run's own frames for all seven chapters
- `blender-diag.png` — **Blender Cycles render**, offline, not runtime
- `wip/` — intermediate iterations, kept as the record of what changed

## 5. Verification (production build, 2026-11-18)

| Check                                        | Result                                                                                              |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `npm run lint`, `npm run typecheck`          | PASS                                                                                                |
| `npm test`                                   | PASS, 25/25                                                                                         |
| Prettier on changed code                     | PASS                                                                                                |
| `npm run build`                              | First attempt stops on the known Next.js 16.4.3 security advisory, retry PASS. No upgrade performed |
| `verify-recovery.mjs` (24 browser checks)    | PASS 24/24; axe 0 violations in 5 sampled states; 0 page errors                                     |
| `npx playwright test` (Phase 1.4 regression) | PASS 28/28                                                                                          |

One first-run failure was caused by me, not the app: a PowerShell re-encode corrupted the Vietnamese string inside the verifier script. The script was repaired (its diff against `a8c88bb` is two intended lines) and the run repeated.

Not run: physical devices, Safari/Firefox, camera-clearance geometry check against the new blend (`verify_geometry.py` still opens Astra's blend).

## 6. Performance (RTX 3070 Ti laptop, 1440×900, DPR 1)

| Metric                      | Astra      | Now                                     |
| --------------------------- | ---------- | --------------------------------------- |
| Draw calls, arrival         | 97         | 129 (includes shadow and post passes)   |
| Triangles, arrival          | 61 k       | 229 k (mostly foliage and branches)     |
| Download                    | 1.7 MB GLB | 6.0 MB GLB + 0.5 MB lightmap            |
| Ready after mount (cold)    | ~1.1 s     | ~1.65 s, of which ~1.2 s shader compile |
| Frame interval while moving | p95 4.3 ms | p95 4.3 ms, max 17 ms                   |

Costs to watch: a 4096² shadow map (2048² under 800 px width), an MSAA half-float target and bloom. Mid-range and mobile GPUs are unmeasured. The GLB is not yet compressed; tree limbs account for a large share and are the first thing to simplify.

## 7. Honest artistic assessment

**Substantially better than Astra, and still short of the approved art.** It now has the reference's composition and vocabulary in real geometry: sweeping canopy, fin, bridge over a dark uplit passage, oxide accent, monolith, plinth, planter, golden raking light, ink-on-light typography. It holds from a three-quarter view and through the approach, so it is not a one-viewpoint façade.

Where it still falls short:

1. **Material richness.** The travertine is convincing at mid distance but simpler than the reference: no chipped edges, no honed-versus-rough contrast, and no bevels, so edges do not catch light.
2. **Foliage and dappling.** Leaf cards read as foliage, but the trees are stylised and their shadows are closer to branch shadows than to the reference's soft dappled canopy light.
3. **Reflection.** Glass and paving reflect a single captured environment. There are no true planar reflections, so the paving lacks the reference's mirrored glow.
4. **Depth of light.** The 2048² lightmap gives ambient and bounce, but contact shadows are soft and the warm coves are subtler than in the reference.
5. **East and rear elevations** are plain stone walls (`diag-rear.png`). Coherent, but not designed.
6. **Site.** The ground ends in haze; from high viewpoints the edge of the ground plane and the lightmap boundary are visible (`diag.png`).
7. **Mobile** works but was framed quickly; it needs its own composition pass.
8. **Interior chapters** are still Astra's geometry. Only their lighting was protected.

## 8. Owner decisions required

1. Does this Exterior direction earn continuation (materials, planting, reflections), or should the massing change first?
2. Authorize a checkpoint commit of this work? Nothing is committed; the new files are untracked.
3. Which chapter comes next: Eclipse threshold, or a second exterior pass on the items in §7?
4. The Next.js 16.4.3 security advisory remains a separate open item.

## 9. Reproduce

PowerShell, from the worktree root:

```powershell
# Rebuild the 3D asset and lightmap (about 4 minutes on the RTX 3070 Ti)
& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup --python assets-source\astra\author_light_court.py -- bake=1 lm=2048 samples=128 render=diag

# Preview
npm run build; npm run build      # first attempt stops on the Next.js advisory
$env:BILLY_ASTRA = "1"; npx next start -p 3281 -H 127.0.0.1
```

Open <http://127.0.0.1:3281/en/museum>. For a free camera, append `?lcview=x,y,z,tx,ty,tz` (for example the three-quarter view: `?lcview=-58,34,74,4,8,6`).

Still running from Astra's session and not mine to stop: `next start` on :3271 and :3272 (PIDs 21256, 33932), both serving a stale build.

## 10. Final repository state

```text
## experiment/astra-full-3d-museum
 M assets-source/astra/journey.json
 M components/astra/museum.module.css
 M components/astra/scene.ts
 M docs/astra/verify-recovery.mjs
?? assets-source/astra/author_light_court.py
?? assets-source/astra/light-court-leaves.png
?? assets-source/astra/light-court.blend
?? assets-source/astra/light-court.json
?? docs/astra/LIGHT_COURT_INVENTORY.json
?? docs/astra/capture-light-court.mjs
?? docs/astra/compare-light-court.mjs
?? docs/astra/record-light-court.mjs
?? docs/handoffs/LIGHT-COURT-EXTERIOR-CREATIVE-TAKEOVER.md
?? public/museum/astra/light-court-lightmap.jpg
?? public/museum/astra/light-court.glb
```

Plus untracked evidence under `docs/astra/evidence/light-court/` (39 MB) and `docs/astra/verification/light-court/`, and the previously excluded Astra evidence. Commit, push, merge, deploy: none.
