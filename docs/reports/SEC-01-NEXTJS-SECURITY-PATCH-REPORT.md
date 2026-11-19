# Billy — The Museum of Built Worlds: SEC-01 Next.js Security Patch Report

- **Task:** SEC-01 — Next.js Security Patch & Protected Runtime / Visual Regression Verification
- **Agent:** Google Antigravity (Gemini 4 Hydrogen High)
- **Date:** 2026-11-19
- **Status:** `ACCEPTED BY OWNER — INTEGRATED INTO MAIN` (`fix(security): update Next.js to patched 16.4.6` on `maintenance/sec-01-nextjs-security`, merged `--no-ff` into `main` from parent `70a56f2b502eef092b220864b4429d93503c6184`). No push or deployment performed.
- **Decision:** **A — SECURITY PATCH VALIDATED**

---

## 1. Starting Git State

Inspected in `F:\Coding\Web development\Personal Portfolio\billy-portfolio` before creating the maintenance branch:

- **Starting branch / HEAD:** `main` at `70a56f2b502eef092b220864b4429d93503c6184` (`merge: integrate approved Billy Museum Light Court P1B into main`)
- **GitHub sync (`origin/main`):** `0` ahead / `0` behind (`70a56f2b502eef092b220864b4429d93503c6184`)
- **Worktrees:** Single repository worktree (`billy-portfolio`); no additional worktrees created.
- **Tracked / staged changes:** None.
- **Pre-existing untracked files:** `docs/astra/evidence/`, `docs/phase-1-3/`, `docs/phase-1-4/evidence.zip` — all preserved untouched.
- **Maintenance branch created:** `maintenance/sec-01-nextjs-security` from `70a56f2b502eef092b220864b4429d93503c6184`.

## 2. Original and Target Versions

- **Original Next.js version:** `16.4.3` (`next` and `eslint-config-next`, plus `@next/env` and `@next/eslint-plugin-next` at `16.4.3`)
- **Verified patched stable release:** `16.4.6` (`latest` npm dist-tag; no prerelease, canary, or major-version bump)
- **Unchanged core runtime/test dependencies:** `react@19.3.1`, `react-dom@19.3.1`, `three@0.187.0`, `typescript@6.0.3`, `@playwright/test@1.64.1`, `vitest@5.0.5`, `tailwindcss@4.3.3`

## 3. Relevant Security Advisories

Baseline `npm audit` on `next@16.4.3` reported **8 moderate** vulnerabilities (`0` low, `0` high, `0` critical):

1. **Resolved by `next@16.4.6` (Next.js advisories):**
   - **GHSA-mfr8-8qww-v76h** (`1247486`, moderate, `>=16.3.0 <=16.4.4`): _Information disclosure across root params when a `'use cache'` function is called through `unstable_cache()`_.
   - **GHSA-vc7v-qv4w-wrv8** (`1247712`, moderate, `>=16.2.0 <=16.4.4`): _Cache leak across root param values in nested `'use cache'` functions via delayed inner stream metadata_.
   - Next.js `16.4.5` / `16.4.6` security release notes also address cache-component shell poisoning, binary argument cache key collisions, self-hosted response forwarding, SVG image optimization bypass, and Edge runtime `HttpOnly` cookie exposure, plus `16.4.6` maintenance fixes (Turbopack GC, route handler compression).
   - Previously, `next@16.4.3` triggered `SecurityFatalError` during `npm run build`, blocking the first build attempt.

## 4. Exact Dependency Changes

Updated via `npm install --save-exact next@16.4.6 eslint-config-next@16.4.6` (keeping `eslint-config-next` / `@next/eslint-plugin-next` aligned with `next`):

- **`package.json`:**
  - `"next": "16.4.3"` → `"next": "16.4.6"`
  - `"eslint-config-next": "16.4.3"` → `"eslint-config-next": "16.4.6"`
- **`package-lock.json` (`+48 / -48` lines):**
  - Updated only `next`, `eslint-config-next`, `@next/env`, `@next/eslint-plugin-next`, and the 8 platform `@next/swc-*` packages from `16.4.3` to `16.4.6`. No unrelated runtime or dev packages were added or upgraded.

## 5. Remaining `npm audit` Findings

Post-patch `npm audit --omit=dev` reports **0 production vulnerabilities** (`{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}`).

Post-patch full `npm audit` (including `devDependencies`) reports **7 moderate** vulnerabilities (`0` Next.js vulnerabilities remaining; `0` high/critical):

- **`minimatch` (`7.0.0 - 11.0.0`)** — **GHSA-g3hv-75wg-m249** (`1244623`, moderate): _potential denial of service via globparts amplification_ (`>=7.0.0 <11.0.1`), pulled transitively by dev-only lint packages `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `@typescript-eslint/type-utils`, `@typescript-eslint/typescript-estree`, `@typescript-eslint/utils`, and `typescript-eslint` (`<=8.72.2`). Not part of Next.js or the production runtime bundle; left untouched per minimal-patch scope.

## 6. Build Verification

- `npm ls --depth=0`: **PASS** (clean dependency tree, `next@16.4.6`, `eslint-config-next@16.4.6`)
- `npm run lint`: **PASS** (`0` errors, `0` warnings)
- `npm run typecheck`: **PASS** (`tsc --noEmit`)
- `npm test`: **PASS** (`4` files, `25/25` unit tests)
- `npm run build`: **PASS on first attempt** with zero `SecurityFatalError` and zero advisory warnings (`18/18` static pages generated; `[locale]/museum`, `[locale]/museum-engineering` dynamic routes intact)

## 7. Browser Regression Results

Tested against the `next@16.4.6` production build in Chrome `157.0.8103.79` (`http://127.0.0.1:3281` with `BILLY_ASTRA=1`, `http://127.0.0.1:3282` flag-off):

