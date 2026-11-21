# Billy — The Museum of Built Worlds: Phase P2A Formal Closure

- **Phase:** P2A — The Eclipse (Option A), formal closure before P2B
- **Agent:** Claude Opus 5.5
- **Date:** 2026-11-20
- **Method:** read-only Git inspection, SHA-256 checks, a production build of the merged `main`, and real-Chrome captures compared pixel by pixel with the accepted Option A evidence. Nothing was fetched, merged, reset, cleaned, stashed or committed for this closure.
- **Verdict:** **`P2A_CLOSED_WITH_NONBLOCKING_DEFERRED_ITEMS`**

This report is intentionally uncommitted until the owner reviews it.

## 1. Verified repository baseline

| Item | Verified value |
| --- | --- |
| Repository | `F:\Coding\Web development\Personal Portfolio\billy-portfolio` (single worktree; `git worktree list` shows only this path) |
| Branch at inspection | `main` |
| HEAD / local `main` | `6b16c40917b6e81bf2d6a0aa12b7a8e41fef1e97` |
| Remote-tracking `origin/main` (local ref, not fetched) | `6b16c40917b6e81bf2d6a0aa12b7a8e41fef1e97` |
| Installed versions | Next.js 16.4.6, React 19.3.1, three 0.187.0, TypeScript 6.0.3, Node 24.19.0, Blender 5.3.0, Chrome 157.0.8103.79 |
| Stash | empty |

After closure, P2B work began on a new branch `feature/museum-p2b-shadow-gallery`, created at `6b16c40` with `git switch -c` (no files switched; untracked files untouched).

## 2. Exact P2A merge SHA

`6b16c40917b6e81bf2d6a0aa12b7a8e41fef1e97` — `merge(museum): integrate approved Eclipse Option A`, committed 2026-11-20 11:45:26 +0700.

## 3. Commit ancestry and checkpoint verification

- Merge parents: `6aa05c944fac49f30b8c6dbc3d1880f5b068d47f` (historical pre-P2A `main`) and `5b36dc6261c4220837a0fd479ed0a5bbfadbb713` (accepted Option A feature checkpoint).
- `git merge-base --is-ancestor 5b36dc6 main` → exit 0 (reachable). Same for `6aa05c9` → exit 0.
- The merge introduces exactly the 28 paths of `5b36dc6` (+11,300 / −9), matching `PHASE_P2A_OPTION_A_SAFE_CHECKPOINT_REPORT.md`.
- `feature/museum-p2a-eclipse` still points at `5b36dc6`.

## 4. Git working-tree observations

- Tracked files: clean against HEAD (`git diff --stat HEAD` empty) at the start of this work.
- 633 untracked files (504.4 MB) were present before P2B. They were hashed into `docs/shadow-gallery/verification/owner-untracked-before.json` and left untouched. They include:
  - the unselected Option B and superseded R1 assets (`public/museum/eclipse/b/`, `public/museum/eclipse/eclipse.*`, `assets-source/eclipse/eclipse-r1*`, `eclipse-r2-b*`);
  - the rejected Codex P2A files (`assets-source/eclipse/assembly.json`, `author_eclipse.py`, `eclipse.blend(1)`, `docs/eclipse/`, its handoff and report);
  - bulk evidence folders and owner files (`docs/astra/evidence/`, `docs/eclipse-r1|r2/evidence/`, `docs/phase-1-3/`, `docs/phase-1-4/evidence.zip`);
  - two uncommitted P2A receipts (`PHASE_P2A_OPTION_A_SAFE_CHECKPOINT_REPORT.md`, `PHASE_P2A_R1_CLAUDE_ARCHITECTURAL_RECOVERY_REPORT.md`).
- Three local servers from 2026-11-19 (ports 3295 `next dev`, 3296 and 3297 `next start`) belong to an earlier session. They were not stopped.

## 5. Option A runtime verification

- `assets-source/eclipse/eclipse-r1.json` → `"variant": "a"`.
- `components/astra/eclipse.ts` builds its base URL from the config: `/museum/eclipse/a/eclipse.glb`, `eclipse-daylight.jpg` and `eclipse-light.jpg`.
- `git grep` over `components`, `app` and `lib` finds no reference to Option B, R1 or Codex assets (`eclipse/b`, `eclipse/eclipse.*`, `assembly.json`, `author_eclipse.py`).
- **Visual identity check:** a fresh production build of `6b16c40` captured in Chrome reproduces the accepted R2 Option A evidence exactly. Hero, approach, clean, mobile 390 and mobile 360 all show max difference 0 and 0 pixels > 8/255 (`docs/shadow-gallery/verification/baseline-vs-r2-option-a.json`).

