# Billy - The Museum of Built Worlds

Read [Active Project Context](docs/ACTIVE_PROJECT_CONTEXT.md), then [AGENTS.md](AGENTS.md). This production-focused worktree preserves the Archive and reusable rendering/camera foundation; historical experiments are outside the active tree.

- `npm ci` installs the exact lockfile (Node >=24; RC1 verified Node 26.7.0 / npm 11.19.0).
- `npm run dev` serves the existing EN/VI public application.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` verify the baseline. The default build uses Turbopack.
- `npm run test:e2e` runs current public/Phase 1.4 regressions against an isolated production server on 3220.
- `npx playwright test --config=playwright.engineering.config.ts` runs camera/fallback checks on 3221 after building.

The internal camera page requires `BILLY_MUSEUM_ENGINEERING=1` at server runtime; this flag is off normally. It is a noindex diagnostic, not an authentication boundary. Never enable it on a public deployment. The production homepage is unchanged.

See [Engineering Baseline](docs/ENGINEERING_BASELINE.md) for fixture/export commands and [Light Court reference access](docs/art-direction/the-light-court/REFERENCE_ACCESS.md). Next.js security maintenance is outstanding; do not deploy this dependency baseline.
