# Architecture

BILLY — The Museum of Built Worlds is a bilingual (English/Vietnamese) portfolio presented as a
cinematic, scroll-guided 3D museum, backed by a private, single-owner content management workspace.
This document describes the system as released (owner-accepted, decisions D01–D61 in
`docs/design/museum-masterplan/DESIGN_DECISIONS.md`).

## 1. System overview

```
Browser ─┬─ /en, /vi ............ static page (HTML + archive) → three.js museum (WebGL2)
         │                         └ /museum/architecture/* (immutable, versioned assets)
         ├─ /en/work/<slug> ...... static case studies
         ├─ /media/p/<ref>/<w>.webp  published images (publication checked per request)
         └─ /admin/** ............ owner workspace (Better Auth, no-store)
                │
Next.js 16 (App Router) ─── lib/cms (drafts, releases, publication) ─── Supabase PostgreSQL (schema "billy")
                         └── lib/media (inspection, delivery) ───────── ImageKit (private originals)
```

One Next.js application (a modular monolith, `AGENTS.md`). No other services, queues or workers.

| Layer                                                       | Location                                                                                                                    |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Routes and layouts                                          | `app/` — multiple root layouts: `(root)` redirect, `(site)/[locale]` public, `(admin)` workspace, `(preview)` draft preview |
| 3D museum                                                   | `components/astra/`                                                                                                         |
| Case studies and editorial components                       | `components/projects/`, `components/experience/`, `components/layout/`                                                      |
| Workspace UI                                                | `components/admin/`                                                                                                         |
| Content model, publishing, read model                       | `lib/cms/`                                                                                                                  |
| Database schema, client, test schemas, backup, runtime role | `lib/db/`, `drizzle/`                                                                                                       |
| Media inspection, provider, delivery                        | `lib/media/`                                                                                                                |
| Authentication and the owner gate                           | `lib/auth/`                                                                                                                 |
| Gallery contract (bays, projections)                        | `lib/gallery/`                                                                                                              |
| Addressing and discoverability                              | `lib/site.ts`, `app/sitemap.ts`, `app/robots.ts`                                                                            |
| Repository content (seed, offline source)                   | `content/`                                                                                                                  |
| Building sources and asset pipeline                         | `assets-source/museum/` (`docs/ASSET_PIPELINE.md`)                                                                          |
| Operations                                                  | `scripts/`, `docs/operations/`                                                                                              |

## 2. Public routes

| Route                         | Behaviour                                                                                 |
| ----------------------------- | ----------------------------------------------------------------------------------------- |
| `/`                           | Redirects to `/en`.                                                                       |
| `/en`, `/vi`                  | The museum. Statically generated from published content; revalidated on publication (§5). |
| `/:locale/museum`             | Permanent redirect to `/:locale` (query preserved).                                       |
| `/:locale/work`               | Permanent redirect to `/:locale#collection`.                                              |
| `/:locale/work/:slug`         | Case study of a published work; hreflang only to published translations.                  |
| `/media/p/:ref/:width.webp`   | Published image variants (§6).                                                            |
| `/sitemap.xml`, `/robots.txt` | From published content; indexing only with `BILLY_INDEXING=on`.                           |

The page's HTML always carries the readable archive (every published project, its details, the
Maker section and contact), so the content is available without JavaScript or WebGL.

## 3. The museum (client)

One continuous building with five destinations — **The Light Court → The Threshold → Grand Hall →
Gallery Wing → The Maker** — authored in Blender (`assets-source/museum/author_museum.py`, shared
configuration `museum.json`) and rendered by three.js.

