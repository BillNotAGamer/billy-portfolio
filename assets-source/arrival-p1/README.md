# P1 Folio Core hero production

Original scripted Blender5.3 production derived from the owner-selected C1 Monumental Interlock. No downloaded geometry, textures, HDRIs, private media or concept-image pixels. Every visible mesh is code-authored through Blender's editable mesh API; there was no manual GUI refinement. Reference approval does not imply approval of these assets.

## Sources and derivatives

- `author-g1.py`, `g1/concept-a.blend`: first geometry placement, preserved.
- `author-g1-locked.py`, `g1-locked/concept-a.blend`: composition lock before material production. Eleven named meshes, 2,276 triangles; bevels, weighted normals, triangulation and smart-projected UVs. Crown, rear cantilever and foreground interface have separate structural roles.
- `export-silhouette.py`: first emission-only diagnostic; failed to export as black. Its actual white browser capture remains in the first G1 evidence.
- `export-locked-silhouette.py`: corrected Principled black structural-only export. Glass excluded intentionally.
- `author-g2.py`, `g2/hero.blend`: same geometry; editable original mineral node networks and eight independent 1K Cycles bakes. Crown and foreground have independent albedo/roughness/normal/AO. Other mineral surfaces use a shared honed material; bronze, oxide and glass are separate materials.
- `optimize-delivery.py`, `g2/hero-delivery.blend`: **final editable delivery source**. Reloads the real 512px PNG derivatives before packing/export. The initial copied images retained 1K packed bytes for albedo/normal; the first GLB and native source remain preserved. Do not substitute the first GLB for the optimized export.
- `inspect-delivery.py`: checks GLB headers, every embedded PNG dimension, absence of external URIs and exact position/normal/UV buffer parity with the G1 lock.
- Final runtime: `public/prototype-assets/arrival-p1/hero-optimized.glb`, 1,417,276 bytes, SHA-256 `72bfd0bfa7e19677169b132527ba3e05f218128957e4ca8aa4ffbd6350a2d210`. Six embedded 512px images; occlusion/roughness are packed by Blender's glTF exporter. Standalone delivery PNGs are reproducibility assets and are not fetched by the browser.

Blender models use Z up internally; the authored helper converts Y-up design coordinates and the exporter returns glTF Y up. Vertices have explicit model-space placement; object scales are identity. Keep the complete collection structure and UVs. The final source retains original 1K images and source materials alongside runtime materials; do not mistake source-resolution storage for GPU delivery dimensions.

## Reproduction

Run from the prototype worktree with the exact installed executable:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python assets-source/arrival-p1/author-g1-locked.py
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background assets-source/arrival-p1/g1-locked/concept-a.blend --python assets-source/arrival-p1/export-locked-silhouette.py
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python assets-source/arrival-p1/author-g2.py
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python assets-source/arrival-p1/optimize-delivery.py
python assets-source/arrival-p1/inspect-delivery.py
```

These generators write their named outputs. Preserve existing evidence and native files before rerunning, or adapt output paths to a new named production revision. Blender emits `use_nodes` future-deprecation and bundled brush-relative-path warnings; the recorded runs exited successfully. No application or dependency installation is needed for authoring beyond the already authorized Blender installation.

## Browser contract

With the process-scoped prototype flag enabled, use `/prototype/arrival/en?asset=p1` or `vi`. Default R2 and A1/A2/C1 modes retain their prior paths. P1 loads exactly one fixed local GLB; no historical model residency. `p1-g1` uses locked clay, `p1-silhouette` black structure, `p1-g1&view=depth` a diagnostic camera with FOV45. All remain prototype-only and noindex.

P1 glass exports native transmission/volume extensions: metalness0, transmission1, opacity1, IOR1.5, roughness.075 and thickness.04. The browser uses the original studio environment with glass environment intensity1.7. It renders an original paper field as an opaque scene-linear background matched to the existing CSS. An inverse of the installed r187 ACES fit prevents a second tone-map treatment through glass. This is screen-space physical transmission, not thin alpha, full ray tracing or multi-bounce architectural GI. Off-screen refraction and stacked-pane accuracy remain limitations. The initial pale-pane diagnostic is preserved.

No camera/shader/material code enters CMS fixtures. `paper-backdrop.ts` and renderer parameters are code-owned. Nothing in this asset is client evidence or a factual project screen. Semantic text, links, private-data boundaries and the no-WebGL/no-JavaScript path remain independent.

See the [production report](../../docs/reports/PHASE_2A_S0_P1_FOLIO_CORE_HERO_PRODUCTION_REPORT.md) and [internal G1 decision](../../docs/phase-2a-s0-p1/G1_DECISION.md). **D01 is not accepted; S1 remains unauthorized.**