## 6. Protected asset hash verification

All eight match the accepted values:

| Protected asset | SHA-256 | Result |
| --- | --- | --- |
| `assets-source/astra/light-court.blend` | `f16f0102…48fc99` | OK |
| `assets-source/astra/author_light_court.py` | `902e84d5…948a8ff` | OK |
| `assets-source/astra/light-court.json` | `b19a97bd…384459` | OK |
| `assets-source/astra/journey.json` | `bac94066…0cdd8f` | OK |
| `assets-source/astra/light-court-leaves.png` | `3a7a4b95…c13452` | OK |
| `assets-source/astra/museum.blend` | `594f9c63…aa5103` | OK |
| `public/museum/astra/light-court.glb` | `d7617bb5…e11ef6` | OK |
| `public/museum/astra/light-court-lightmap.jpg` | `b0c8231c…649b59` | OK |

Approved P2A Option A files (recorded at closure, identical to the committed blobs):

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `assets-source/eclipse/eclipse-r1.json` | 1,594 | `d3cf05221685fec48d5442c793a82b02af4619608be67a1595cdb63d7553e4b0` |
| `assets-source/eclipse/author_eclipse_r1.py` | 23,027 | `1af06230f98c5aa0ecb7b0d70a51042ad219249583a7801dc7765ac045712955` |
| `assets-source/eclipse/eclipse-r2-a.blend` | 760,510 | `c720b5aa7705aef8ce3e5b511b81fa77ee86da3b5023a265f11e6aa0cc8219b8` |
| `assets-source/eclipse/eclipse-r2-a-inventory.json` | 379 | `7e42b2cc19657ce8c2b7c906022cc637c833fe4d43578067d4282873cddb352a` |
| `components/astra/eclipse.ts` | 6,918 | `dda5eff31f506651afc4f0b1abf1d8b3c25f69c3600488e1c4de5d867f21bff1` |
| `public/museum/eclipse/a/eclipse.glb` | 285,512 | `e16e68f5ab47a16d6c5e7bfe59f2c6beb1d7cb73f49c48672738420bf83ea6f4` |
| `public/museum/eclipse/a/eclipse-daylight.jpg` | 104,884 | `7dd96c2d12e2134ebbca4ec63181b1d388f830ffecbc6f6b51ee3eaa1967a930` |
| `public/museum/eclipse/a/eclipse-light.jpg` | 105,682 | `a05a1e0effb6d56bc9a2e78326626f99f2d2628f037d2834e92b05d84957f469` |

The working-tree sizes differ from the checkpoint report's 22,564 and 1,543 bytes because the checkout uses CRLF line endings. The Git blobs are the committed ones.

## 7. Known approved doorway exception

Option A changes the Exterior only inside the passage doorway, where the Eclipse room is now physically visible: 7,147 changed pixels in the desktop Arrival doorway box, and 0 outside it. The owner approved that region only. It does not authorize any later Exterior change. P2B uses the post-Option-A frames as its regression reference.

## 8. Outstanding nonblocking findings

1. No separate P2A main-integration report is on disk. The merge itself is verified from Git: parents, contents and ancestry.
2. Remote state is verified only through the local `origin/main` ref, which was not fetched. Combined with the owner's confirmation of a successful push, this is consistent.
3. `docs/ACTIVE_PROJECT_CONTEXT.md` still describes the retired `billy-portfolio-museum-prod` worktree and the Next.js 16.4.3 era. It is stale but was not changed by this closure.
4. Superseded, rejected and evidence files remain untracked by design; cleanup needs owner approval.
5. No physical mobile hardware testing has been done; Chrome emulation only.
6. The shared `FogExp2` copies its colour at construction, so it never follows the darkening `air` colour. The approved Eclipse and Exterior frames include that beige haze. P2B leaves those frames untouched and handles fog for the hall only (see the P2B report).

## 9. Formal closure verdict

**`P2A_CLOSED_WITH_NONBLOCKING_DEFERRED_ITEMS`**

The ancestry, Option A runtime, protected hashes and pixel identity of the merged build all verify. There is no ancestry mismatch, missing asset, hash change or material regression. P2B proceeded on `feature/museum-p2b-shadow-gallery`.
