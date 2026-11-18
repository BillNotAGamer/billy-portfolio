# Astra seven-chapter 3D Museum — preservation manifest

Status: **engineering foundation preserved; artwork NOT ACCEPTED.** See `docs/handoffs/ASTRA-FULL-3D-MUSEUM-RECOVERY.md` for the full recovery handoff, verification and the artistic deficiency list.

This checkpoint keeps the smallest source set that reproduces the working experience at `/{en|vi}/museum` (served only with `BILLY_ASTRA=1`). A later creative agent may redesign the artwork freely. The runtime contract it must keep, or deliberately replace, is described below.

## Retained (committed)

| Role                     | Path                                                                                    | Notes                                                                                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Route (flag-gated)       | `app/(site)/[locale]/museum/page.tsx`                                                   | 404 unless `BILLY_ASTRA=1`; `noindex`; public fixture content only                                                                              |
| Editorial/UI overlay     | `components/astra/museum.tsx`, `components/astra/museum.module.css`                     | Seven chapters, EN/VI, keyboard chapter nav, reveal interactions, no-JS/no-WebGL collection                                                     |
| Three.js renderer        | `components/astra/scene.ts`                                                             | Loads GLB, batches static architecture per material, scroll-seeked camera, full disposal/fallback lifecycle                                     |
| Camera pipeline          | `assets-source/astra/journey.json`                                                      | Nine key poses + stops; imported by `scene.ts` at build time and by the Blender script as editable curves                                       |
| Blender authoring source | `assets-source/astra/author_museum.py`                                                  | Builds from factory settings → writes `museum.blend`, `public/museum/astra/museum.glb`, `ASSET_INVENTORY.json`, Cycles render                   |
| Blender scene            | `assets-source/astra/museum.blend`                                                      | Output of the script above (Blender 5.3)                                                                                                        |
| Runtime asset            | `public/museum/astra/museum.glb`                                                        | 1.71 MB, 248 meshes, no cameras/lights, no embedded paths                                                                                       |
| Browser verification     | `docs/astra/verify-recovery.mjs`                                                        | 24 checks: frames, interactions, keyboard, disposal, mobile EN/VI, reduced motion, no-JS, no-WebGL, asset failure, context loss, flag isolation |
| Motion recording tool    | `docs/astra/record-motion.mjs`                                                          | Continuous native-wheel journey recording (expects servers on :3271 flag-on / :3272 flag-off)                                                   |
| Geometry verification    | `docs/astra/verify_geometry.py`, `docs/astra/verify_topology.py`                        | Run in Blender against `museum.blend` + `journey.json`                                                                                          |
| Verification records     | `docs/astra/verification/geometry-camera.json`, `docs/astra/verification/topology.json` | Camera clearance ≥ 1.55 m (desktop and mobile); expected open glazing only                                                                      |
| Asset/reference receipts | `docs/astra/ASSET_INVENTORY.json`, `docs/astra/REFERENCE_RECEIPT.json`                  | Object inventory; SHA-256 and status of the art references (APPROVED / PROPOSED)                                                                |
| Handoff                  | `docs/handoffs/ASTRA-FULL-3D-MUSEUM-RECOVERY.md`                                        | Recovery state, verification, defects, preview instructions                                                                                     |

Five text files were Prettier-formatted for this checkpoint. Formatting caused no semantic change: the four JSON files parse to identical data, and `record-motion.mjs` still parses. Their pre-format bytes are in the external backup.

## Excluded (not committed) and where it lives

Everything excluded is **still on disk, untracked**, in this worktree, and is also preserved outside Git:

- `_billy_museum_checkpoints/ASTRA_RECOVERY_20261118_195156/` holds all 173 Astra files as found, with `SHA256SUMS.txt`.
- `_billy_museum_checkpoints/ASTRA_PRESERVATION_20261118_203131/` holds Claude's later recovery evidence (screenshots, logs) and the pre-format text files.

| Excluded                                                                                                                                     | Reason                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `docs/astra/evidence/**` (≈63 MB: screenshots, `.webm` recording, Blender renders, logs)                                                     | Disposable/regenerable evidence and duplicate screenshots                                     |
| `docs/astra/references/*.png` (4 × ~2.5 MB Light Court art)                                                                                  | Duplicates of external art binaries (RC1 checkpoint); hashes kept in `REFERENCE_RECEIPT.json` |
| `docs/astra/verification/*.log`, `*-exit.txt`, `*commands.json`, `claude-recovery/`                                                          | Historical command logs (already summarised in the handoff)                                   |
| `assets-source/astra/author_museum_v1..v3.py`, `author_museum_before_normal_fix.py`, `museum-v1..v3.blend`, `museum-v1.glb`, `museum.blend1` | Superseded iterations and the Blender autosave                                                |
| `docs/astra/capture*.mjs`, `check-lighting.mjs`, `verify-browser.mjs`, `verify-review.mjs`, `verify-delivery.mjs`                            | Superseded by `verify-recovery.mjs`, which is the delivery verifier plus 3 checks             |

## Reproduce

PowerShell, from the worktree root:

```powershell
npm run build; npm run build        # first attempt stops on the known Next.js 16.4.3 security advisory
$env:BILLY_ASTRA = "1"; npx next start -p 3281 -H 127.0.0.1    # flag-on
# second shell, flag-off:  npx next start -p 3282 -H 127.0.0.1
node docs/astra/verify-recovery.mjs # writes docs/astra/evidence/claude-recovery/
```

Regenerate the 3D asset (this overwrites `museum.blend`, the GLB, `ASSET_INVENTORY.json` and the Blender render):

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --python assets-source/astra/author_museum.py
```
