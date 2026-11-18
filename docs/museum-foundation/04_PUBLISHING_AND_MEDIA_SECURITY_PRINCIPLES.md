# Publishing and media security principles

Status: **APPROVED** security outcomes; implementation controls **PROPOSED** or **OPEN**

Phase: Museum Phase 0R1
Last reviewed: 2026-11-15

## 1. Non-negotiable outcomes

- Administrator-only functionality is protected on the server.
- Every mutation validates the current session and authorization close to the data operation.
- Draft or unpublished content cannot enter public HTML, API responses, metadata, feeds, sitemaps, search indexes, shared caches, or client bundles.
- Private, rejected, or approval-pending media cannot be publicly addressable.
- Publication is an explicit authorized transition, not a boolean accepted from a client form.
- Secrets, private client data, credentials, internal endpoints, and raw approval notes never enter reports, logs, test fixtures, screenshots, or public projections.

## 2. Current reusable control

`VERIFIED` — `content/project-evidence.ts` classifies conceptual versus real-project media and exposes public DTOs only when publication, content review, redaction, and media presence gates pass. Unit and E2E tests assert that pending real media is excluded.

This is a valuable regression contract, but it is not a complete CMS security system. It has no authenticated administration, durable audit log, storage access control, or server mutation boundary.

## 3. Trust boundaries

```text
Untrusted browser input
        |
        v
Authenticated server action / route handler
        |
  session + authorization + validation
        |
        v
Application use case -> server-only DAL -> database/private object store
        |
        v
Authorized publish transaction -> minimal public projection/public variants
```

Client components may request operations and render authorized DTOs; they never decide authorization or publication eligibility.

## 4. Authentication and authorization

`APPROVED` — V1 has one owner-administrator. Multi-user editorial workflow, shareable draft preview, and advanced RBAC are out of scope. Every draft preview requires an authenticated, server-authorized administrator session.

`OPEN` — Authentication provider/library and session persistence. Better Auth remains a candidate only.

`PROPOSED` controls:

- secure, HTTP-only, same-site session cookies with production-only secure transport;
- session rotation/revocation and bounded idle/absolute lifetimes;
- CSRF protection appropriate to the selected action/route mechanism;
- rate limiting for login, preview, upload, and mutation endpoints;
- server checks for every read of non-public data and every mutation;
- least-privilege single-administrator access.

## 5. Public projection

`PROPOSED` — Treat the public model as a separately constructed DTO/read model:

- query only a committed `PublicationRelease` and its immutable revision;
- include only locale-approved content and independently approved claims/media usages;
- omit internal IDs where unnecessary and omit all audit/security fields;
- fail closed when a relationship points to an ineligible record;
- test negative cases: draft, unpublished, rejected, expired approval, wrong locale, missing variant, and unauthorized preview;
- update/invalidate public caches only after the publication transaction succeeds.

## 6. Preview boundary

Preview must never reuse the public cache or mark a draft asset public.

`APPROVED` — V1 uses authenticated administrator preview only. Phase 1 must specify session expiry/revocation and server authorization for every preview read; it must not introduce public or shareable preview grants.

Preview responses should set restrictive indexing and caching headers and must not expose private originals through guessable URLs.

## 7. Media lifecycle

`PROPOSED` lifecycle:

```text
upload -> quarantined -> validated -> review/redaction -> approved usage
  |          |              |              |                |
 reject   no public URL   variants      rights record     public variant
```

Required controls:

- server-generated object keys; never trust a client path or filename;
- allowlisted media types validated by signature/magic bytes, size, dimensions, duration, and decode success;
- malware/content scanning appropriate to the accepted formats;
- private originals and quarantined uploads separated from public delivery;
- derived public variants generated from an approved source and stored with transformation metadata;
- asset-specific provenance, rights, owner/client approval, redaction status, and re-review date;
- signed, short-lived access for private preview where supported;
- revocation/unpublish removes delivery authorization and invalidates dependent projections/caches;
- SVG and active document formats rejected or sanitized under an explicit policy.

`OPEN` — Object-storage provider, scanning mechanism, image/video transformation service, CDN, retention, and deletion policy.

## 8. Upload and authoring validation

- Validate all structured content at the server boundary with a shared schema.
- Do not accept raw executable components, scripts, shader source, arbitrary iframe sources, or unrestricted HTML from the CMS.
- Sanitize any later-approved rich-text subset and test stored/reflected injection cases.
- Resolve media references by authorized IDs, not user-controlled URLs.
- Preserve an audit record for sensitive actions: login/session events where appropriate, upload/reject/approve, publish/unpublish, and preview access to non-public revisions.

## 9. Cache safety

- Public published data may use shared caching after the contract is accepted.
- Admin and draft responses must be private/no-store or use a specifically validated private cache.
- Cache keys and tags must contain stable non-sensitive IDs only; they are not a secret store.
- Never cache authorization decisions across users without a proven user/session boundary.
- Unpublish and media revocation require tested invalidation and stale-content handling.

## 10. Verification gate

Before public release, demonstrate:

- unauthorized admin/read/mutation denial;
- draft and unpublished leakage tests across HTML, RSC payloads, metadata, feeds, sitemaps, caches, and media URLs;
- approval-pending/private media denial;
- server-enforced publish authorization and invalid state-transition denial;
- upload type/size/decode/path validation;
- sanitized public DTO snapshots containing no internal fields;
- administrator session expiry/revocation and preview indexing/cache behavior;
- audit-log coverage without sensitive payload logging.

## 11. Phase 0 boundaries

No auth package, provider, database, bucket, CDN, schema, environment variable, or production control is created or selected by this document.
