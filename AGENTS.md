<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Billy Museum repository rules

In an owner workspace, read the private `docs/ACTIVE_PROJECT_CONTEXT.md` first for the current owner direction and worktree boundaries. Ask the owner for the applicable decision if that material is needed and unavailable in the checkout.

## Mission and authority

- Build **Billy — The Museum of Built Worlds** as an immersive museum, a truthful professional archive, and a private, secure content-managed product.
- Preserve the accepted editorial frontend and evolve it deliberately; do not replace it wholesale.
- Treat owner-approved requirements in `docs/museum-foundation/` as authoritative. Use `docs/museum-foundation/07_ARCHITECTURE_DECISION_LOG.md` to distinguish `APPROVED`, `PROPOSED`, `OPEN`, and `BLOCKED` decisions.
- Historical reports and evidence describe prior baselines. They do not authorize new claims, assets, infrastructure, or design decisions.

## Safety and repository discipline

- Inspect Git status, branch, HEAD, worktrees, and applicable instructions before editing.
- Never reset, clean, stash, restore, force-checkout, rewrite history, or discard owner changes.
- Use one task branch and one worktree per agent. Never let agents edit the same worktree concurrently.
- Do not push, deploy, publish, merge to `main`, change remotes, or commit unless the task explicitly authorizes it.
- Do not install, upgrade, or remove dependencies without explicit approval.
- Keep changes within approved scope; protect public routes and the Phase 1.4 behavior unless a later approved specification changes them.

## Architecture and domain boundaries

- Prefer a modular monolith in the existing Next.js application. Do not introduce services, queues, event buses, or generalized abstractions without a verified need and an accepted decision record.
- Separate domain records, localized editorial content, publication state, media governance, public projections, and visual renderers.
- A Work has an exhibit summary, a case study, and an optional technical deep dive. Signature Exhibits may be art-directed; Standard Exhibits use controlled presets. Do not build a general-purpose 3D editor.
- Keep database, ORM, authentication, object storage, caching, and rendering package choices `PROPOSED` or `OPEN` until validated.
- Read the relevant installed Next.js 16 guide in `node_modules/next/dist/docs/` before changing Next.js code or conventions.

## Creative fidelity

- Preserve semantic content and the existing editorial system while pursuing the approved museum vision: Editorial & Sculptural Hero, Folio Core, Abstract Spatial Architecture, Monumental Moments, Eclipse, Shadow Gallery, Freight Operational Monolith, Hospitality Duality Sculpture, Client Portal Bilingual Signal, Artifact-to-Editorial transitions, and The Maker / Commission.
- Treat the seven approved concept images in `docs/design/museum-masterplan/concepts/` as the visual authority (D02): art-direction references, not application screenshots, production geometry, verified interface copy, technical evidence, or client claims. The earlier `visual-v1` reference set is superseded and kept in the release archive outside Git (D58).
- Treat reference imagery, geometry, lighting, camera, typography, and choreography as separate reviewable inputs.
- Never present placeholders, generated concepts, or unapproved media as final art direction or authentic project evidence.
- Essential content must remain usable without WebGL and with reduced motion.

## Publishing, media, and security

- Enforce authentication, authorization, publication checks, and media approval on the server. UI visibility is not authorization.
- V1 has one owner-administrator. Draft preview is authenticated and server-authorized; do not add multi-user editorial workflow, shareable preview grants, or advanced RBAC without a later approved decision.
- Public reads must return minimal published projections only. Drafts, rejected content, private originals, secrets, client records, and approval-pending media must never enter public responses or shared caches.
- Record provenance, rights, content approval, redaction approval, locale, and publication state for every media item.
- Never expose environment values, credentials, private endpoints, confidential client information, or unredacted evidence in logs, fixtures, reports, screenshots, or handoffs.

## Verification and evidence

- Run the smallest relevant checks, then broaden in proportion to risk. Standard checks are `npm run lint`, `npm run typecheck`, `npm test`, and an isolated production build; run relevant Playwright suites for behavioral work.
- Format changed files only. Do not mix repository-wide normalization of the documented 120-file Prettier baseline into unrelated work.
- Run generators, builds, and evidence-writing tests only in an isolated clean worktree. Do not overwrite accepted evidence.
- For visual work, capture representative desktop/mobile, EN/VI, keyboard, reduced-motion, no-JavaScript/fallback, and performance evidence as applicable.
- Report commands and actual results. Never call an unrun, skipped, flaky, or failed check a pass.

## Definition of Done and handoff

- Scope is satisfied; architecture decisions and status labels are explicit; content and media boundaries are preserved.
- Relevant type, unit, browser, accessibility, security, performance, and visual checks pass or are documented with owners and next actions.
- No accidental route, localization, publication, accessibility, or Phase 1.4 regressions are introduced.
- Use the private `docs/museum-foundation/templates/AGENT_HANDOFF_TEMPLATE.md` for handoffs when available. Deliver the handoff in the conversation when the owner requests no new report.
- Escalate conflicts with approved requirements, security boundaries, creative references, or existing behavior. Do not resolve them by assumption.
