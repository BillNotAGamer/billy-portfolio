# Billy Museum product architecture

Status: **PROPOSED** architecture built on **APPROVED** product direction

Phase: Museum Phase 0R1
Last reviewed: 2026-11-15

## 1. Decision-status legend

| Status     | Meaning                                                              |
| ---------- | -------------------------------------------------------------------- |
| `APPROVED` | Explicitly accepted by the owner and safe to treat as a requirement. |
| `PROPOSED` | A technical design for validation; not an implementation mandate.    |
| `OPEN`     | A decision remains unresolved.                                       |
| `BLOCKED`  | Evidence or a prerequisite is missing.                               |

## 2. Product contract

`APPROVED` — Billy — The Museum of Built Worlds combines:

1. an immersive cinematic digital museum;
2. a professional archive of real engineering work; and
3. a private, secure content-management backend.

`APPROVED` — The current editorial frontend is a protected baseline to evolve, not a disposable prototype. Public content remains bilingual English/Vietnamese. A Work may be a custom Signature Exhibit or a controlled-preset Standard Exhibit and supports Exhibit Summary, Case Study, and optional Technical Deep Dive layers.

## 3. Verified current architecture

The repository currently contains a frontend-only Next.js App Router application:

- Next.js 16.4.3, React/React DOM 19.3.1, TypeScript 6.0.3, Node `>=24.0.0`;
- route groups `(root)` and `(site)` with locale routes generated for `en` and `vi`;
- 14 production routes at build time: root, not-found, two home pages, two work indexes, six case-study pages, and the icon route;
- three file-backed case studies: Freight Operations, Hospitality Platform, and Logistics Client Portal;
- localized content in `content/portfolio.ts` and `content/case-studies.ts`;
- a typed evidence registry and public filtering functions in `content/project-evidence.ts`;
- server components by default with four focused client interaction components;
- CSS/SVG/DOM-based editorial motion; no Three.js, GSAP, canvas, WebGL, database, ORM, authentication, object-storage, API route, or deployment configuration;
- static generation through `generateStaticParams`; no runtime fetches or explicit cache configuration.

Current route behavior is protected:

| URL shape               | Source                                     | Current behavior                                      |
| ----------------------- | ------------------------------------------ | ----------------------------------------------------- |
| `/`                     | `app/(root)/page.tsx`                      | Redirects to `/en`.                                   |
| `/[locale]`             | `app/(site)/[locale]/page.tsx`             | Localized editorial home.                             |
| `/[locale]/work`        | `app/(site)/[locale]/work/page.tsx`        | Localized project index.                              |
| `/[locale]/work/[slug]` | `app/(site)/[locale]/work/[slug]/page.tsx` | Six statically generated localized case-study routes. |

## 4. Target system shape

`PROPOSED` — Evolve the repository as a modular monolith so public presentation, administration, domain rules, and persistence stay independently testable without introducing network boundaries prematurely.

```text
Next.js application
├── Public museum experience
│   ├── Published read models
│   ├── Editorial/server components
│   └── Progressive visual renderers and fallbacks
├── Secure administration
│   ├── Single-owner authenticated authoring and preview
│   ├── Publication workflow
│   └── Media review and approval
├── Application/domain modules
│   ├── Works, collections, exhibitions
│   ├── profile, experience, credentials
│   ├── localization and revisions
│   └── publishing and media policy
└── Infrastructure adapters
    ├── relational persistence
    ├── authentication/session provider
    └── private/public object storage
```

### Boundary rules

