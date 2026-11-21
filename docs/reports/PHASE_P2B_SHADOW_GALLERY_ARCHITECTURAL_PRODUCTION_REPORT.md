# Billy — The Museum of Built Worlds: Phase P2B — The Shadow Gallery

- **Agent:** Claude Opus 5.5
- **Date:** 2026-11-20
- **Branch:** `feature/museum-p2b-shadow-gallery`, created from verified `main` `6b16c40`. Nothing has been committed, merged, pushed or deployed.
- **P2A closure:** `P2A_CLOSED_WITH_NONBLOCKING_DEFERRED_ITEMS`, recorded in `PHASE_P2A_FORMAL_CLOSURE_2026-11-20.md`.
- **Final verdict:** **`P2B_ARTISTIC_REVIEW_READY`**. This is ready for the owner's visual review. It is not owner acceptance.
- **Owner decision required:** before acceptance, the owner must rule on the change visible through the approved doorway from the Exterior (§G.3).

Paths below are relative to the repository root. Evidence lives under `docs/shadow-gallery/evidence/` (local, about 170 MB, uncommitted) and `docs/shadow-gallery/verification/`.

---

## A. Executive summary

The legacy Astra gallery was a beige, fog-washed box with a black slotted skylight and three identical glowing cylinders. It has been replaced, at runtime, by **The Shadow Gallery**: an original, Cycles-baked mineral hall built inside the Light Court's existing gallery envelope. No protected file was edited.

The hall's main pieces:

- **The Corona:** a 410° spiral stone drop-wall, hung inside a structural ring beam, framing a recessed circular laylight. Its lower edge falls from 12.3 m to 8.0 m, with a bronze lip and a concealed light joint. It resolves the Eclipse's circular gate into light overhead. From inside the Eclipse, the visitor first sees the Corona's glowing ring framed by the approved gate.
- **The hall:**
  - ten structural bays of mineral fins with bronze inlays;
  - floor slots grazing the walls;
  - high cove ledges uplighting a beamed ceiling;
  - a polished dark stone floor carrying an inlaid bronze and light ring;
  - a deep stone frame where the Eclipse opens into the hall;
  - a washed travertine niche behind the Maker.
- **Exhibition staging:** three distinct plinths, while the Signature exhibits themselves stay as the existing simplified P3 placeholders:
  - **Freight:** layered rectangular tiers over an oxide reveal.
  - **Hospitality:** an ivory circular dais floating on a light joint.
  - **Portal:** a low basalt block on a cool line.
- **Light:**
  - two baked layers: constant laylight daylight, plus electric light that wakes as the visitor enters, like the existing gallery lights;
  - the hall's own reflection probe;
  - warm-dark hall air.

**Preservation:**
- All 8 protected Light Court files, all 8 approved Option A files and all 633 pre-existing owner files are byte-identical.
- `journey.json` is untouched.
- Outside the approved doorway, every protected Exterior acceptance frame has 0 changed pixels.
- In the approved Eclipse frames, every change is confined to what is seen through the gate.

---

## B. Repository and architectural baseline

- **Stack:** Next.js 16.4.6, React 19.3.1, three 0.187.0, TypeScript 6.0.3, Node 24.19.0, Blender 5.3.0 (Cycles OptiX on an RTX 3070 Ti Laptop GPU), Chrome 157.0.8103.79. Rendering uses direct Three.js only; no React Three Fiber and no parallel scene.
- **Camera:** the camera follows `assets-source/astra/journey.json` with per-interval smoothstep. The Gallery keys are p 0.47 at (1, 4, −19) looking toward −35, then the exhibits:

  | p | Exhibit / chapter | Position |
  | --- | --- | --- |
  | 0.60 | Freight | (−8, −29) |
  | 0.72 | Hospitality | (7, −41) |
  | 0.84 | Portal | (−7, −52) |
  | 1.00 | Maker | (0, −66) |

  Desktop applies a −16% horizontal view offset; viewports under 800 px wide use the portrait opening keys and field of view.
