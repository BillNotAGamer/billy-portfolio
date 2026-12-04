# Active project context

## Current state (2026-12-04)

**BILLY — The Museum of Built Worlds is owner-accepted and feature-complete** (Phases 01–06,
decision D54). The museum is the sole primary portfolio experience. The work now is controlled
repository integration into `main` and the first deployment to Netlify — each only with the
owner's explicit authorization.

- Architecture: `docs/ARCHITECTURE.md`. Design authority and decisions D01–D61:
  `docs/design/museum-masterplan/`.
- Release decisions (D55–D61): Netlify Free on the default HTTPS subdomain; uploads 4 MiB
  (`BILLY_UPLOAD_MAX_MIB=4`); the application keeps connecting as `postgres` (the tested runtime
  role stays for later; no live role or permission changes); Git holds the product, current design
  sources and essential documentation only, no Git LFS; the development history and large binary
  sources live in the verified archive outside Git; indexing (`BILLY_INDEXING`) stays off until
  production acceptance; workspace cleanup and the comprehensive case study wait until after
  production acceptance.
- Brand copy (D49) is prepared but **not published**: the live museum profile is the Phase 05
  version until the owner runs `npm run content:propose-brand -- --apply`, reviews the draft and
  publishes it in the workspace.
- Operations: `docs/operations/` (environment, owner account, database and media, Netlify
  deployment, backup and recovery).
- Archive of history and large sources: `../_billy_museum_checkpoints/RELEASE_ARCHIVE_20261204/`
  (SHA-256 manifest). Same drive as the repository: an off-device copy is still required.

## Working boundaries

- One worktree, branch `feature/museum-p3a-freight-operations`; `main` points at the same commit
  (`aea9b1e`). Integration must bring the **entire accepted museum** into `main`, not only the last
  phase.
- No staging, commit, merge, push, tag or deployment without explicit owner authorization. No
  reset, clean, stash, history rewriting or deletion of owner files.
- Never expose environment values; never copy `.env` or `.env.local` into archives or build copies.
- Database: non-destructive migrations only; no reset; tests use disposable `billy_it_*` schemas
  and ImageKit `/billy-it/<schema>` folders that they remove.
- Do not change the accepted architecture, sculptures, lighting, camera compositions, gallery
  behaviour or portrait without a new owner decision.

## Verification

`npm test`, `npm run typecheck`, `npm run lint`, an isolated production build, and for behaviour
changes `npm run test:e2e:cms` (plus `npm run test:integration` for data or media changes).
