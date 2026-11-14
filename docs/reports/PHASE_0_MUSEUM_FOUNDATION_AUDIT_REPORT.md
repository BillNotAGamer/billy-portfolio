# Phase 0 Museum foundation audit and governance report

Project: **Billy — The Museum of Built Worlds**

Audit date: 2026-11-15 (Asia/Bangkok)

Audit source worktree: `F:\Coding\Web development\Personal Portfolio\billy-portfolio`

Foundation worktree: `F:\Coding\Web development\Personal Portfolio\billy-portfolio\.git-worktree\phase0-museum-foundation`

## A. Executive verdict

**CONDITIONAL PASS — Minor issues remain.**

The repository is suitable for Phase 1 architecture specification. The accepted frontend baseline is present, buildable through the supported webpack fallback in safe isolation, and backed by strong unit/browser coverage. The current architecture is small and coherent enough to evolve as a modular monolith. Governance, domain, security, creative, handoff, decision, and roadmap drafts now exist on an isolated branch.

Conditions:

1. The repository-wide Prettier gate currently fails on 120 existing files and must be treated as a baseline/tooling decision, not silently mass-formatted with feature work.
2. The default Turbopack build could not be verified with the isolated dependency junction because Turbopack rejects packages physically outside the worktree root. The supported webpack build passed. A future clean isolated install/copy is required to verify the exact default build without touching owner state.
3. One of 63 selected E2E checks failed during the parallel run on keyboard focus and passed immediately when rerun alone. It is a recorded flake/race risk, not a clean first-pass result.
4. Owner-approved source visual assets for Arrival, Eclipse, Shadow Gallery, Freight Unfold, and The Maker / Commission are not committed. Rendering-stack and fidelity approval remain blocked.
5. Database/ORM, authentication, object storage, caching, deployment, and admin operator/preview models remain deliberately unselected.

No Phase 1 implementation, schema, dependency, runtime behavior, public route, environment, remote, deployment, push, merge, or commit was created.

## B. Verified repository state

### B1. Identity and Git

| Fact                                       | Verified value                                                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Git root                                   | `F:/Coding/Web development/Personal Portfolio/billy-portfolio`                                                                   |
| Source branch                              | `main`                                                                                                                           |
| Source HEAD                                | `54a0bd6772510e6bfb5306915a79959d5b328185` — `docs: record Phase 1.4 showcase readiness`                                         |
| Historical Phase 1.4 implementation commit | `90ec58ef1ce8617041b7cf755bfce4f0022d904e` exists and is the parent history immediately before the current documentation commit. |
| Remotes                                    | None configured.                                                                                                                 |
| Tags                                       | None present.                                                                                                                    |
| Existing branches at audit start           | `main` only.                                                                                                                     |
| Existing worktrees at audit start          | Main worktree only.                                                                                                              |

The historical report called `90ec58e...` the Phase 1.4 HEAD. Current evidence differs only because `main` is one later documentation commit at `54a0bd6...`; no reconciliation was attempted.

### B2. Protected owner changes on `main`

Initial and final source-worktree status remained:

```text
## main
 M next-env.d.ts
?? docs/phase-1-3/evidence-final.zip
?? docs/phase-1-4/evidence.zip
```

The `next-env.d.ts` change points from production `.next/types/*` declarations to `.next/dev/types/*`, consistent with a prior local development run. It was inspected but not edited. The ZIP files were not opened, modified, moved, staged, or reported as committed evidence.

### B3. Isolation established

| Fact                  | Value                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Branch                | `phase-0/museum-foundation`                                                                                                           |
| Starting/current HEAD | `54a0bd6772510e6bfb5306915a79959d5b328185`                                                                                            |
| Linked worktree       | `F:/Coding/Web development/Personal Portfolio/billy-portfolio/.git-worktree/phase0-museum-foundation`                                 |
| Why this path         | `.git-worktree/` is already ignored, stays within the managed writable root, and keeps generated output away from owner files/status. |
| Commit status         | Uncommitted; no automatic commit authorized.                                                                                          |

