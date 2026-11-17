# LD1 — geometry-preserving Cycles diagnostic

Task `MUSEUM-P2A-S0-LD1-LOOKDEV-DIAGNOSTIC-001`. Original diagnostic scene authored in the existing Blender5.3 installation. No downloaded assets, source replacement, texture-authoring loop or runtime export. The final scene uses the **exact P1 delivery geometry and assigned material inputs**.

- `lookdev.py`: opens `assets-source/arrival-p1/g2/hero-delivery.blend`; fingerprints the eleven asset meshes, transforms, normals, UVs and assignments; matches the browser off-axis perspective; adds physical floor, three area lights and low studio world; renders256-sample adaptive/denoised Cycles.
- `lookdev.blend`, `cycles-beauty-linear.exr`: first saved scene/linear result; finite floor created an unwanted horizon. Its raw PNG remains in LD1 evidence.
- `studio-ground.py`: one bounded staging correction, replacing only the diagnostic floor with a seamless54-vertex/26-quad cove. Keeps asset/materials/camera/lights unchanged. No sculptural geometry is added.
- `lookdev-studio.blend`, `cycles-studio-linear.exr`: final editable scene and linear result. No native P1 file was saved over. Both native scenes keep the packed P1 textures.
- `inspect-scene.py`: reopens the final `.blend` and verifies all original asset data against the before-lookdev fingerprints.

Exact executable: `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`, actual5.3.0 hash02f0899d78e3. Successful runs and warnings are in `docs/phase-2a-s0-ld1/`. First render explicitly selected OptiX/RTX3070Ti Laptop and took49.89s. Final studio render took82.22s; scene requested GPU, but the second process did not re-enumerate backend preferences. Its actual compute backend is **NOT VERIFIED**. These durations are not a hardware-speed comparison. No system/user preferences were saved.

## Reproduction

The generators deliberately refuse an existing native output. Preserve the supplied files; use new named OUT/EVID paths in copies of the scripts for rerendering. From the prototype root, the original sequence was:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python assets-source/arrival-ld1/lookdev.py
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python assets-source/arrival-ld1/studio-ground.py
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python assets-source/arrival-ld1/inspect-scene.py
```

For reproducible GPU scheduling in a fresh process, explicitly select a verified Cycles backend before rendering; `.blend` device intent alone is insufficient. The second script preserved the scene setting but did not verify that backend. Do not claim it rendered on a specific device based only on `device: GPU` in its receipt. Node-based materials still use Blender's current `use_nodes` API; future-deprecation and HIP enumeration warnings are retained, not failed renders.

## Comparison conditions

Full-frame1586x992. Browser canvas1586x927 begins at y30; Blender camera sensor-fitVERTICAL,24mm height,41.8501358mm lens, shiftX-.3757159/shiftY-.00252058. Its extended vertical frustum covers the complete page while preserving every projected asset landmark. Camera inverse-rotates the browser's group rotation; asset transforms remain untouched. Maximum projected mesh-bound error0.0001483px. Cycles contains no DOM typography; no browser screenshot was composited into its beauty render.

P1 baked512px inputs remain assigned: no new material channels or roughness tuning. Cycles adds GI, area-emitter specular reflections and a physical receiving floor. AgX Medium High Contrast/exposure0 differs from Chrome ACES/exposure1.04. The comparison is a same-asset feasibility diagnostic, **not an isolated engine benchmark or color-calibrated pixel match**. Denoising/view-transform differences can also soften surface detail. Exact setup/defaults/links and camera calibration are JSON evidence; lighting-plan SVG is derived from actual scene data, not fabricated Blender GUI capture.

**Verdict B: core art direction is the dominant bottleneck for this bounded test.** Local optics/contact improve; the whole image still reads as broad plates around a regular frame. No conditional Three.js experiment was justified or performed. This does not prove that an expert could never obtain a stronger image from the asset. It does show that the present artifact has not earned another automatic renderer-refinement cycle. D01 remains NOT ACCEPTED; S1 unauthorized.

See the [diagnostic report](../../docs/reports/PHASE_2A_S0_LD1_LOOKDEV_DIAGNOSTIC_REPORT.md). No concept pixels appear in this scene, its materials or any runtime asset. The only new geometry is the studio environment, excluded from all asset fingerprints and never exported to the website.