- `APPROVED` — Domain content is independent of visual rendering mechanisms.
- `APPROVED` — Signature and Standard rendering modes do not alter the publication or security model.
- `PROPOSED` — A server-only data-access layer performs authorization and emits minimal typed DTOs/read models.
- `PROPOSED` — Public pages consume only a published projection; admin and preview surfaces consume separately authorized models.
- `PROPOSED` — Localized content is revisioned with its parent record and cannot silently fall back to draft text on a public page.
- `APPROVED` — V1 has one owner-administrator; draft preview requires authenticated, server-authorized administrator access. Multi-user editorial workflow and advanced RBAC are out of scope.
- `OPEN` — PostgreSQL and Drizzle remain candidates until the Phase 1 schema contract and deployment constraints are validated.
- `OPEN` — Better Auth and object-storage solutions remain candidates; providers and dependencies are unselected.
- `OPEN` — A rendering/animation stack remains unselected. The approved references are now available, but a constrained prototype must establish required geometry, lighting, camera, fallbacks, and performance before package selection.

## 5. Module contracts

| Module         | Owns                                                              | Must not own                                        |
| -------------- | ----------------------------------------------------------------- | --------------------------------------------------- |
| Works          | Work identity, exhibit mode, content levels, localized revisions  | Authentication sessions or renderer code            |
| Collections    | Ordered grouping and public collection metadata                   | Work publication authority                          |
| Exhibitions    | Curated narrative and ordered placements                          | Media rights or raw storage credentials             |
| Profile        | Identity, professional experience, technical/language credentials | Project evidence claims                             |
| Media          | Originals, variants, provenance, rights, redaction, approval      | Public publication decisions for parent content     |
| Publishing     | State transitions, release snapshots, preview/public projection   | Authoring UI layout                                 |
| Rendering      | Typed presentation configuration and progressive enhancement      | Factual content, approval state, or database writes |
| Administration | Authenticated orchestration of application use cases              | Direct database access from client components       |

## 6. Rendering contract

`PROPOSED` — Public content first renders as semantic HTML. Visual systems enhance it through one of two adapters:

- Signature Exhibit: a code-owned, art-directed renderer keyed by a stable exhibit identifier.
- Standard Exhibit: a renderer selected from a small typed preset union with constrained parameters.

Both receive the same sanitized public read model. Neither can request draft records or private media directly. Every immersive scene requires a no-WebGL semantic equivalent and a reduced-motion presentation.

## 7. Caching and publication

The current app is statically generated and has no explicit application cache. `next.config.ts` does not enable Cache Components.

`PROPOSED` for Phase 1 specification:

- keep admin, draft, and preview reads request-scoped and non-shared;
- cache only public published projections;
- tag public entries by stable non-sensitive identifiers, never credentials, raw email addresses, or preview tokens;
- invalidate affected public projection tags only after an authorized publish/unpublish transaction succeeds;
- define stale-content behavior and rollback semantics before implementing cache invalidation.

No cache API is selected in Phase 0. Next.js 16.4 behavior must be verified against `node_modules/next/dist/docs/` when the contract is implemented.

## 8. Compatibility strategy

- Keep existing locale paths and slugs stable unless a later owner-approved migration includes redirects and SEO review.
- Introduce persistence behind typed repository/read-model interfaces, then prove parity against current file-backed content before switching public reads.
- Keep the current evidence registry behavior as a security regression fixture: pending real-project media must remain absent from public output.
- Preserve the four existing interaction islands until a replacement passes creative, accessibility, and regression gates.
- Add new museum surfaces incrementally so the accepted Phase 1.4 showcase remains runnable throughout development.

## 9. Architecture gate for Phase 1

Phase 1 may proceed as specification work. Application implementation must not begin until the following specifications are reviewed and accepted:

- relational ERD, identifiers, revisioning, locale, and state-transition rules;
- server authorization and public-projection contract;
- media storage, approval, redaction, and delivery contract;
- frontend/backend read-model contract with baseline parity fixtures;
- creative prototype contract covering references, fallbacks, motion, and performance budgets.

## 10. Non-goals

Phase 0R1 does not approve a CMS implementation, schema migration, provider, auth library, object store, rendering dependency, full 3D editor, microservice split, event bus, or new public route.