- **Legacy Gallery:** it was not a separate asset. It lived inside the protected `public/museum/astra/light-court.glb` as Astra blockout objects: `Gallery_*`, `Skylight_baffle*` and three plinth sets. They used Astra materials and were lit live by four point lights at y 8 plus an invisible sun "lid".
- **Envelope:** the protected exterior "gallery cladding" (x −20 to 20, z −14 to −75, 15 m high) encloses the volume.

---

## C. Existing Gallery diagnosis

Baseline frames are in `docs/shadow-gallery/evidence/baseline/gallery/`.

| Area | Finding |
| --- | --- |
| Missing architecture | No overhead form, no structural rhythm beyond thin bronze ribs, and no threshold expressing the arrival from the Eclipse. The skylight read as a black void with baffles. |
| Weak composition | One long, evenly lit corridor with no hierarchy. The far end wall was a flat bright plane. |
| Lighting | Uniform point-light ambient with no darkness, no grazing and no justified source. **Root cause of the milky look:** `FogExp2` copies its colour at construction, so the interior was always fogged with the Exterior's beige horizon haze (see the P2A closure, finding 6). |
| Materials | Flat beige "Travertine" and "Basalt" with a uniform grain bump and near-zero reflection. |
| Exhibit staging | Three identical cylinders with identical glowing rings. |
| Camera framing | At 0.47 the Freight slab crowds the left foreground. This is an exhibit placement, owned by P3A, and is unchanged. |
| Constraints | The geometry sits inside a protected GLB. The legacy Freight point light, which has no shadows and a 23 m reach, leaks into the approved Eclipse frames, so it cannot change. |

---

## D. Architectural art direction

- **Sequence:** Light Court daylight → Eclipse compression → circular gate → expansion beneath a crown of light.
- **Primary form, the Corona:** a spiral of travertine 8.3 to 9.95 m in radius and 0.42 m thick, hung from the ceiling inside an 11.3 m ring beam that carries the transverse beams. Because it is a spiral, it presents layered bands from every viewpoint: the overlap is visible from the 0.47 reveal and from below at 0.66 and 0.72. Its lower edge carries a bronze lip and a concealed warm joint, a deliberate echo of the Eclipse gate's corona joint. Its inner face is lit by the recessed laylight, a 4.2 m radius diffused daylight oculus. A concealed crown slot grazes its outer face.
- **Hall:** 33.2 m × 57.4 m × 13.6 m.
  - Mineral fins at a 5.74 m pitch give vertical rhythm, each with a 6 cm bronze inlay.
  - Every bay is grazed from a concealed floor slot.
  - Cove ledges at 11.2 m uplight the ceiling, so the transverse beams read in silhouette.
- **Light hierarchy:**
  1. laylight and Corona (dominant);
  2. accent pools on the plinths from three ceiling fixtures (baked), with the exhibits themselves lit live;
  3. wall grazing;
  4. floor ring and plinth joints;
  5. ceiling cove;
  6. controlled darkness.
- **Materials:**
  - dark honed floor in 2.4 × 1.2 m bonded pavers, polished (roughness 0.06 plus mineral variation), reflecting the hall through a local probe;
  - warm dark mineral walls (albedo 0.15/0.125/0.10);
  - darker travertine fins;
  - pale travertine Corona;
  - satin bronze;
  - oxide reveal on Freight, ivory dais for Hospitality, cool basalt for Portal;
  - a travertine niche behind the Maker.

  The stone uses the Light Court's own triplanar mineral shader, so all three spaces share one material language.
- **Visitor experience:** from inside the Eclipse (p 0.30 to 0.40), the Corona's ring of light appears inside the approved circular gate, circle within circle. Through the mouth (p 0.42 to 0.45) the hall opens. At 0.47 it is established. During the exhibit approaches the fins, Corona and floor ring keep orienting the visitor.

---

## E. Implementation architecture

**Authoring:**
- `assets-source/shadow-gallery/author_shadow_gallery.py` opens `light-court.blend` read-only and never saves it. It drops the legacy gallery from the bake context, then imports the approved Eclipse A GLB read-only as an occluder.
- It builds `SG_Static` (lightmapped), `SG_Glow` (emissive) and `SG_Shell` (roof), smart-UVs one 2048² atlas, and bakes two layers with the Light Court encoding:
  - **A:** laylight and sky;
  - **B:** grazers, coves, crown, joints, wash, ring, plinth lines, accent spots and the exhibits' own emitters.
