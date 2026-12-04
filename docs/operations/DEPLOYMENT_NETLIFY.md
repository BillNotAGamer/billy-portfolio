# Deployment runbook — Netlify Free

Status: **prepared, not deployed.** Release decisions D55–D60 (Netlify Free, 4 MiB uploads, `postgres`
retained, indexing off until production acceptance). Deployment needs the owner's separate
authorization.
Everything below can be done from the Netlify and Supabase dashboards; no paid service is needed.

## 1. Compatibility verdict

**Compatible.** The upload question is decided: 4 MiB (D56). Next.js 16.4.6 runs on Netlify through the
OpenNext adapter that Netlify applies automatically (Netlify announced Next 16 support on
2025-10-21; adapter 5.16.x; Netlify's Nov 2026 Next.js advisory requires the adapter ≥ 5.16.6 with
next ≥ 16.4.5 — the adapter auto-updates). App Router, static generation with revalidation, Server
Actions, route handlers, `updateTag`/`revalidatePath` (tag purge across the CDN within seconds) and
Turbopack builds are listed as supported.

| Area                      | Finding                                                                                                                           | Resolution                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Request body limit        | Functions buffer 6 MB; binary bodies are Base64-encoded, so about **4.5 MB** of upload. The 10 MiB media contract cannot pass.    | Decided: `BILLY_UPLOAD_MAX_MIB=4` (§2, D56); the workspace refuses larger files before sending them.                                                                                                                                                                                                                                                                                                                                         |
| Function timeout / memory | 60 s synchronous, 1024 MB (Free).                                                                                                 | Every request finishes in well under a few seconds.                                                                                                                                                                                                                                                                                                                                                                                          |
| Function region           | `cmh` (Ohio) on Free; changing it is a paid feature.                                                                              | Public pages are static and cached at the edge; the workspace pays the database round trip to the Supabase region (Singapore ≈ 200+ ms per query from Ohio): slower admin pages, nothing breaks.                                                                                                                                                                                                                                             |
| Database connectivity     | Functions reach IPv4 only; Supabase's direct connection is IPv6.                                                                  | Use Supabase's **session pooler** (port 5432, IPv4). `lib/db/client.ts` keeps a pool of `BILLY_DB_POOL` (2) per instance and releases idle connections after `BILLY_DB_IDLE_SECONDS` (10). The transaction pooler (6543) also works (prepared statements are switched off automatically) but Supabase documents pipelining caveats for postgres.js there, so the session pooler is the default. Free tier: 200 pooler clients, pool size 15. |
| Cache consistency         | The adapter stores the Next.js cache in Netlify Blobs and purges the CDN by tag on `revalidateTag`/`updateTag`.                   | Publish, unpublish and curator changes already expire the `billy-public` tag and paths; the public cache is consistent across instances.                                                                                                                                                                                                                                                                                                     |
| Published media           | `/media/p/…` re-checks publication on every function request and sends `Cache-Control: public, max-age=300`.                      | The edge may also keep a variant ≤ 5 min after withdrawal — the accepted T2 window (Phase 05).                                                                                                                                                                                                                                                                                                                                               |
| Static 3D assets          | A first visit transfers 5.9 MB (measured, compressed; 7.2 MB of museum files uncompressed, GLB 4.1 MB); no per-file deploy issue. | Versioned URLs + one-year immutable caching (`netlify.toml`, `next.config.ts`): a returning visitor downloads nothing again.                                                                                                                                                                                                                                                                                                                 |
| Secrets at run time       | Only variables set in the **UI** reach functions (not `netlify.toml`).                                                            | §4.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Better Auth               | One exact origin; secure cookies follow from an https `BETTER_AUTH_URL`.                                                          | `BETTER_AUTH_URL = https://<site>.netlify.app`. Deploy previews have other origins: the workspace refuses them by design.                                                                                                                                                                                                                                                                                                                    |
| Cloudflare Workers Free   | 10 ms CPU per request on Free.                                                                                                    | Not a realistic contingency for server rendering + auth + database; not needed.                                                                                                                                                                                                                                                                                                                                                              |

Sources (checked 2026-12-03): docs.netlify.com — functions configuration (2026-09-17), functions
environment variables (2026-10-03), caching overview (2026-11-10), Next.js overview (2026-02-04),
credit-based pricing plans (2026-10-30), billing FAQ (2026-10-07); netlify.com/changelog (Next.js 16,
2025-10-21; pricing update 2026-04-14); supabase.com/docs — connecting to Postgres, compute and disk,
backups, free project pausing.

## 2. Upload size (decided: 4 MiB, D56)

Uploads go through a function, which carries about 4.5 MB of image, so production sets
`BILLY_UPLOAD_MAX_MIB=4`. The server still checks every byte before ImageKit sees it, and the
workspace refuses a larger file with a clear message before sending it. Portfolio images exported
as WebP or quality-85 JPEG at 2560 px are normally 0.3–2 MB. (Direct browser-to-ImageKit uploads,
which would allow 10 MiB, were not adopted.)

