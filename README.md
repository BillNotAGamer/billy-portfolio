# BILLY — The Museum of Built Worlds

BILLY is a bilingual digital museum for Billy Tran’s software products. Visitors can tour a 3D building, explore curated exhibits, or open a readable case study directly. A private publishing workspace lets the owner maintain the collection and its English and Vietnamese editions.

[Visit the museum](https://billytran-portfolio.netlify.app/en) · [Read the BILLY case study](https://billytran-portfolio.netlify.app/en/work/billy-museum-of-built-worlds)

## The archive behind the exhibition

A project listing gives each work a place. A professional archive also needs to show what the product was built to solve, how it works, and what evidence visitors can inspect. BILLY gives the same collection several depths of presentation, from an exhibit encountered on the tour to a case study a reader can open and share. The owner can update the published collection without a code release.

## Visiting the museum

- **The tour** follows a scroll-directed camera through the Light Court, Threshold, Grand Hall, Gallery Wing, and The Maker. Selected projects have custom 3D exhibits. The HTML collection provides direct links to project case studies.
- **The Gallery Wing** has eight curated bays. Visitors can choose an exhibit, move closer to its print, and open contextual panels for the problem, solution, engineering, and evidence. The archive includes published projects beyond the current bay selection.
- **The case studies** have their own URLs. Standard pages use the published exhibit record. Selected works add art-directed views such as a workflow trace, decision sequence, or layered system view.
- **The Private Studio** presents services, selected evidence, and a way to start an inquiry. Its spatial tour and editorial page draw from the same localized Studio content.

![Bronze doorway in a limestone wall opening onto the BILLY Studio](public/studio/artwork/studio-entrance-1280w.webp)

_BILLY Studio entrance, architectural artwork._

## Engineering the tour and the publishing workflow

### Keep the collection readable while the scene loads

The tour needs to establish a sense of place on screens with different proportions and graphics capabilities. BILLY couples a guided camera path with a separate HTML collection. The renderer uses Blender-authored geometry with baked lighting, which stores precomputed illumination in textures. The page preloads assets for the first frame, while the renderer loads gallery prints and the portrait later in the journey and limits how many pixels it draws on high-density screens. Portrait framing and reduced-motion handling adapt the journey. The collection and its links are in the initial HTML, including when JavaScript or WebGL is unavailable.

### Let curation change within a fixed building

The Gallery Wing has a fixed floor plan, while the owner needs to change the featured works independently of the 3D model. The application stores bay assignments separately from project records. For each language, it resolves the eligible published works into the eight bay positions. The 3D prints, exhibit panels, and index use this same view. The collection can grow while the number and positions of the bays stay fixed.

### Publish both languages with the same release boundary

The owner needs to revise public copy, placements, and media together while visitors continue to read the current edition. The content management system (CMS) separates working drafts from immutable releases. It validates the English and Vietnamese drafts and their media references, then updates both publication pointers in one database transaction. A successful publish invalidates public content caches. Both Studio modes reuse the same public-content mapping, so a Studio edit goes through the same drafting, preview, and publishing workflow as the rest of the museum.

## How the application is organized

BILLY runs as one Next.js application on Netlify, with separate public, owner, and draft-preview routes. Public routes read locale-specific published content on the server and pass the fields each view needs to the HTML and 3D renderers. The authenticated owner workspace handles edits and publication. Draft previews use the presentation components with a separate, uncached read path.

Supabase PostgreSQL stores drafts, releases, and exhibit assignments through Drizzle ORM. ImageKit holds private CMS originals. The application delivers resized WebP versions of validated media referenced by active releases. Versioned building and Studio assets are served separately from CMS media.

## Implementation and release evidence

React and TypeScript connect the editorial pages and controls to three.js scenes rendered with WebGL 2. Better Auth supports the single-owner sign-in and two-factor authentication. The [Netlify build configuration](netlify.toml) and [Next.js configuration](next.config.ts) define hosting and static-asset caching. The repository includes Vitest and Playwright checks for the content workflow, scene fallback, keyboard navigation, and Studio routes.

Both language editions are served by the live museum. The product case study linked above documents the development of the museum, Studio, and publishing workspace across releases. The implementation described here is traceable to the [owner-accepted source revision](https://github.com/BillNotAGamer/billy-portfolio/commit/c9bbc41f93f74fdf02020b0443eee12a3d849b4c).

## Project information

Billy Tran directs product requirements, technical decisions, and release acceptance. AI-assisted tools support research, implementation, testing, and iteration. The product-specific content, design, and implementation were developed for BILLY. See [third-party notices](THIRD_PARTY_NOTICES.md) for material, font, and software credits and licenses.

### Run locally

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

### Checks and maintenance

| Task                                                   | Commands                                                                                                 |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Build and serve                                        | `npm run build`, `npm run start`                                                                         |
| Static and unit checks                                 | `npm run lint`, `npm run typecheck`, `npm test`                                                          |
| Integration and browser checks with isolated test data | `npm run test:integration`, `npm run test:e2e:cms`                                                       |
| Database inspection and recovery rehearsal             | `npm run db:inspect`, `npm run db:verify`, `npm run db:backup -- <file>`, `npm run db:restore-rehearsal` |

The full script list also covers content proposals, media maintenance, and owner account recovery. [Package scripts](package.json).