- It exports `public/museum/shadow-gallery/`, plus `shadow-gallery.blend` (datablocks only) and an inventory.
- Shared configuration lives in `shadow-gallery.json`.

**Runtime (`components/astra/gallery.ts`):**
- `loadGallery` and `createGallery` mirror the approved Eclipse module.
- Materials reuse the scene's `mineral()` shader through a guarded patch. It:
  - adds lightmap layer B;
  - removes live direct diffuse and specular and hemisphere light, so the architecture takes light only from its bakes;
  - fogs toward the hall's own warm-dark air.
- Patch failure throws, so it cannot silently degrade.
- Light lines lerp with a wake curve (`runtime.wake` 0.14–0.32). An owner-tunable `standby` floor defaults to 0.
- `LEGACY_GALLERY` names the replaced Astra objects.

**`scene.ts` integration (+77/−22):**
- The Gallery loads in parallel with the Light Court and the Eclipse.
- Legacy objects are batched into a separate group. That group exists only for the one-time court reflection capture, so the approved exterior probe is identical, and is then removed and its geometry disposed.
- A second one-time capture builds the hall probe (p 0.6 state) for the Gallery materials.
- `pose()` calls `gallery.update(p)` and shifts the shared fog colour to the hall's air only over p 0.40 to 0.45, after the gate.
- Metrics report `galleryBytes`.
- The four legacy point lights are unchanged (§K, Risk R2).

**Lifecycle:**
- All geometries, materials, textures and both probe render targets are registered for disposal.
- Asset failure falls back to the semantic page.
- Three remounts give identical resource counts (§J).

**Visibility:** no progress-driven visibility. The Gallery group is hidden only during the one-time reflection capture at mount, exactly as the approved Eclipse is.

---

## F. Implementation details

**Added:**
- `components/astra/gallery.ts`
- `assets-source/shadow-gallery/`: `author_shadow_gallery.py`, `shadow-gallery.json`, `shadow-gallery.blend` (1 scene, Shadow Gallery datablocks only), `shadow-gallery-inventory.json`
- `public/museum/shadow-gallery/`:

  | File | Bytes |
  | --- | --- |
  | `gallery.glb` | 550,028 |
  | `gallery-daylight.jpg` | 299,689 |
  | `gallery-light.jpg` | 420,412 |

- `docs/shadow-gallery/`:
  - tools: `record.mjs`, `lifecycle.mjs`, `regression.py`, `aperture_isolation.py`, `heatmap.py`, `contact.mjs`
  - `verification/*.json`
  - `evidence/`: local only
- `docs/reports/PHASE_P2A_FORMAL_CLOSURE_2026-11-20.md`, this report, and `docs/handoffs/PHASE_P2B_SHADOW_GALLERY_HANDOFF.md`

**Modified:**
- `components/astra/scene.ts`
- `docs/astra/verify_geometry.py`: an optional `drop=` argument and Gallery zones. Defaults are unchanged.

**Preserved and untouched:**
- every protected Light Court file;
- `journey.json`;
- all Option A source and runtime files, including `eclipse.ts`;
- `museum.tsx` and `museum.module.css`;
- the exhibits, the Maker, the Archive and all content.

**Asset inventory:** `SG_Static` 6,652 vertices / 4,925 faces / 11 materials; `SG_Glow` 3,006 / 1,685 / 10; `SG_Shell` 4 / 1. Accent bake lights: 7 kW, 6 kW and 6 kW Cycles spots. The source-to-runtime hashes are in `verification/source-runtime-manifest.json`. Final bake: 2048², 256 samples, 1,553 s.

---

## G. Visual evidence

All captures are real Chrome 157 frames from the production build.

**G.1 Gallery.** In `evidence/final/gallery/`:
- clean frames `c-0.40` to `c-1.00`;
- UI frames `d-0.36` to `d-1.00`;
- mobile `m390-*` and `m360-vi-*`.

