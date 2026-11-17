# C1 original architectural compositions

Task `MUSEUM-P2A-S0-C1-ARCHITECTURAL-RECOMPOSITION-001`, 2026-11-16 Asia/Bangkok. Original geometry authored with Blender Python for Billy Museum. No downloaded model, texture, HDRI, concept pixels, private portrait or client evidence.

Editable sources: `concept-a.blend`, `concept-b.blend`. Reproducible source: `author.py`. All modeling is scripted; no manual GUI refinement claimed. Custom concave slab profiles, oblique load-bearing volumes, explicit bevels/triangulation/weighted normals and UV islands are native editable meshes. These compositions are independently authored; existing Three.js primitive meshes were not exported/rearranged. Native files include diagnostic camera/light objects; GLB selection exports only the architectural collection.

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python assets-source/arrival-c1/author.py
```

Run from repository root. Preserve reviewed outputs first: this command regenerates named C1 files. It does not edit prior phase assets or Blender preferences. Runtime files are `public/prototype-assets/arrival-c1/a.glb`, `b.glb`, `a-clay.glb`, `b-clay.glb`. No texture images are embedded. This is a silhouette/space study, not detailed PBR production. All dimensions use the common architectural datum, unit object scales and Three `(x,y,z)` → Blender `(x,-z,y)` coordinates. Browser applies the existing group Y=-0.08 rotation once.

## A — Monumental Interlock

Nine purposeful meshes: a low ground counterweight, two differently oriented mineral piers, a thick cranked crown bridging them, an outward-projecting lower wing, an internal oxide tie, a rear bronze spine and two traversing glass planes. The crown and lower counterweight extend the silhouette leftward; the portal opening removes the large frontal sign-like face. Structural relationships are conceptual visual load paths, not verified construction engineering.

## B — Open Folio Architecture

Ten meshes: two splayed, stepped mineral leaves at yaw+0.55/-0.72 radians, a rear offset leaf, an exposed bronze hinge, two oxide ties, two glass leaves and two foundation/counterleaf masses. The opening is organized around a core rather than A's portal/crown. The large right leaf remains visually dominant in the shared camera, a known weakness rather than a third camera-based concept.

## Shared materials and optical approximation

Native palette uses warm mineral/taupe, dark bronze, oxide and dielectric glass. No noise/roughness polishing or new bake pipeline was introduced. Neutral GLBs use the same clay material for solid masses and faint transparent glass. Silhouette diagnostics exclude glass to assess load-bearing negative space; they are not identical to clay coverage masks.

Native palette GLBs retain physical transmission/volume materials. First browser studies exposed white screen-space transmission patches where the panes extend into transparent canvas/CSS paper background. The final comparison applies the **same** thin-alpha policy to both C1 palettes: transmission0, alpha0.18, depthWrite false, no glass shadow. This is a composition representation, not validated architectural optics. A2 retains its native physical material behavior. Restoring final glass requires an explicitly reviewed backdrop/delivery decision, not silently copying these study settings into production.

## Browser reproduction

Existing prototype flag, localhost3210 and production build conventions remain. Modes: `?asset=c1a&light=b`, `c1b`, `c1a-clay`, `c1b-clay`; R2 default/A1/A2 preserved. Only one fixed local GLB loads. C1 skips construction of old baseline meshes and procedural texture fields; failure shows the semantic/CSS fallback rather than allocating a hidden baseline. Shared loader remains the A2 implementation with a small fixed asset map.

Capture with `node scripts/capture-arrival-c1.mjs <new-stage-name> c1a`. It refuses an existing evidence directory. Shared camera and R2 Candidate B lighting are used for both; final and controlled frames are identical, with no special camera advantage. Mobile retains the established separate mobile camera/crop. `evidence/blender` contains real clay/side/silhouette renders; `evidence/shared` preserves the first native-transmission browser trial; `evidence/final` contains selected comparison evidence.

Disposal/cancellation/context fallback remain inherited from A2; dedicated tests check only the selected GLB is fetched and renderer geometry count equals its mesh count plus the ground. No retained-heap/VRAM/thermal or animation acceptance is implied. Blender5.3 deprecation warnings for `use_nodes` and unused bundled-brush relative-path warnings remain in authoring logs; update API usage before a future Blender6 upgrade. No installation was performed.