Installed dependencies were reused read-only through an ignored `node_modules` directory junction. No dependency install, upgrade, removal, or lockfile change occurred.

### B4. Instructions and documentation at audit start

- Root `AGENTS.md` existed and contained only the Next.js 16 generated warning requiring installed-doc review.
- No `GEMINI.md`, `.agents/rules`, `.agent/rules`, or other repository agent adapter was present.
- Existing documentation is extensive and organized under `docs/phase-0`, `docs/phase-1`, `docs/phase-1-1` through `phase-1-4`, `docs/references`, and `docs/reports`.
- Existing report convention is a phase-specific Markdown report in `docs/reports/` with executive verdict, verified state, evidence, owner decisions, and final Git state.
- Existing authoritative historical material was preserved. Museum documents reference rather than overwrite it.

## C. Existing architecture findings

### C1. Framework and toolchain

| Item                     | Verified value                                                    |
| ------------------------ | ----------------------------------------------------------------- |
| Application              | Next.js App Router 16.4.3                                         |
| UI runtime               | React / React DOM 19.3.1                                          |
| Language                 | TypeScript 6.0.3, strict mode                                     |
| Styling                  | Tailwind CSS 4.3.3 import plus a large authored global CSS system |
| Fonts                    | Local Fontsource packages for Newsreader and Be Vietnam Pro       |
| Runtime requirement      | `package.json` requires Node `>=24.0.0`                           |
| Audit runtime            | Node v24.19.0, npm 10.8.1                                         |
| Package manager evidence | npm lockfile v3; exact dependency versions pinned                 |

No workspace/monorepo package configuration was found.

### C2. Routes and rendering

The App Router uses route groups and async `params` consistent with installed Next.js 16 guidance:

- `/` redirects to `/en`;
- `/en` and `/vi` localized home pages;
- `/en/work` and `/vi/work` indexes;
- three Work slugs in both locales, generated by `generateStaticParams`;
- localized root layouts set the HTML `lang` attribute;
- unsupported locales/slugs use `notFound()`;
- metadata is localized at route level.

The isolated webpack production build generated 14 static/SSG routes. There are no API Route Handlers, Server Actions, Proxy/Middleware, runtime fetches, or server data integrations.

### C3. Localization

`content/portfolio.ts` defines the exact locale union `en | vi`, shared localized site content, three localized project records, and public contact links. `content/case-studies.ts` provides parallel EN/VI case-study structures. Locale switching is path-based. Unit and E2E tests cover translation completeness, route resolution, reflow, metadata, and core EN/VI journeys.

Reuse: stable locale types, route structure, semantic parity tests, and local fonts.

Adaptation: persistent localized revisions, translation approval state, no-draft fallback, and preview/public rules.

Protection: current slugs, language switching, Vietnamese layout behavior, and semantic `lang` output.

### C4. Components and interaction

Component groups are clear:

- `components/editorial` — home/section editorial composition;
- `components/layout` — header/footer/navigation;
- `components/projects` — indexes, shells, case-study composition, evidence rendering;
- `components/experience` — four client interaction islands using React state/ref hooks.

The remainder renders as Server Components. Existing interactive systems are DOM/CSS/SVG based and keyboard-operable. No external animation or 3D runtime is installed.

Reuse: component boundaries and progressive semantic content.

Adaptation: renderers should consume typed public read models and retain server-first composition.

Protection: focus behavior, reduced-motion behavior, no-JavaScript narratives, and accepted case-study choreography.

### C5. Content and case studies

Three existing Works are hard-coded but strongly typed:

1. `freight-operations`;
2. `hospitality-platform`; and
3. `logistics-client-portal`.

Each has bilingual summary data, a structured case study, a differentiated interaction, outcomes/qualifiers, related work, and evidence linkage. Existing historical docs explicitly constrain unsupported claims and identify missing authentic project media.

Reuse: typed shape, three information viewpoints, aliases, claim restraint, and case-study tests.

