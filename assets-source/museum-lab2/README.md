# LAB2 original editable camera sources

Original Blender5.3 curves; no external models, textures or concept pixels. World Y-up is exported from Blender(x,z,-y). The architectural kit is original Three geometry. Initial three-curve source living-museum.blend is preserved; final living-museum-polish.blend adds mobile look framing only.

To export the currently loaded/edited final source, run from the prototype root, choosing an output that does not exist:

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background assets-source/museum-lab2/living-museum-polish.blend --python assets-source/museum-lab2/export_review.py -- NEW-camera-review.json
```

The exporter refuses overwrite. Recheck321 samples, coordinate/progress parity and clearance before promoting any new path. Desktop/mobile positions and targets re-export with exact parity for this revision. Initial authoring/polish scripts also protect their named outputs; do not run them over reviewed assets.

Prototype preview:

```powershell
$env:BILLY_MUSEUM_LAB2='1'
npm run build
npm run start -- --hostname 127.0.0.1 --port 3212
```

Visit /museum-lab/living-museum/en or /vi. No runtime Blender is needed. The known Next security notice remains separate and unresolved. Retry success does not remediate it. No final artwork or deployment approval is implied.
