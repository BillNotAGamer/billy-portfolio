# Runtime and asset-generation requirements

## Runtime

| Requirement  | Version                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Node.js      | 24 or later (`package.json` engines; Netlify `NODE_VERSION = "24"`)                                                |
| Dependencies | `npm ci` from `package-lock.json` (Next.js 16.4, React 19, three.js 0.187, Better Auth, Drizzle, Zod, postgres.js) |
| Fonts        | Newsreader and Be Vietnam Pro, self-hosted from the `@fontsource` packages (`app/fonts.ts`)                        |
| Services     | Supabase PostgreSQL and ImageKit (`docs/operations/ENVIRONMENT.md`)                                                |

The application needs nothing from `assets-source/` at run time except `museum.json` (imported by
the renderer and tests). The runtime building lives in `public/museum/architecture/`:

| File                                                                              | Made by                          |
| --------------------------------------------------------------------------------- | -------------------------------- |
| `museum.glb` (geometry, 4.1 MB)                                                   | `author_museum.py`               |
| `museum-exterior.jpg`, `museum-interior.jpg`, `museum-collection.jpg` (lightmaps) | `author_museum.py` (Cycles bake) |
| `tex/*_c.webp`, `tex/*_n.webp`, `tex/{leaf,grass,shrub}.webp`, `tex/sky.webp`     | `process_assets.py`              |
| `components/astra/facade-lines.ts` (loading linework)                             | `facade_lines.mjs`               |
| `public/og/billy-{en,vi}.jpg` (Open Graph artwork)                                | `scripts/og-artwork.mjs`         |

## Regenerating

Run everything from the repository root.

1. **Source textures** (CC0, ≈ 140 MB, not in Git):
   `python assets-source/museum/fetch_assets.py` downloads what is missing and verifies every file
   against `assets-source/museum/external/manifest.json` (`--verify` checks offline). The same
   files are in the release archive (below).
2. **Runtime textures:** `python assets-source/museum/process_assets.py` writes
   `public/museum/architecture/tex/` and `external/runtime-manifest.json` (sizes and sources; a unit
   test checks both).
3. **The building** (Blender 5.3, Cycles; an OptiX GPU bakes in ≈ 12 minutes):
   ```
   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup \
     --python assets-source/museum/author_museum.py -- bake=1 lm=2048 samples=256
   ```
   - `bake=1` re-bakes and **overwrites** the lightmaps; `bake=keep` rebuilds geometry and the
     journey clearance checks and keeps the baked lightmaps (restore the `bake` record of
     `museum-inventory.json`); `bake=0` overwrites the lightmaps without baking — avoid it.
   - Any change to exterior or interior geometry requires a re-bake.
   - The three signature works come from `signature_collection.py`; journey keys, beats, plan,
     sun, sky and lightmap settings from `museum.json`. The script also writes `museum.blend` and
     `museum-inventory.json`.
   - `tone.py` applies the browser's display transform to a scene-linear Cycles frame (used to
     compare Cycles references with the browser).
4. **Loading linework:** `node assets-source/museum/facade_lines.mjs` after any change to
   `museum.glb` (a unit test compares the GLB hash).
5. **Open Graph artwork:** start a production build, then `node scripts/og-artwork.mjs <url>`.

## Large sources outside Git (D58)

Kept in the verified release archive
`../_billy_museum_checkpoints/RELEASE_ARCHIVE_20261204/` (SHA-256 manifest), not in Git:

- `assets-source/museum/museum.blend` (the authored Blender scene; regenerable by step 3),
- `assets-source/museum/external/**` (CC0 source textures, models and the 4K HDR sky; re-downloadable
  by step 1),
- `assets-source/og/light-court-arrival.jpg` (the render behind the Open Graph artwork, regenerable
  by step 5),
- `assets-source/museum/museum-leaves.png` (an earlier leaf atlas no current script uses).

Restore them to the same paths before re-authoring. Provenance and licences:
`THIRD_PARTY_NOTICES.md`.