Adaptation: move into revisioned domain records and typed content blocks only after parity contracts.

Protection: do not rewrite current stories or promote qualitative statements into measured outcomes.

### C6. Media/evidence registry

`content/project-evidence.ts` is the strongest current security-adjacent mechanism:

- six typed evidence records;
- conceptual/editorial versus real-project-media classification;
- approved/conceptual/pending/rejected publication states;
- content and redaction review state;
- provenance and rights fields;
- localized captions/alt/context;
- public DTO functions that fail closed unless the record is publishable and has media.

The three conceptual illustrations are public; the three real-project placeholders are pending, lack established rights, and are excluded from public output. Unit and E2E tests enforce this boundary.

Reuse this as a parity/security fixture. It must evolve into durable, server-enforced media approval and storage controls; it is not sufficient by itself.

### C7. Animation and rendering dependencies

- React state/ref hooks, CSS transitions/keyframes, inline SVG, and semantic controls only.
- Reduced-motion media queries collapse animation and transition durations.
- No Three.js, React Three Fiber, GSAP, Framer Motion, canvas, WebGL, or WebGPU dependency.
- Existing tests inspect computed motion, interaction state, video evidence, and reduced-motion outcomes.

This keeps Phase 0 free to choose a rendering mechanism based on reference fidelity and measured budgets. It also means any later 3D dependency is a material architectural decision, not an incidental import.

### C8. Testing infrastructure

- ESLint 9 / Next config;
- strict TypeScript `tsc --noEmit`;
- Vitest 5 with jsdom and three unit files;
- Playwright 1.64.1 with Chrome, two workers, traces/screenshots on failure;
- Axe accessibility checks;
- extensive historical evidence writers for screenshots, WebM, frame decoding, layout stability, transfer accounting, and performance;
- behavioral coverage for navigation, keyboard, touch, reduced motion, 200% zoom, no-JavaScript content, bilingual routes, accessibility, public evidence boundaries, and console/link health.

Some E2E files intentionally write tracked evidence. They were not run in Phase 0.

### C9. Caching

- No `fetch`, `unstable_cache`, `use cache`, `revalidate`, tag invalidation, or request API use in current application source.
- `next.config.ts` does not enable Cache Components.
- Current file-backed pages are statically generated.

Installed Next.js 16.4 guides were read for route groups, internationalization, caching without Cache Components, authentication with Cache Components, and data security. Future cache behavior remains an explicit Phase 1 contract: public published projections only; draft/admin/private data excluded from shared caches.

### C10. Security and deployment

Current positive controls:

- strict public evidence filtering and negative tests;
- `poweredByHeader: false`;
- no raw project screenshots/private assets in `public/` (no `public/` directory exists);
- semantic no-JavaScript content and restrained conceptual labeling;
- `.gitignore` excludes environment files, keys, build/test output, and worktree artifacts.

Current gaps expected for a frontend-only baseline:

- no administrator authentication/authorization;
- no CMS/server mutation boundary;
- no database, revisioning, publication transaction, or durable audit log;
- no private media storage, upload validation, quarantine, scanning, signed delivery, or revocation;
- no CSP/security-header policy beyond removing `x-powered-by`;
- no deployment configuration, CI workflow, container, environment example, or provider link found.

No deployment state was queried or changed, because none is required for Phase 0 and remote/provider access was not authorized.

### C11. Baseline verification results

All commands ran in the isolated worktree unless noted.

| Command                                         | Result                         | Notes                                                                                                                   |
| ----------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                                  | PASS                           | Exit 0.                                                                                                                 |
| `npm run typecheck`                             | PASS                           | Exit 0.                                                                                                                 |
| `npm test`                                      | PASS                           | 3 files, 13 tests passed.                                                                                               |
| `npm run format:check`                          | FAIL                           | 120 existing files reported as not Prettier-compliant. No formatting writes performed.                                  |
| `npm run build`                                 | BLOCKED by isolation mechanism | Turbopack could not resolve `next/package.json` through the out-of-root dependency junction; compilation did not begin. |
| `npm run build -- --webpack`                    | PASS                           | Next 16.4.3 compiled, typechecked, and generated all 14 static/SSG routes.                                              |
| Selected non-evidence-writing Playwright suites | CONDITIONAL                    | 62/63 passed in parallel; one focus assertion failed. Exact failed test passed on immediate single-test rerun (1/1).    |

