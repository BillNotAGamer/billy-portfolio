# Phase 1.0 Implementation Decisions

## Status

Implementation record for the owner-approved **Margin / Method Enhanced** vertical slice. This prototype is local-only and is not a production-readiness declaration.

## Verified toolchain

- Workspace: `F:\Coding\Web development\Personal Portfolio\billy-portfolio`
- Operating environment: Windows / PowerShell
- Node.js: 24.19.0
- npm: 10.8.1 (`npm.cmd` is used because the local PowerShell execution policy blocks `npm.ps1`)
- Git: 2.46.1.windows.1
- Browser automation target: installed stable Google Chrome through Playwright's `channel: "chrome"`

The package versions in `package.json` were checked against the npm registry on 2026-11-01 before installation.

The ordinary project shell and every quality gate resolved Node.js 24.19.0. Approved out-of-sandbox npm registry/install operations reported host Node.js 26.7.0; that host-only discrepancy did not affect the verified project runtime and is recorded rather than normalized through a machine-level change.

ESLint 10.14.0 was registry-current but transitive plugins in `eslint-config-next` 16.4.3 still declare ESLint 9 support. The project therefore uses the current ESLint 9.39.5 compatibility line without forcing unsupported peer overrides.

## Framework and architecture

- Next.js 16.4.3 App Router with React 19.3.1.
- TypeScript 6.0.3 in strict, no-emit mode. TypeScript 7.0.2 was registry-current at preflight, but the Next.js 16.4.3 ESLint stack explicitly rejects its compiler API; the latest TypeScript 6 release is therefore the compatible project choice.
- Server Components are the default. Client code is limited to the two stateful narrative interactions.
- Locale-prefixed, statically discoverable routes use a typed `en | vi` content model.
- Tailwind CSS v4 provides the build-time CSS foundation; authored global CSS and custom properties carry the editorial system.
- Content, evidence status, and presentation are separated. Confidential project names are not included in runtime metadata.

## Creative implementation

- **Advanced Proof Mode:** a single-select, keyboard-operable editorial preference control. Mode changes reweight the same semantic content, annotations, field depth, and connectors rather than swapping documents.
- **Spatial Proof Field:** an accessible SVG/CSS 2.5D diagram. Four explicit layer controls map interface, workflow, data, and trust relationships. Essential meaning is repeated in text.
- **Workflow Trace:** a bounded five-stage system explanation inside the flagship case study. It is explicitly labeled illustrative pending owner validation.
- The palette starts from warm paper, ink, vermilion, cobalt, and evidence green. Project entries deliberately avoid repeated card templates.

## Typography

Newsreader and Be Vietnam Pro are self-hosted from Fontsource packages. Only selected local weights are imported, avoiding runtime font requests. Both packages use the SIL Open Font License; their Vietnamese subsets provide the required diacritics. Newsreader is reserved for editorial display; Be Vietnam Pro handles interface, body, and technical annotations.

## Motion and spatial technology

No general motion library, smooth-scroll layer, WebGL runtime, or 3D engine is installed. CSS transitions and SVG geometry are sufficient for this slice, keep the interaction reversible, and respect `prefers-reduced-motion`. The spatial field remains legible with motion disabled.

## Git bootstrap

- Local repository initialized on `main` with no remote.
- Documentation baseline commit: `caf736c6168d43579ae3fd64094de059840697aa`.
- The Git directory is temporarily held at `.git-worktree` during sandboxed implementation because repository ownership differs between the host account and the isolated execution account. It will be restored to `.git` before handoff.

## Scope exclusions

No deployment, remote repository, analytics, database, authentication, CMS, contact backend, email sending, confidential screenshots, production customer data, generalized animation engine, or unbounded 3D scene is included.

## Verification outcome

- Prerendered route build: PASS (14 static outputs including the icon route).
- ESLint: PASS with zero warnings.
- Strict TypeScript: PASS.
- Vitest: 6/6 PASS.
- Playwright/axe: 17/17 PASS against `next start` and installed stable Chrome.
- Production dependency audit: zero known vulnerabilities. The complete development tree reports 16 moderate `minimatch` advisories through lint-only dependencies; npm offers only a breaking forced downgrade, so no unsafe automatic fix was applied.
- Local unthrottled production sanity at 1440 × 1000: TTFB 66 ms, DCL 96 ms, load 336 ms, observed LCP 344 ms, CLS 0.0026, resource transfer 261 KB, JavaScript 140 KB, CSS 9 KB, fonts 94 KB. These are local lab observations, not field claims.
- The provisional 120 KB initial JavaScript stretch target is exceeded by approximately 20 KB, primarily framework runtime. The other measured transfer budgets are within their Phase 0 guidance.
- Eleven curated browser screenshots and two documented visual refinement passes are recorded in the creative QA evidence report.

## Generated framework guidance

Next.js 16 generated `AGENTS.md` during the first development run. It is retained as instructed. The bundled Next.js 16 documentation for App Router layouts, promise-based dynamic params, `generateStaticParams`, metadata, CSS, fonts, and app icons was reviewed against the implementation.

## Implementation checkpoint

The atomic local implementation commit is created after these reports are finalized. Its authoritative hash is available in the final execution response and repository log; the baseline remains `caf736c6168d43579ae3fd64094de059840697aa`.