The establishing frame is `c-0.47`. Secondary views are `c-0.53`, `c-0.66`, `c-0.72` and `c-0.84`.

**G.2 Comparisons** (`evidence/comparisons/`):

| File | Shows |
| --- | --- |
| `02-gallery-before-after-desktop.png` | Before/after, desktop, p 0.43 to 0.84 |
| `03-gallery-before-after-mobile.png` | Before/after, 390 EN and 360 VI |
| `04-concept-correspondence.png` | `03_shadow_gallery.png` beside real-time p 0.47 and 0.66 |
| `05-eclipse-to-gallery-transition.png` | Approved Option A beside P2B, p 0.33 to 0.43 |
| `01-exterior-doorway-crops.png` | Approved post-P2A beside P2B doorway, enlarged |
| `06-recording-contact-desktop.png`, `07-recording-contact-m390-vi.png` | Chrome-decoded contact sheets of the recordings |

**G.3 Exterior doorway: owner decision.** The approved Option A circle showed the legacy gallery as a pale, hazy field behind Hospitality. Through the same circle, the Shadow Gallery reads as a near-black disc with Hospitality floating in it (`01-exterior-doorway-crops.png`). This is:
- inside the doorway region already approved for P2A;
- caused only by the new Gallery's content and tone;
- not caused by any geometry, light spill or obstruction outside the doorway.

It is still a visible change to the approved Arrival composition, so I have not treated it as accepted. Restoring the pale disc would require re-hazing the Gallery, which is the defect this phase removes. A dimmed standby light is available as a single config value (`runtime.standby`). Tested at 0.4, it added only faint floor-ring points in the disc, so it is shipped at 0.

**G.4 Concept correspondence** (qualities now in the real-time scene):
- a sweeping overhead curved form with real mass and attachment;
- a dark mineral and bronze hall;
- warm light from above, justified by the laylight;
- illuminated floor boundary arcs;
- a reflective dark floor;
- grounded, differentiated plinths in a hierarchy;
- depth through rhythm and darkness.

Not achieved (no literal fidelity is claimed):
- the concept's sculptural exhibits (P3 scope);
- its glass and translucency layers;
- its brighter specular sparkle;
- its curved enclosing back wall: the protected rectangular envelope and the fixed camera keep the hall orthogonal.

**G.5 Recordings** (`evidence/final/motion/`): unedited native-wheel takes, Eclipse (p 0.30) → Gallery → Freight approach (p 0.64) → Gallery → Eclipse.

| Take | Range | Frame intervals | Page errors |
| --- | --- | --- | --- |
| desktop 1440×900 EN | 0.298–0.643 | p50 4.2 ms, p95 4.3, max 8.4 | 0 |
| mobile 390×844 VI | 0.298–0.643 | p50 4.2 ms, p95 4.3, max 12.3 | 0 |

Each take begins with page load and one seek to 0.30. The contact sheets show continuous forward and reverse travel.

**G.6 Continuity sweeps.** Dense progress sweeps were run on settled frames every Δp 0.002 from 0.36 to 0.62:
- desktop: 131 frames, 0 flagged, maximum neighbour ratio 1.23, at the range end;
- 390 VI: 131 frames, 0 flagged, maximum 1.34.

There are no pops and no visibility toggles. The geometry is always present.

---

## H. Protected baseline verification

**H.1 Bytes.** All checks are after implementation (`verification/protected-and-option-a-after.json`, `owner-untracked-after.json`):
- 8/8 protected Light Court hashes match;
- 8/8 Option A source and runtime hashes match;
- 633/633 pre-existing untracked owner files are unchanged.

**H.2 Exterior acceptance views** against the post-P2A baseline (`verification/protected-exterior-regression.json`; heatmaps in `evidence/final/masks/protected-heat/`). Pixel counts are pixels changed by more than 8/255:

| Frame | Inside doorway | Outside doorway | Max difference outside |
| --- | --- | --- | --- |
| Desktop Arrival `hero` | 1,886 | 0 | 0 |
| Clean `clean` | 1,889 | 0 | 0 |
| Courtyard Approach | 8,421 | 0 | 0 |
| Mobile 390 Arrival | 4,507 | 0 | 0 |
| Mobile 360 Arrival | 3,948 | 0 | 0 |
| Mobile 360 VI Arrival | 3,948 | 0 | 1 |