Selected browser files: `portfolio.spec.ts`, `phase-1-1.spec.ts`, `phase-1-2.spec.ts`, `phase-1-3.spec.ts`, and `phase-1-4-showcase.spec.ts`.

Not run:

- evidence-writing Playwright suites, to avoid overwriting accepted artifacts;
- exact default Turbopack build with physically local dependencies, because installs are prohibited and the owner worktree is dirty;
- deployment, remote, database, auth, or object-storage checks, because those systems/configurations are absent or out of scope;
- new creative visual comparison, because approved reference source assets are missing.

## D. Governance deliverables

| Path                                                                    | Purpose                                                                | Status                                                                      |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `AGENTS.md`                                                             | Concise shared operational rules; preserves generated Next.js block.   | Created from approved requirements; exact wording is draft and uncommitted. |
| `GEMINI.md`                                                             | Minimal Gemini CLI import adapter to canonical `AGENTS.md`.            | Created; loading still must be verified in the actual Gemini surface.       |
| `docs/museum-foundation/01_PRODUCT_ARCHITECTURE.md`                     | Existing/target modular-monolith boundaries and compatibility.         | `PROPOSED` architecture.                                                    |
| `docs/museum-foundation/02_CREATIVE_VISION_AND_REFERENCE_MANIFEST.md`   | Approved vision, five directions, fidelity inputs, missing references. | Vision `APPROVED`; asset acquisition `BLOCKED`.                             |
| `docs/museum-foundation/03_MUSEUM_CONTENT_DOMAIN_MODEL.md`              | Domain language, aggregates, content levels, lifecycle, localization.  | `PROPOSED`.                                                                 |
| `docs/museum-foundation/04_PUBLISHING_AND_MEDIA_SECURITY_PRINCIPLES.md` | Server authorization, projection, preview, media lifecycle, tests.     | Outcomes `APPROVED`; controls `PROPOSED/OPEN`.                              |
| `docs/museum-foundation/05_MULTI_AGENT_ENGINEERING_STANDARDS.md`        | Worktree, verification, evidence, conflict, and loading standards.     | Core requirements `APPROVED`; exact procedure `PROPOSED`.                   |
| `docs/museum-foundation/06_AGENT_HANDOFF_PROTOCOL.md`                   | Start/during/finish/receiving/integration procedure.                   | Handoff requirement `APPROVED`; exact procedure `PROPOSED`.                 |
| `docs/museum-foundation/templates/AGENT_HANDOFF_TEMPLATE.md`            | Reusable reconstructable handoff contract.                             | Required fields derive from the brief; exact template is draft.             |
| `docs/museum-foundation/07_ARCHITECTURE_DECISION_LOG.md`                | Explicit approved/proposed/open/blocked register.                      | Active.                                                                     |
| `docs/museum-foundation/08_IMPLEMENTATION_ROADMAP.md`                   | Bounded Phase 1 contract work and later entry gates.                   | Phase 1 `PROPOSED`; later phases directional only.                          |
| `docs/reports/PHASE_0_MUSEUM_FOUNDATION_AUDIT_REPORT.md`                | This evidence-backed Phase 0 report.                                   | Draft/uncommitted.                                                          |

No existing document was overwritten or reclassified as Museum-approved. Historical Phase 0/1.x material remains intact.

## E. Multi-agent compatibility

### Codex

Codex officially treats repository `AGENTS.md` as automatically loaded durable guidance and supports more-specific nested instruction files. The root file is therefore canonical. This session itself loaded the pre-existing root file, and the new content is present for subsequent sessions.

### Antigravity

