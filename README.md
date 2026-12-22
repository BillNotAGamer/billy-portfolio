# BILLY — The Museum of Built Worlds

A bilingual (English / Vietnamese) portfolio presented as a cinematic 3D museum. Visitors move
through one continuous building — **The Light Court, The Threshold, the Grand Hall, the Gallery Wing
and The Maker** — guided by scroll, with every project also available as readable HTML and as
case studies. The owner manages content, the gallery and media through a private,
single-owner workspace.

- **Museum:** three.js (WebGL2) rendering of a Blender-authored building with baked lighting, a
  directed camera journey, a loading composition drawn from the real facade, and an accessible
  HTML archive that works without JavaScript or WebGL.
- **Content:** drafts and immutable releases in Supabase PostgreSQL, bilingual validation, a
  curator for the Gallery Wing's eight bays, publication with immediate cache invalidation.
- **Media:** private ImageKit originals; visitors receive only re-encoded WebP variants of
  published, approved images.
- **Security:** one owner, password + TOTP + recovery codes, 12-hour sessions with a 30-minute idle
  limit, fresh second factor for sensitive actions, append-only audit trail, no public data API.

## Requirements

- Node.js 24 or later, npm.
- A Supabase PostgreSQL project and an ImageKit account. See [.env.example](.env.example) for configuration.

## Getting started

```sh
npm ci
cp .env.example .env          # fill in the values (never commit them)
npm run db:migrate            # non-destructive; creates the "billy" schema
npm run content:import        # the verified repository content, published once
npm run owner:setup           # the one owner account, privately, in the terminal
npm run dev                   # http://localhost:3000
```

Use `http://localhost:3000` (not `127.0.0.1`): the workspace checks its origin exactly. The museum
is at `/en` and `/vi`; the workspace at `/admin`.

## Scripts

| Command                                                             | Purpose                                                                                                                        |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev` / `build` / `start`                                   | Development server, production build, production server                                                                        |
| `npm test`                                                          | Unit tests (Vitest)                                                                                                            |
| `npm run typecheck` / `lint`                                        | TypeScript and ESLint                                                                                                          |
| `npm run test:integration`                                          | Real database and ImageKit through a disposable schema and folder                                                              |
| `npm run test:e2e:cms`                                              | Isolated production build, disposable database and test owner, Playwright (museum, workspace, Firefox/WebKit/phone emulations) |
| `npm run db:migrate` / `db:inspect` / `db:verify`                   | Migrations; read-only inspection; Data API isolation check                                                                     |
| `npm run db:backup -- <file>` / `db:restore-rehearsal`              | Logical backup; restore rehearsal into a disposable schema                                                                     |
| `npm run db:runtime-role`                                           | Prints the least-privilege runtime role's SQL (nothing is executed)                                                            |
| `npm run content:import` / `content:import-portrait -- <file.webp>` | Initial content and portrait import (idempotent)                                                                               |
| `npm run content:propose-brand [-- --apply]`                        | Brand copy as the profile's draft (never publishes)                                                                            |
| `npm run media:check` / `media:reconcile`                           | ImageKit round-trip probe; orphan cleanup                                                                                      |
| `npm run owner:setup` / `owner:status` / `owner:recover`            | Owner account provisioning, status, recovery                                                                                   |

## Documentation

The architecture, design references, and operating runbooks live in the owner's private docs
directory. See [AGENTS.md](AGENTS.md) for repository guidelines and
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for asset credits and licences.

## Status

Owner-accepted release (decision D54). Hosting: Netlify Free on its default HTTPS subdomain; search
indexing stays off until production acceptance. Integration into `main` and deployment are
separately authorized steps. The development history (phase reports, review evidence, superseded
experiments) and large design sources are kept in a verified archive outside Git.

The project's content, design and code are original work for Billy; third-party assets are listed
in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
