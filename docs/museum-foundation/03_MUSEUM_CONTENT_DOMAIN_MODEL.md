# Museum content domain model

Status: **PROPOSED**

Phase: Museum Phase 0R1
Last reviewed: 2026-11-15

This document defines domain language and invariants, not a database migration. PostgreSQL and Drizzle are candidates, not approved dependencies.

## 1. Domain principles

- Content facts, localized copy, media governance, publication state, and visual rendering configuration are separate concerns.
- Stable identifiers do not change when display titles, locales, slugs, or visual treatments change.
- Public pages read immutable published revisions, never mutable drafts.
- A missing translation, media approval, or deep dive must be explicit; silent fallback cannot leak draft or private material.
- Signature/Standard is a presentation mode, not a security or publication state.

## 2. Aggregate map

```text
IdentityProfile
├── ProfessionalExperience*
├── TechnicalCredential*
└── LanguageCredential*

Work
├── WorkLocale* (EN/VI editorial content)
├── WorkSection* (summary, case study, technical deep dive)
├── WorkClaim*
├── WorkMedia* -> MediaAsset
└── ExhibitPresentation

Collection -> ordered CollectionItem* -> Work
Exhibition -> ExhibitionLocale* + ordered ExhibitionItem* -> Work/Collection

Revision -> PublicationRelease -> PublicProjection
MediaAsset -> MediaVariant* + MediaApproval* + MediaUsage*
```

## 3. Core records

| Record                   | Responsibility                                                              | Key invariants                                                                   |
| ------------------------ | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `IdentityProfile`        | Public identity, profile narrative, portrait relationship.                  | One active profile projection; private identity fields excluded by default.      |
| `ProfessionalExperience` | Role, organization/alias, period, contribution, evidence state.             | No unsupported client or employment claim may be published.                      |
| `TechnicalCredential`    | Technical capability/certification with issuer/source where applicable.     | Capability and formal credential are distinct types.                             |
| `LanguageCredential`     | Language and proficiency evidence.                                          | Proficiency wording requires owner validation.                                   |
| `Work`                   | Stable identity, internal key, public slug policy, exhibit mode, lifecycle. | Supports summary and case study; deep dive optional.                             |
| `WorkLocale`             | Locale-specific title, summary, metadata, editorial status.                 | Unique per work/revision/locale; EN and VI reviewed independently.               |
| `WorkSection`            | Ordered typed blocks for one information level.                             | Level is `summary`, `case-study`, or `technical-deep-dive`.                      |
| `WorkClaim`              | A factual or qualitative assertion and its provenance.                      | Claims carry evidence/approval state and never inherit media approval.           |
| `Collection`             | Reusable ordered grouping of works.                                         | Membership does not publish a draft work.                                        |
| `Exhibition`             | Curated narrative with ordered placements and dates/visibility.             | An exhibition projection includes only independently publishable items.          |
| `MediaAsset`             | Original object identity, classification, provenance, rights, privacy.      | Original visibility and public variants are explicit.                            |
| `MediaVariant`           | Derived dimensions/format/crop/caption-track.                               | Must trace to one original and transformation record.                            |
| `MediaUsage`             | Placement, locale, alt/caption, focal point, presentation role.             | Approval is placement-aware; general asset approval is not universal permission. |
| `ExhibitPresentation`    | `signature` key or constrained `standard` preset data.                      | Contains no factual content, credentials, or raw renderer code.                  |
| `Revision`               | Immutable authored snapshot with actor and timestamp.                       | Published content points to a revision, not a mutable row.                       |
| `PublicationRelease`     | Authorized publish/unpublish event and projection version.                  | Actor, action, target, and resulting public version are auditable.               |

## 4. Work information levels

| Level               | Required | Purpose                                                                          |
| ------------------- | -------- | -------------------------------------------------------------------------------- |
| Exhibit Summary     | Yes      | Museum label: identity, proposition, role, selected facts, safe hero media.      |
| Case Study          | Yes      | Context, contribution, decisions, system, outcomes, evidence boundaries.         |
| Technical Deep Dive | No       | Sanitized architecture, tradeoffs, diagrams, and deeper implementation evidence. |

`PROPOSED` — Sections use a controlled typed-block union such as prose, quote, fact list, decision, code excerpt, diagram, media, comparison, metric, and callout. Arbitrary executable markup and raw HTML are excluded from authoring by default.

## 5. Presentation modes

```text
ExhibitPresentation =
  | { mode: "signature"; rendererKey: ApprovedSignatureKey; configVersion: number }
  | { mode: "standard"; preset: ApprovedPreset; parameters: ConstrainedPresetData }
```

- `signature` selects code already reviewed in the repository; the CMS does not upload components or shader code.
- `standard` permits only documented preset values and bounded media placements.
- The renderer receives a public read model after publication filtering.

## 6. Content lifecycle

`PROPOSED` states:

```text
draft -> published -> unpublished
  ^          |             |
  |          |             +-> draft (new revision)
  +----------+-- new draft revision
```

Rules:

- Authors edit a draft revision; a published revision is immutable.
- Preview is authenticated, server-authorized owner-administrator access over a draft revision, not a publication state.
- Publish requires server authorization plus locale, claim, and media gates.
- Unpublish removes the public projection without deleting authoring history.
- Rejected or expired media blocks only the usages that depend on it and is never substituted silently.
- V1 has one owner-administrator; multi-user review assignment and advanced RBAC are not part of the domain model.

## 7. Locale model

- `APPROVED` locales: English (`en`) and Vietnamese (`vi`).
- `PROPOSED` — Each localized revision records translation status: `missing`, `draft`, or `approved`.
- Public locale projections require an approved locale version; no draft cross-locale fallback.
- Stable work identity is shared across locales while localized slugs may be introduced only with an accepted redirect/SEO strategy.
- Structured technical tokens, dates, media IDs, and relationships remain locale-neutral; prose, alt text, captions, and metadata are localized.

## 8. Claim and evidence model

Claims should record:

- statement and locale;
- classification (`fact`, `qualitative-outcome`, `metric`, `editorial-framing`);
- source/provenance reference;
- verifier and verification time;
- publication approval and scope;
- review/expiry date where relevant; and
- confidentiality notes not exposed in public DTOs.

Metrics require a method, source, period, and approved wording. Editorial framing cannot be used as evidence of an achievement.

## 9. Compatibility mapping

| Existing source               | Future domain role                                                                |
| ----------------------------- | --------------------------------------------------------------------------------- |
| `content/portfolio.ts`        | Initial profile, localized global copy, and Work summary migration source.        |
| `content/case-studies.ts`     | Initial localized Case Study migration source.                                    |
| `content/project-evidence.ts` | Seed for media classification, approval, provenance, and public-projection tests. |
| Existing route slugs          | Protected compatibility identifiers until an approved URL migration exists.       |

Migration must prove field-by-field parity before public reads switch to persistence.

## 10. Open schema decisions

- database and ORM selection;
- ID format and localized-slug policy;
- revision storage strategy and publish transaction boundary;
- authentication/session provider for the approved single-admin model;
- exhibition scheduling/time-zone semantics;
- media variant generation service;
- soft-delete/retention requirements;
- authenticated preview session expiry and revocation behavior.