## 3. Free-plan budget (credits)

Netlify Free gives **300 credits a month, hard limit**; when they run out every site of the team is
**paused** until the next cycle (no overage on Free). Rates: production deploy **15**; bandwidth
**20 per GB**; web requests **2 per 10,000**; function compute **10 per GB-hour**; deploy previews
and failed deploys free.

| Use                                                                                                                                        | Credits               |
| ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------- |
| 4 production deploys a month                                                                                                               | 60                    |
| First visits: 5.9 MB each if the CDN compresses the model as measured locally, up to ≈ 7.6 MB if it does not → 1 GB ≈ 130–170 first visits | 20 per 130–170 visits |
| Returning visitors (immutable cache): ~0.2 MB                                                                                              | ≈ 0                   |
| Requests and compute for a personal portfolio                                                                                              | a few                 |

Roughly **4 deploys + 1,500–1,900 first visits a month** fit (240 credits left after the deploys: about 12 GB, minus about 2 credits per 200 visits for requests). Deploy in batches (every production deploy
costs 15), watch the 50/75/90 % alerts, and keep the readable archive and case studies (light) as
the pages most shared. Accounts created before 2025-09-04 on the legacy Free plan have 100 GB and
300 build minutes instead.

## 4. One-time setup

1. **Database (Supabase dashboard).** Connect → _Session pooler_ → copy the URI (user
   `postgres.<project-ref>`, host `aws-<n>-<region>.pooler.supabase.com`, port 5432).
   The release connects as `postgres` (D57). The least-privilege runtime role stays prepared for
   later (`npm run db:runtime-role` prints its SQL; nothing is executed); do not change live roles
   as part of the release.
2. **Netlify.** New site → import the Git repository (after the owner authorizes repository
   integration). Build settings come from `netlify.toml` (Node 24, `npm run build`, publish `.next`).
3. **Environment variables** (Site configuration → Environment variables; scope: Builds and
   Functions; production context unless noted):

   | Variable                                                               | Value                                                                                                                                                                                       |
   | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `SUPABASE_DATABASE_URL`                                                | session pooler URI from step 1                                                                                                                                                              |
   | `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT` | as in your `.env`                                                                                                                                                                           |
   | `BETTER_AUTH_SECRET`                                                   | the **same** value as in your `.env.local` (a new value makes the enrolled authenticator unreadable; then use `npm run owner:recover`)                                                      |
   | `BETTER_AUTH_URL`                                                      | `https://<site>.netlify.app`                                                                                                                                                                |
   | `BILLY_SITE_URL`                                                       | `https://<site>.netlify.app`                                                                                                                                                                |
   | `BILLY_INDEXING`                                                       | **leave unset** for the first live verification (pages say `noindex`, `robots.txt` disallows everything); set `on` in the production context after production acceptance (D60) and redeploy |
   | `BILLY_DB_POOL` / `BILLY_DB_IDLE_SECONDS`                              | `2` / `10`                                                                                                                                                                                  |
   | `BILLY_UPLOAD_MAX_MIB`                                                 | `4`                                                                                                                                                                                         |

4. **Deploy** (production deploy = 15 credits). The build reads published content from the database
   (static pages), so the database must be reachable from the build.

## 5. After the first deploy

- `/en`, `/vi`: the loading composition, then the museum; `/en/work/freight-operations`.
- `curl -sI https://<site>/museum/architecture/museum.glb?v=x` → `cache-control: public,
max-age=31536000, immutable`; check `content-encoding` (compression of `.glb` is not documented).
- `/robots.txt` disallows everything and pages carry `noindex` (indexing off, D60);
  `/sitemap.xml` lists both languages with the production address.
- After production acceptance: set `BILLY_INDEXING=on`, redeploy, and check that `/robots.txt` now
  allows the museum and points to the sitemap.
- Share preview (e.g. a social card validator) shows `og/billy-en.jpg`.
- `/admin/login` → sign in with password and authenticator; the sidebar shows "Session ends by …"
  (12 h at most). Publish a harmless draft and confirm the public page changes within seconds.
- Upload a small image in the Media Library; a 5 MB file is refused with a clear message.

## 6. Operations

- **Supabase Free pauses** a project after a week of low activity: public pages keep their last
  generated version; the workspace and revalidation fail until you restore the project in the
  dashboard. Regular visits normally keep it active.
- **Backups:** Supabase Free has no automated backups — see `RECOVERY.md`.
- **Rollback:** Netlify keeps previous deploys; "Publish deploy" on an earlier one is instant and free.
- **Secrets:** rotate ImageKit and database passwords in their dashboards, then update the Netlify
  variables and redeploy. Never rotate `BETTER_AUTH_SECRET` without planning the authenticator
  recovery.