- **`node docs/astra/verify-recovery.mjs`:** **PASS `24/24`** checks (`production-ready`, all chapter frames, interactive exhibit states, keyboard navigation, route-exit disposal, mobile EN/VI, reduced motion, no-JS, no-WebGL, asset failure cleanup, context loss fallback, VI skip link, flag-off `/en/museum` 404 & `/en/work` 200), `0` axe violations across 5 audited states (`arrival`, `gallery`, `maker`, `mobile-en`, `mobile-vi`), `0` page errors.
- **`npx playwright test`:** **PASS `28/28`** tests across `portfolio.spec.ts` (`26/26`) and `phase-1-4-showcase.spec.ts` (`2/2`).

## 8. Protected Asset Hashes

All immutable Light Court V1 / P1A / P1B assets and pre-existing untracked archives verified byte-identical before and after SEC-01 (`0` mismatches):

| Asset                                          | Verified SHA-256                                                   |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| `assets-source/astra/light-court.blend`        | `f16f0102ee0b7c153ea2e5fa901db5e709558d739402f40d86481e8ab355fc99` |
| `assets-source/astra/author_light_court.py`    | `902e84d59f3de62884a05ef40330fcb5e36f7ebbe1f70181d953882b6948a8ff` |
| `assets-source/astra/light-court.json`         | `b19a97bdc170a7d85b2b978c56c0286806c75ad6dd7adf564b7a685537384459` |
| `assets-source/astra/journey.json`             | `bac94066c08826549a7a7eb4111d8d4e1813c9722a17e06239b36ed46a0cdd8f` |
| `assets-source/astra/light-court-leaves.png`   | `3a7a4b955b9290642c091f436c3e53f59cb4da1030967b696ef8ebc81bc13452` |
| `assets-source/astra/museum.blend`             | `594f9c63530d0f37c47fc006b6b83f6d96b89cf8337ddd1bfce10f8717aa5103` |
| `public/museum/astra/light-court.glb`          | `d7617bb5925da8f3175d9357e0ce2a47cd58fa9548c5476dd1d355b714e11ef6` |
| `public/museum/astra/light-court-lightmap.jpg` | `b0c8231c6c28b80c40526d2bd878b72194f06523845654810c60dba8b3649b59` |

## 9. Before/After Chrome Comparisons

Matched captures between `next@16.4.3` (baseline) and `next@16.4.6` (patched) across all 9 captured states (`hero` 1440×900, `clean` 1440×900, `approach` p=0.13, `eclipse` p=0.36, `gallery` p=0.47, `mobile` 390×844 EN/VI, `mobile-360` 360×800 EN/VI) are **100% SHA-256 byte-identical** (`0` differing pixels across all 9 captures):

- `docs/astra/evidence/sec-01/review-package/comparisons/01-desktop-arrival-approach-before-after.png`
- `docs/astra/evidence/sec-01/review-package/comparisons/02-eclipse-gallery-before-after.png`
- `docs/astra/evidence/sec-01/review-package/comparisons/03-mobile-arrival-before-after.png`

Identical render telemetry across builds: `129` draw calls / `229,150` triangles desktop hero; `127` / `228,934` mobile `390×844`; `123` / `228,502` mobile `360×800`; `61` geometries; `23` textures; `0` browser errors.

## 10. `next-env.d.ts` Preservation

- **Before SEC-01:** `288` bytes, SHA-256 `1862ac4bbbc5192d4bf562161df66ea547ed3e67173100656ab606ae9797db2b` (matching `main` `HEAD` `70a56f2`).
- **After `next@16.4.6` build:** `288` bytes, SHA-256 `1862ac4bbbc5192d4bf562161df66ea547ed3e67173100656ab606ae9797db2b` (**unchanged**, `git diff next-env.d.ts` empty).
- **Historical dev working-copy:** Pre-P1B `next-env.d.ts.working-copy` (`296` bytes, SHA-256 `0f70629890b72a0a82e91972cc032c04b658b26c265373cb711cf576bfbf8fcc`) remains safely preserved in `_billy_museum_checkpoints/LIGHT_COURT_P1B_20261119_221000/pre-task-preserved/`.

## 11. Exact Final Git Status

```text
## maintenance/sec-01-nextjs-security
 M package-lock.json
 M package.json
?? docs/astra/evidence/
?? docs/phase-1-3/
?? docs/phase-1-4/evidence.zip
?? docs/reports/SEC-01-NEXTJS-SECURITY-PATCH-REPORT.md
```

- **HEAD:** `70a56f2b502eef092b220864b4429d93503c6184` (no commit, merge, push, or deploy performed).
- **Review Package:** `docs/astra/evidence/sec-01/review-package/` (baseline/final PNGs, 3 comparison sheets, `npm-audit-before/after.json`, `verify-recovery` receipt, and `SHA256SUMS.txt`).

## 12. Recommendation

### Verdict: **A — SECURITY PATCH VALIDATED**

Recommend owner approval to commit `package.json`, `package-lock.json`, and `docs/reports/SEC-01-NEXTJS-SECURITY-PATCH-REPORT.md` on `maintenance/sec-01-nextjs-security` and merge into `main`. Next.js `16.4.6` resolves the blocking Next.js security advisories on first build while preserving the Light Court V1, P1A, and P1B artwork and runtime with byte-identical Chrome visuals.
