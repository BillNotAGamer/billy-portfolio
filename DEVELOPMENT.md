# BILLY development guide

## Run locally

Use Node.js 24 or later with npm, a development Supabase PostgreSQL project, and an ImageKit account. Fill in `.env` locally using the [environment template](.env.example) and keep your values out of Git.

```sh
npm ci
cp .env.example .env
# Fill in .env with your development configuration before continuing.
npm run db:migrate
npm run content:import
npm run owner:setup
npm run dev
```

The initial content import seeds and publishes the repository records. Provision the owner account in the terminal. Use `http://localhost:3000` for the exact origin check. The museum is at `/en` and `/vi` and the local owner workspace is at `/admin`.

## Checks and maintenance

| Task                                                   | Commands                                                                                                 |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Build and serve                                        | `npm run build`, `npm run start`                                                                         |
| Static and unit checks                                 | `npm run lint`, `npm run typecheck`, `npm test`                                                          |
| Integration and browser checks with isolated test data | `npm run test:integration`, `npm run test:e2e:cms`                                                       |
| Database inspection and recovery rehearsal             | `npm run db:inspect`, `npm run db:verify`, `npm run db:backup -- <file>`, `npm run db:restore-rehearsal` |

The full script list also covers content proposals, media maintenance, and owner account recovery. [Package scripts](package.json).