Pixel identity relative to pre-P2A is not claimed. Diagnostic, non-acceptance views:
- `diag-low` changes only inside the gate circle;
- the aerial `diag` and `diag-rear` views change only on the new Gallery roof, which replaces the legacy roof and slot.

**H.3 Eclipse.** I compared against the approved Option A evidence frames, 28 frames from p 0.13 to 0.47 on desktop, 390 and 360 VI (`verification/eclipse-regression.json`, `eclipse-aperture-isolation.json`, heatmaps in `evidence/final/masks/eclipse-heat/`):
- Every change above 8/255 lies inside the gate aperture, where the Gallery is seen, or in two 1–2 px seams at the gate wall's floor corners through which the Gallery shows.
- The gate stone, voussoirs, bronze lip, corona joint, flutes, soffit and floor are unchanged.
- Outside the aperture, bloom from the new Gallery content shifts some pixels by at most 8/255. For example, d-0.36 has 1,730 pixels at 3–8 levels.
- No new geometry intersects the aperture.

**H.4 Clearance** (`verification/geometry-camera-final.json`; Blender BVH, 2,001 samples per profile, near 0.3 m, with the Eclipse A and Gallery GLBs and the legacy gallery dropped):

| Check | Desktop | 390 | 360 |
| --- | --- | --- | --- |
| Global minimum (approved Eclipse gate, unchanged) | 1.048 m | 1.053 m | 1.054 m |
| Gallery minimum, p ≥ 0.43 (mouth reveal at p 0.432) | 1.22 m | 1.19 m | 1.19 m |
| Eye height | ≥ 1.715 m | ≥ 1.543 m | ≥ 1.543 m |
| Path collisions | 0 | 0 | 0 |

**H.5 Other chapters.** Freight, Hospitality, Portal and Maker keep their exhibit geometry and content; the Maker keeps its live light. The recovery harness's open-state and interaction checks pass for all three exhibits.

---

## I. Performance assessment

Single cold runs on one machine (`verification/performance.json`). These are not physical-mobile measurements and not budgets.

| Metric (desktop, p 0.47) | Baseline | P2B |
| --- | --- | --- |
| Draw calls | 123 | 144 |
| Submitted triangles | 228,928 | 217,842 |
| Geometries / textures | 71 / 25 | 92 / 28 |
| Mobile 390 draw calls, p 0.47 | 103 | 123 |
| Download | — | +1,270,129 B (GLB 550 KB + lightmaps 300 + 420 KB) |
| Recording frame interval | — | p95 4.3 ms on desktop and 390 |
| Peak CPU encode | — | about 1.1 ms |

- Readiness swung from 935 to 2,292 ms across single desktop runs (baseline 2,119; mobile 792 → 903–954). The variance comes from shader-cache warmth, so no reliable readiness delta is claimed.
- Two one-time PMREM captures run at mount: the court capture as before, plus the new hall capture.
- Triangles fall because the legacy blockout is removed and only the roof casts the sun's shadow.

---

## J. Accessibility and functional validation

| Check | Result |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS: 0 errors, 1 pre-existing warning in the untracked Codex file `docs/eclipse/capture-continuity.mjs` |
| `npm test` | PASS: 4 files, 25/25 tests |
| `npm run build` | PASS: 18/18 pages |
| Prettier on touched code and config | PASS |
| `docs/astra/verify-recovery.mjs` (3281 flag-on / 3282 flag-off) | PASS 24/24: keyboard chapter navigation, mobile EN/VI, reduced motion, no-JS, no-WebGL, Light Court asset failure, context loss, route-exit cleanup, VI skip link, flag-off museum 404 and Archive 200. 0 axe violations in 5 states; 0 page errors |
| `docs/shadow-gallery/lifecycle.mjs` | PASS 4/4: Gallery GLB, daylight and light map failures each fall back with the scene disposed and 3 articles present; 3 remounts keep identical counts (92 geometries / 28 textures / 120 calls at p 0.6) |
| `npx playwright test` (Archive and Phase 1.4) | PASS 28/28 |
| Flag isolation (direct requests) | `/en` and `/vi` museum: 404 flag-off, 200 flag-on; `/en/work` 200 |
| Geometry clearance | PASS (§H.4) |

