# M0 neutral maquette provenance and reproduction

Original Blender5.3 authoring from AD1 proportional relationships. Not SVG extrusion, a new conceptual direction, production geometry or accepted art. No downloads, textures, private media or concept pixels. Neutral rough clay values distinguish eight families; M2 uses diagnostic alpha, not final glass. No PBR realism or cinematic-light acceptance.

Final editable review source: `maquette-review.blend`. Final runtime: `public/prototype-assets/arrival-m0/maquette-final.glb` and `silhouette-final.glb`. Native18 closed solids map to22 glTF material-group primitives after CSG. Eight families,4,442 authored triangles; no images/external URIs. Source hierarchy `FOLIO_M0`, per-object `family` property. Support seats belong to B1 hardware even where names identify F1/F2 contacts. `evidence/verified-assembly.json` gives the exact mapping, volumes, manifold checks, receiver rebates, voids and corridor samples.

Single maquette construction/audit chain, not alternative artistic candidates:

1. `author.py`: original spatial solids, wedge ledgers, nonparallel spine/return, true cut openings, neutral panes, initial topology and orthographic renders. Editable `maquette.blend` retained.
2. `clearance.py`: extend two bearing seats and cut pane-normal clearance in surrounding solids; exact overlap audit identifies intended lap contacts and an unintended pane crossing. Saves `maquette-clearance.blend`.
3. `resolve-joints.py`: recess explicit receivers at the audited contacts and stop the cross pane short of the tall pane; saves `maquette-resolved.blend`. Initial silhouette save failed because an unused black material was absent after native reload; fixed by explicit material creation/fake user. Partial export and failed log retained. This pass exposed one coplanar nonmanifold receiver seam.
4. `finish-seam.py`: rebuild only M1's upper receiver as a clean local solid, with .02 reveal from the return; re-cut glazing slots and rerun full pairwise intersection/topology audit. Saves `maquette-final.blend`, final GLBs, plan/elevation/side and three void views. No remaining overlaps above1e-5 ratio-unit³; all18 solids have positive volume/zero nonmanifold edges. These are numerical checks, not structural certification.
5. `camera-lock.py`: separate camera-matched review source, no asset change. First reload metadata write held an obsolete bpy reference; native save succeeded, metadata failed. Corrected script and `verify-native.py` independently reload final/review files and prove matching geometry hashes. Final read-only verification is `NATIVE_RELOAD.json`.
6. `corridors.py`: finite static25-ray opaque coverage per candidate; no animation or collision engine.

Use the existing executable with background/factory-startup and each stored Python script, from the prototype root. Exact command prefix:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python assets-source/arrival-m0/author.py
```

Repeat with the other script filenames in the order above only in new named output directories. Native-output guards protect existing files; preserve supplied evidence and adjust output paths before regeneration. No system preferences saved, no installs. Blender future `use_nodes` warnings and all first failures retained. No need to rerun authoring to review the supplied native source.

Review camera matches P1's off-axis canvas framing: browser(-12.5,8,17) toward(0,3.5,0),FOV30,groupY-.08. Native camera inverse-rotates the group;24mm vertical sensor,41.8501mm lens/shift(-.375716,-.00252058) extends canvas927px/y30 to full992px frame. No artistic camera adjustment. Three browser `view=v1/v2/v3` poses are explicitly diagnostic, FOV36; never substitute them for the controlled comparison. No source pose or camera stored in CMS content.

GLB fixed opt-in routes: `/prototype/arrival/en?asset=m0`, `/vi?asset=m0`, `asset=m0-silhouette`; prototype flag required. Local production evidence on3211. Default R2 and all historical modes preserved. M0 loads only one fixed selected asset and no historic model. Demand rendering, disposal, context-loss and semantic fallback remain.

**Recommendation C — Art Direction Not Validated.** Real spatial openings and joints are improved, but the complete image remains plate/frame/stand-like. Do not start another automatic modeling/material loop. Seek professional architectural concept/modeling input and an approved camera-locked clay composition before further production. D01 not accepted; S1 unauthorized.