Current official Antigravity documentation states that `AGENTS.md`, `GEMINI.md`, and `.agents/rules/*.md` are discovered in the workspace/parents to the Git root across app, CLI, and IDE surfaces. Therefore Antigravity can consume the canonical root file directly.

### Gemini CLI

Gemini CLI defaults to `GEMINI.md` and supports Markdown imports. The minimal root adapter imports `AGENTS.md`, avoiding a second architectural source of truth. The actual environment must run `/memory refresh`, `/memory list`, and `/memory show` to verify expansion.

### Verification caveat

Writing instruction files does not prove that a particular running agent loaded them. Every handoff requires surface/version and active-context verification. If a tool cannot show active instructions, writes stop until the operator confirms the configuration.

## F. Risk register

| Risk                                | Severity | Evidence                                                                | Mitigation / gate                                                                                                        |
| ----------------------------------- | -------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Owner changes overwritten in `main` | High     | Dirty tracked/untracked source state.                                   | Isolated worktree/branch; no commands that restore/clean/stash; main final status unchanged.                             |
| Draft/private content leak          | Critical | No CMS exists yet; future requirement.                                  | Server-only DAL, immutable releases, minimal public projection, negative leakage tests before implementation release.    |
| Unapproved private media exposure   | Critical | Three real-project media records pending review/rights.                 | Private originals, approval/redaction per usage, no public URL before approval, revocation/invalidation tests.           |
| Admin authorization failure         | Critical | No auth layer exists.                                                   | Threat model and provider-neutral server authorization contract before provider selection.                               |
| Fabricated/overstated claims        | High     | Historical docs flag missing metrics, permissions, and authentic media. | Claim provenance/approval model; preserve qualifiers; owner approval per claim/asset.                                    |
| Creative fidelity drift             | High     | Five direction names approved; source references absent.                | Block renderer selection/final creative acceptance until references and rubric exist.                                    |
| Existing editorial regression       | High     | Accepted Phase 1.4 routes/interactions/evidence.                        | Fixture parity, route preservation, regression suites, incremental integration.                                          |
| Rendering performance/accessibility | High     | No 3D stack or budgets selected.                                        | Semantic fallback, reduced motion, representative budgets, bounded prototype before dependency choice.                   |
| EN/VI parity regression             | High     | Strong current parity; future revision workflow absent.                 | Locale status and no-draft fallback; bilingual schema/browser gates.                                                     |
| Cache leaks/stale unpublish         | High     | No current cache contract; future public persistence.                   | Public-only tags, non-sensitive keys, transactional invalidation, stale/revocation tests.                                |
| Instruction-loading divergence      | Medium   | Codex and Google surfaces discover different default files.             | Canonical `AGENTS.md`, minimal import adapter, per-session active-context verification.                                  |
| Concurrent agent collision          | High     | Multi-agent program planned.                                            | One branch/worktree/agent; written ownership and handoff; no shared concurrent edits.                                    |
| Formatting gate ambiguity           | Medium   | Prettier fails 120 baseline files.                                      | Decide/enforce scoped or repository normalization in a separate approved task; never hide it in feature diffs.           |
| E2E focus flake                     | Medium   | 1/63 parallel failure; isolated rerun passed.                           | Reproduce under repetition before relying on it as deterministic; keep trace/screenshot in ignored test output.          |
| Default-build verification gap      | Medium   | Turbopack rejected out-of-root junction; webpack passed.                | Future clean worktree with physically local dependencies or approved isolated install/copy; rerun exact `npm run build`. |
| Deployment assumptions              | Medium   | No deployment config/remotes.                                           | Keep providers/infrastructure `OPEN`; gather operating constraints before design.                                        |

## G. Recommended Phase 1 plan

Phase 1 is specification-only until its contracts are accepted.

### G1. Database ERD and schema contract

- Define entities, revisions, locale records, works/levels, collections/exhibitions, media, claims, approvals, releases, and audit events.
- Define IDs, ordering, uniqueness, state transitions, retention, and publish transactions.
- Map current file-backed content/evidence to fixtures and prove no data/route loss.
- Evaluate PostgreSQL/Drizzle as candidates without installing or migrating.