Not run:
- physical mobile devices;
- screen-reader manual pass;
- Safari and Firefox.

---

## K. Artistic self-critique

**Successful:**
- A real hall with structure, rhythm and darkness that reads as rich rather than empty.
- The Corona gives the museum a second circular event after the Eclipse gate, and the circle-within-circle view from the Eclipse is the strongest new moment.
- The material language is shared with the Light Court and Eclipse.
- The plinths differ in silhouette and character.
- The polished floor now carries reflections.
- Mobile portrait frames are composed rather than cropped, with the Corona crowning the frame.

**Below intent:**
1. The exhibits are the legacy placeholders, lit live and much brighter than the hall. The Freight slab still crowds the 0.47 frame. This is owned by P3, but it currently pulls the eye.
2. The Corona's outer face reads heavy and slightly mottled from directly below. The crown wash fades within about 2 m.
3. The Maker niche is now dark and slab-like compared with the previous bright backdrop. It is calmer, but heavier than ideal.
4. Floor reflections come from one cube probe, so they lack parallax. They are plausible, not exact.
5. The concept's luminosity, glass layering and sparkle are not matched.
6. The Exterior doorway reads as a dark disc (§G.3).

**Not visually validated:** physical phones, high-DPR GPU cost, and long-session thermals.

---

## L. Risk register

| # | Risk | Type | Mitigation / status |
| --- | --- | --- | --- |
| R1 | The doorway disc darkening is judged an unapproved Exterior change | Creative / preservation | Owner decision (§G.3); `runtime.standby` knob; quantified |
| R2 | Legacy point light leaks into the approved Eclipse frames | Technical | All four lights kept unchanged; Gallery materials ignore live light; documented constraint for P3 |
| R3 | Fog quirk: the shared fog never follows `air` | Technical | Left untouched for the Exterior and Eclipse; the hall uses its own fog plus a transition after the gate |
| R4 | Legacy objects remain inside the protected GLB and are filtered by name at runtime | Maintainability | `LEGACY_GALLERY` regex and a drop list in the clearance tool; a future protected re-export must keep the names or update the regex |
| R5 | +1.27 MB download and +21 draw calls | Performance | Measured; KTX2/WebP lightmaps or a 1536 layer A are options |
| R6 | Three.js shader chunk drift | Technical | The patch throws on mismatch (see `HEMI`/`DIFFUSE` constants) |
| R7 | 170 MB of local evidence | Operational | Uncommitted by design; review package checksummed |
| R8 | `ACTIVE_PROJECT_CONTEXT.md` is stale | Operational | Reported; not changed |

---

## M. Next actions

1. **Owner:** rule on the Exterior doorway disc. Options: accept it, or request a standby glow or another treatment.
2. **Owner:** review the Gallery frames and recordings for artistic acceptance.
3. **Optional refinement** (within P2B, at owner request): a stronger crown wash on the Corona's outer face, a brighter Maker niche wash, and lightmap compression.
4. **Commit only on approval.** Intended paths:
   - `components/astra/gallery.ts`, `components/astra/scene.ts`, `docs/astra/verify_geometry.py`;
   - `assets-source/shadow-gallery/*`, `public/museum/shadow-gallery/*`;
   - `docs/shadow-gallery/*.mjs|*.py`, `docs/shadow-gallery/verification/*.json`, excluding `recovery/*.png`;
   - the two reports and the handoff.

   Exclude: `docs/shadow-gallery/evidence/`, the untracked P2A alternatives, Codex files, and other owner files.
5. P3A may begin only on owner instruction.

---

## N. Final verdict

**`P2B_ARTISTIC_REVIEW_READY`**: the complete scoped implementation is ready for the owner's visual review, subject to the doorway decision in §G.3. It is not artistically accepted until the owner says so.