- **Loading — The Museum Awakens** (`awakening.tsx`): in the first HTML, CSS-only and composited.
  Facade linework (`facade-lines.ts`, generated from `museum.glb` by `facade_lines.mjs` with hidden
  lines removed, in the arrival camera's frame) is revealed by a rising band of light, then
  dissolves onto the rendered facade. The reveal waits for a presented first frame; minimum
  composition 2.3 s (first visit), 1.3 s (returning), 0.35 s (same session), 0 s (reduced motion).
  Slow (20 s) or failed loads offer Retry and the Archive; without JavaScript it never appears.
- **Assets** (`assets.ts`): the 24 files of the first frame are requested with the HTML
  (`preload`); URLs carry a content hash of `public/museum/architecture/` computed in
  `next.config.ts`, served `immutable` for a year.
- **Renderer** (`scene.ts`, `materials.ts`): WebGL2; baked lightmaps (exterior, interior, signature
  collection) carry sky, bounce and architectural light; the golden-hour sun and its shadow are
  real-time; planar floor reflections; reflection probes captured once at start; bloom, filmic
  output and a grade. Geometry is batched by material and split by region. A lost WebGL context is
  recovered once with a fresh renderer; a second loss leaves the readable museum.
- **Guided journey** (`journey.ts`, `beats.ts`): scroll progress p ∈ [0, 1] maps to a camera on a
  centripetal Catmull-Rom path through authored keys. The camera rests only at compositions
  (beats); keys between them are waypoints. Each span has a pace (arrival, passage, focus, an even
  corridor walk, a long reveal into the Maker), moves at an even speed along the arc length and
  turns along a no-roll direction spline. The follow is a critically damped spring capped at 0.42
  of the journey per second. Chapter navigation glides to neighbours and dips to dark for distant
  chapters. Reduced motion: compositions only, instantly. Words settle when the camera enters a
  composition's hold (0.02).
- **Grand Hall:** three static signature works (A The Stratified Order, B The Art of Welcome,
  C The Passage of Clarity), with notes and case-study links.
- **Gallery Wing** (`gallery-wing.ts`, `exhibition.ts`, `exhibition-print.ts`, `gallery-panels.tsx`):
  eight physical bays; prints composed from project data (no hand-made posters), loaded on the way
  (p > 0.37); a visitor can step up to a work (frontal focus, critically damped walk), read Project
  Details — Context · Challenge · Solution | Engineering · Outcome · Evidence — and return to exactly
  the same place. Pointer, touch and keyboard.
- **The Maker** (`portrait.ts`): the owner's portrait drawn whole in the golden frame under exactly
  five spotlights, loaded past p = 0.8; the neutral canvas stays if it cannot load.

## 4. Content model and publishing (`lib/cms/`)

| Item                              | Payload (both languages)                                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Work                              | exhibit summary and details, representative image with copy, optional art-directed case study                                                                       |
| `museum-profile`                  | Light Court (identity, tagline, hero), Threshold, Archive, The Maker (statement, biography, capabilities, philosophy, principles, contact), contact links, portrait |
| `exhibition:signature-collection` | Grand Hall texts; placements `exhibit-a…c`                                                                                                                          |
| `exhibition:gallery-wing`         | heading, introduction; placements `bay-01…08`                                                                                                                       |

- Payloads are validated by Zod (strict objects, NFC text, length limits, https-only links).
  Publication requires both languages, no empty text and approved images; optional entries
  appear in both languages or neither.
- **Drafts never change what visitors see.** Drafts are per locale with compare-and-swap
  versions; publishing writes immutable releases (append-only), moves the publication pointers and
  records placements in one transaction, idempotent by operation receipt. Unpublishing a project
  removes its gallery placement in the same transaction. Every change is in the append-only audit.
- **Read model:** `readBundle` → `toMuseum`/`toWorks`/`toGallery` projections; the public read goes
  through `unstable_cache` with tag `billy-public` (15-minute safety net); every publish, unpublish
  and curator change expires it immediately (`updateTag` + `revalidatePath`).
- **Brand foundations** (D49): `content/brand.ts`; `npm run content:propose-brand -- --apply` saves
  them as the profile's draft for review; it never publishes.

## 5. Database (`lib/db/`, `drizzle/`)

- Supabase PostgreSQL, schema `billy` (21 tables + migration history): `administrator`,
  `content_item`, `work_slug`, `content_draft`, `content_release`, `publication`,
  `release_relation`, `draft_relation`, `media_asset`, `media_usage`, `release_media`,
  `audit_event`, `operation_receipt`, `session_guard`, `rate_limit_bucket`, and Better Auth's
  `auth_user`, `auth_account`, `auth_session`, `auth_verification`, `auth_two_factor`,
  `auth_rate_limit`.
- Isolation: row-level security on every table with no policies, no grants to `anon`,
  `authenticated` or `service_role` (Supabase's Data API exposes nothing; `npm run db:verify`).
  Release history and the audit trail are append-only by trigger.
- Migrations are non-destructive (`npm run db:migrate`). Disposable `billy_it_<random>` schemas
  serve the tests and are the only schemas test code may drop.
- The application connects as `postgres` (D57). A least-privilege runtime role is prepared and
  verified (`lib/db/runtime-role.ts`, `npm run db:runtime-role`) for later adoption.
- Connection: pool size and idle time from `BILLY_DB_POOL` / `BILLY_DB_IDLE_SECONDS`; on Netlify the
  IPv4 session pooler; prepared statements off automatically behind a transaction pooler.

## 6. Media (`lib/media/`)

- Uploads (owner only): bytes are inspected — JPEG, PNG or WebP, single frame, 8-bit, at most
  `BILLY_UPLOAD_MAX_MIB` (4 MiB in production, D56; 10 MiB contract maximum), 8,000 px per side,
  16 megapixels — then stored as **private** ImageKit files under `BILLY_MEDIA_FOLDER` and
  quarantined until the owner approves rights and redaction (fresh second factor).
- Delivery: only fixed-width WebP variants (320, 768, 1024, 1280, 2048 or the original width)
  through `/media/p/<opaque>/<width>.webp`, which checks the current publication and approval on
  every request; browsers may cache 5 minutes (T2 window). The owner's preview route is
  authenticated and never cached. Originals are never delivered.
- Deletion is refused while an image is used; reconciliation (`npm run media:reconcile`) finishes
  interrupted deletions and removes orphaned uploads of this application only.

## 7. Authentication and security (`lib/auth/`)

- One owner, no registration; provisioning and recovery only from the terminal
  (`npm run owner:setup`, `owner:recover`; `docs/operations/OWNER_ACCOUNT.md`).
- Password (12–128) + TOTP + recovery codes (Better Auth). Sessions: database-backed, revocable,
  at most 12 hours from sign-in (never extended, also across rotation), ended after 30 minutes
  without activity. Sensitive operations need a factor confirmed in the last 5 minutes
  (`lib/auth/policy.ts`).
- Every Server Action and workspace route checks the exact origin, Fetch Metadata, a CSRF token
  bound to the session, the session and the owner record. Rate limits live in the database.
- Headers (`next.config.ts`): workspace and auth responses are `no-store`, `noindex`,
  `no-referrer`, not framable; public responses send nosniff, a referrer policy,
  `X-Frame-Options: SAMEORIGIN`, a Permissions-Policy, a framing/base/form/object CSP and HSTS.
- Secrets are server-only (`lib/env.ts`); the only public build value is the museum asset hash.

## 8. Discoverability

Absolute canonical URLs (`BILLY_SITE_URL`), hreflang with `x-default`, Open Graph and Twitter cards
with artwork rendered from the real court (`public/og/`, `scripts/og-artwork.mjs`), JSON-LD
(WebSite, Person, CreativeWork), a sitemap of published pages and a robots policy that keeps the
workspace out. Indexing is off until production acceptance (D60).

## 9. Verification

| Suite       | Command                             | Scope                                                                                                                   |
| ----------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Unit        | `npm test`                          | content, CMS rules, journey, gallery geometry, media inspection, session policy, assets                                 |
| Integration | `npm run test:integration`          | real database and ImageKit, disposable schema and folder; `BILLY_IT_RUNTIME_ROLE=1` runs it as the least-privilege role |
| End to end  | `npm run test:e2e:cms`              | isolated production build, disposable schema and test owner; museum, workspace, Firefox/WebKit/phone emulations         |
| Quality     | `npm run typecheck`, `npm run lint` |                                                                                                                         |

## 10. Known limitations

- The in-process page and media caches are per server instance; publication is still checked per
  media request, and published images may live up to 5 minutes in browsers and the CDN.
- Supabase Free has no automated backups (`docs/operations/RECOVERY.md`); ImageKit originals are
  not in database backups.
- No QR code at authenticator enrolment; passkeys not configured.
- Tested in Chromium, Firefox and WebKit engines and phone emulations, not on real devices or with
  screen readers.

## 11. Reconciliation with the domain specifications

The specifications in `docs/museum-architecture/` (1A–1C) were followed where they fit a
single-owner release and deliberately deviated from where noted:

| Specification                                    | As built                                                                                                                |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Twelve core tables (1A/01)                       | Followed, plus Better Auth's tables, `session_guard`, `rate_limit_bucket` and `draft_relation`                          |
| Text + CHECK, RESTRICT foreign keys, no cascades | Followed; cascades only from Better Auth's user to its sessions, accounts and factors                                   |
| Append-only releases and audit                   | Database triggers reject UPDATE, DELETE and TRUNCATE                                                                    |
| Per-locale drafts with compare-and-swap          | Followed; both languages are saved and published together                                                               |
| Approval bound to a draft digest                 | Publishing is the approval: a fresh second factor and the payload digest in the release (one owner)                     |
| Claim manifest                                   | Not implemented; the content makes no metric claims                                                                     |
| Placements in `release_relation`                 | Followed: slots `bay-01…08`, `exhibit-a…c`; draft slots in `draft_relation` with database uniqueness                    |
| Optional placements return on republication      | Unpublishing removes the placement through a new release (no silent resurrection)                                       |
| Media approval per usage scope                   | Approval per asset (rights reviewed, redaction verified or not required)                                                |
| Isolated decoder, re-encode, quarantine          | Quarantine and byte inspection; delivery only as ImageKit's fixed re-encoded WebP renditions; originals never delivered |
| T2/T3 delivery classes                           | Published media is T2 with a 300-second browser window, re-checked per request                                          |
| No shared caching, dynamic reads (B-P05)         | Static pages with immediate tag expiry after every change (owner brief)                                                 |
| Seven-scene manifest                             | Five destinations (owner brief); destination copy lives in the profile and the two exhibitions                          |
| Bootstrap never by URL                           | `npm run owner:setup` in the terminal                                                                                   |
| Tier 2 recovery                                  | `npm run owner:recover`: new password, authenticator removed, sessions ended, audited                                   |
| Passkeys preferred                               | Password + TOTP + recovery codes                                                                                        |

The Gallery Wing maps the content model as: a project is a Work, the wing is one Exhibition, a bay
is a stable placement slot of that exhibition (`lib/gallery/contract.ts`).
