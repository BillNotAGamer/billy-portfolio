# Arrival A2 — original Blender assembly

Task `MUSEUM-P2A-S0-A2-BLENDER-ASSET-VALIDATION-001`. Original authored geometry/materials by OpenAI Codex for Billy Museum, 2026-11-16 Asia/Bangkok. No downloaded model, photograph, texture, HDRI, concept pixels, client evidence or portrait.

Authoritative editable project: `assembly.blend`, Blender5.3.0. Reproducible authoring: `author.py`, run from the repository root using the owner-installed executable:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python assets-source/arrival-a2/author.py
```

Preserve reviewed artifacts before regeneration. Script overwrites only its named A2 outputs; it does not delete workspace files or change Blender installations/preferences. Blender creates its own `.blend1` backup; this is not the review authority.

All mesh authoring is reproducible Blender Python, with no manual GUI refinement claimed. Mineral is a custom concave notched extrusion matching the accepted R1 footprint, 0.29 units thick with0.045 bevel and four segments. Bronze supports have a custom L cross-section,0.14 thickness and0.018 bevel, extending behind the slab to make an actual connection instead of isolated fins. Glass is a0.055-thick pane with0.008 polished bevel. Scale is interpreted as meters; object scales are1. Applied triangulation, bevel and weighted-normal modifiers leave editable mesh geometry. Smart-project UV islands replace A1's planar paint projection. All objects live in `A2_AUTHORED_ASSEMBLY`; origins are the common architectural assembly datum, with world-space vertices.

The source coordinate mapping is explicit: Three `(x,y,z)` becomes Blender `(x,-z,y)`; glTF Y-up export returns the same Three coordinates. Browser applies the existing group Y rotation -0.08. No whole-scene camera/light transform is exported or changed. Two deeper connected supports and a thicker pane are deliberate local geometry differences; primary silhouette and surrounding installation remain the baseline.

Mineral source nodes separate slow ivory tone variation, fine physical bump and independent roughness response. Cycles CPU24-sample bakes produce independent1K albedo (sRGB), tangent normal (non-color), roughness (non-color) and true geometric AO (non-color). The source node network remains retained as `Mineral_SOURCE_nodes`; the wing uses `Mineral_BAKED_gltf`. Original source PNGs and packed original images remain1K. Delivery copies are512²; exporter packs AO/roughness/metallic into one glTF image, so final GLB contains three PNGs rather than four.

Bronze uses metallic0.96/roughness0.34 with a restrained brown-metal base. Anisotropy is deliberately not used, avoiding unsupported export assumptions. Glass uses dielectric IOR1.5, roughness0.055, transmission1, plus explicit glTF Material Output Thickness0.055. Actual export includes `KHR_materials_transmission` and `KHR_materials_volume`; default IOR1.5 need not be emitted as an extension. Browser transmission remains screen-space, without caustics or reliable offscreen refraction. Native Blender previews use separate diagnostic area lighting and are not browser fidelity proof.

Runtime artifact: `public/prototype-assets/arrival-a2/assembly.glb`, version a2-2,699,880 bytes. It is fixed code-owned T1 art, not a CMS upload/private asset. No external image/buffer URI. `?asset=a2&light=b` opts in; R2 default and A1 remain. Lazy GLTFLoader comes from the existing pinned Three package. Blender-specific noise/bump nodes are baked, not silently dropped. AO association and material values are independently inspected in the export JSON. Bevel geometry is applied/exported; all primitives include normals, tangents and UVs.

Evidence under `docs/phase-2a-s0-a2/`: actual Cycles overview/detail PNGs, API-derived node diagram/JSON, actual UV-layout SVG, GLB JSON/normal validation, fresh-import and native-reopen logs. The native project reopens with four meshes and all original/delivery images packed. Default Blender bundled grease-pencil brush-library relative-path warnings appear during save; those unused references do not supply assembly textures or GLB resources. Initial export/tangent warnings and full-resolution trial are preserved separately.

Delivery textures are not physically measured mineral scans. Baked AO includes only this small assembly, not the surrounding Folio Core; some contact/lighting gaps therefore remain. This workflow is partially validated; no full Arrival acceptance or complete asset rebuild authorized. See the A2 report before reuse.