### G2. Publishing and media security contract

- Confirm operator and preview audiences; model threats.
- Specify server authorization, state transitions, immutable releases, public projection, cache behavior, and negative tests.
- Specify upload quarantine, validation, transformations, rights/redaction approval, private/public delivery, and revocation.
- Select providers only after the contract is accepted.

### G3. Frontend/backend data contract

- Define minimal typed public/admin/preview DTOs.
- Define EN/VI completeness/fallback, SEO, error/unpublished, and media-usage rules.
- Map both Signature/Standard presentation discriminators without embedding renderer code in content.
- Render the existing baseline from contract fixtures before switching sources.

### G4. Creative prototype integration contract

- Acquire and approve source references for at least one direction.
- Select one bounded vertical slice and define comparison/evidence criteria.
- Define semantic/no-WebGL fallback, reduced motion, focus/input, camera/choreography, and representative budgets.
- Choose rendering/animation dependencies only after prototype evidence demonstrates necessity and fit.

Detailed deliverables and gates are in `docs/museum-foundation/08_IMPLEMENTATION_ROADMAP.md`.

## H. Final repository status

### H1. Main worktree

```text
Path:   F:\Coding\Web development\Personal Portfolio\billy-portfolio
Branch: main
HEAD:   54a0bd6772510e6bfb5306915a79959d5b328185
Status:
 M next-env.d.ts
?? docs/phase-1-3/evidence-final.zip
?? docs/phase-1-4/evidence.zip
```

Owner state is unchanged by Phase 0.

### H2. Foundation worktree

```text
Path:   F:\Coding\Web development\Personal Portfolio\billy-portfolio\.git-worktree\phase0-museum-foundation
Branch: phase-0/museum-foundation
HEAD:   54a0bd6772510e6bfb5306915a79959d5b328185
```

Tracked modification:

- `AGENTS.md`

Untracked documentation:

- `GEMINI.md`
- `docs/museum-foundation/` (nine files including template)
- `docs/reports/PHASE_0_MUSEUM_FOUNDATION_AUDIT_REPORT.md`

Ignored/generated isolation artifacts include `node_modules` junction, `.next`, Playwright report, and test-results within the foundation worktree. They are not staged or committed.

Commit status: **uncommitted**.
Push/deploy/publish/merge status: **not performed**.

## I. Owner decisions required

Only decisions not resolved by the approved brief or repository evidence are listed.

1. **Reference package:** supply or identify the authoritative source assets/links and usage rights for Arrival, Eclipse, Shadow Gallery, Freight Unfold, and The Maker / Commission. Without them, visual fidelity and rendering-stack decisions remain blocked.
2. **Operator model:** confirm whether the first CMS release is single owner-admin or requires distinct editor/reviewer roles, and who may receive draft previews. This materially changes authentication, approval, and preview contracts.
3. **Project/media publication scope:** approve per Work the public name/alias, role wording, claims, each real screenshot/video/diagram, rights, redaction, and review/expiry terms. General permission to mention a project is not media approval.
4. **Representative quality targets:** approve the minimum devices/browsers and performance envelope for immersive prototypes, including the acceptable no-WebGL/reduced-motion experience. Package selection depends on these constraints.
5. **Formatting baseline strategy:** authorize either a separate repository-wide formatting normalization or a documented scoped-format policy. It should not be mixed into Museum features.

Database, ORM, auth provider, storage provider, CDN, caching API, and deployment provider do not require an owner selection in Phase 0; they remain Phase 1 validation decisions after requirements are explicit.

## Final Phase 0 conclusion

The current frontend is a credible, tested foundation rather than a greenfield shell. The safest next step is the bounded Phase 1 contract program above, performed on isolated worktrees and governed by the new root instructions and handoff protocol. Creative implementation must wait for authoritative references; CMS implementation must wait for accepted schema, security, projection, and media contracts.
