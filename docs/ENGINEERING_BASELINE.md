# RC1 engineering baseline

Source: accepted LAB1/LAB2 commit `4b9d0ee45a7c0fdc66720d6519d4e0f6f3e8b25d`, not the dirty experimental tree. No new dependency or framework is introduced.

| Donor                                                            | Active boundary                                                                                                   | Verification                                    |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| LAB1/LAB2 scene sample/validation logic                          | `lib/museum/camera-path.ts`: finite/versioned input, interpolation, desktop/mobile fallback, reduced-motion steps | Unit boundary/fixture tests                     |
| LAB settling, DPR, resize, visibility, cancellation and disposal | `components/museum/camera-preview.ts`: one owned renderer, RAF while settling, safe context-loss fallback         | Focused browser checks                          |
| LAB semantic/native-scroll island                                | `components/museum/camera-check.tsx`                                                                              | Keyboard, reduced motion, no-JS, no-WebGL, axe  |
| LAB native camera sources and JSON                               | `assets-source/camera/`, `public/museum/camera/`                                                                  | Exact committed blobs, Blender re-export parity |
| Existing Phase 1.4                                               | Existing public app/components/content and tests unchanged except test isolation                                  | Portfolio and showcase Playwright suites        |

Historical full scenes, rendering study modes, GLBs, textures and review captures are excluded from this branch. No rejected artwork is loaded. Grid/Axes helpers are strictly diagnostic. This is a small extraction, not a replacement scene framework. glTF remains available through installed Three.js; no old GLB dependency is required for the retained functionality.

## Camera reproduction

Both `.blend` files are original Billy-authored curves from the accepted checkpoint. LAB1 has 241 samples; LAB2 has 321 and independent mobile/look curves. No third-party model/texture or client media is included. Source Blender version/tooling: installed `C:/Program Files/Blender Foundation/Blender 5.3/blender.exe`. Native sources remain editable. Ownership/usage: original project work for Billy; Three.js/font/package licenses remain with their dependencies. Reference artworks are excluded from runtime asset directories.

Example PowerShell (choose a NEW output, never overwrite a reviewed fixture):

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe' --background assets-source/camera/lab2-reference.blend --python assets-source/camera/export_path.py -- lab2 "$env:TEMP/billy-lab2-new-review.json"
```

Use `lab1` and the corresponding source for LAB1. Blender Z-up -> Three.js Y-up is `(x,z,-y)`. The source curve coordinates/handles are authoritative for these reference fixtures. Progress is arc length over the full LAB1 path or four LAB2 intervals `[0,.22,.48,.70,1]`. `t` is Bezier parameter, not scroll progress. The exporter uses world transforms and explicit sample counts. Metadata/JSON formatting may differ; all pose/progress numbers must match the fixture. RC1 verified zero numeric difference with Blender 5.3.0.

The diagnostic has a fixed reference FOV (44 LAB1 / 48 LAB2), near/far .1/180, no editorial camera offsets and no museum lighting. It intentionally tests sample/lifecycle validity rather than reproducing the old artistic scene. Old adaptive FOV, rejected exterior transforms and Eclipse assumptions are not production contracts. Future camera tuning requires new geometric/artistic evidence.

## Isolation and reproducibility

A fresh checkout contains every required runtime asset and both native sources. `npm ci` needs npm/cache access; no Blender installation is needed to build/run/test the application. Blender 5.3 is needed only to edit/re-export camera fixtures. No `.env` file is required. Do not make symlinks to dependencies or build output in another worktree.

Normal configuration returns 404 for engineering and removed prototype routes. The internal route accepts only `profile=lab1|lab2`, uses fixed local asset URLs, no arbitrary remote model loading, and no client data. Asset-fetch failures retain semantic navigation; context loss disposes and requires page reload to retry. No automatic context restoration or animated GPU performance acceptance is claimed.

Default Playwright selects current functional regression suites. Other retained Phase 1 test sources are historical compatibility/evidence tools, not default implementation authority; do not run evidence generators into active docs without a new scoped task. Production backend, authentication and CMS contracts remain untouched. Next security maintenance must be resolved before future release.
