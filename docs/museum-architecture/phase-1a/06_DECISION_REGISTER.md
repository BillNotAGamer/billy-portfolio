# Phase 1A decision register

Task MUSEUM-P1A-DATABASE-CONTRACT-001. All proposed schema decisions await independent review and owner acceptance.

| ID      | Status   | Decision / evidence / next action                                                                                                                                                                                                             |
| ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1A-A01 | APPROVED | Existing repository, accepted editorial frontend, EN/VI, shared Work identity, single owner-admin, immutable published content, private draft/media boundaries; owner task requirements.                                                      |
| P1A-A02 | APPROVED | OPEN choices may be analyzed/proposed during specification; no installation/configuration/implementation/final selection of unapproved schema/provider/dependency.                                                                            |
| P1A-A03 | APPROVED | Sequence 1A/1B/1C/1D then creative feasibility 2A and backend slice 2B, both sharing accepted 1C contract; owner task instruction.                                                                                                            |
| P1A-001 | PROPOSED | Mutable locale drafts + immutable sanitized releases + active pointers; compare in document 03.                                                                                                                                               |
| P1A-002 | PROPOSED | Fixed editorial identity/payload union with twelve tables; no user-defined CMS entities; validate kind-specific constraints in implementation review.                                                                                         |
| P1A-003 | PROPOSED | Unified Credential category certification/capability/language; verification epoch and live expiry veto; no category-specific tables.                                                                                                          |
| P1A-004 | PROPOSED | Material claim text stays in public snapshot; exact private approval/source-version manifest is immutable on release, with active-release revocation scan and retained audit veto. No sentence-level engine.                                  |
| P1A-005 | PROPOSED | Scoped media_usage approval + indexed release_media dependencies; no separate MediaApproval/WorkMedia/MediaVariant tables.                                                                                                                    |
| P1A-006 | PROPOSED | Permanent Work slug reservation; existing canonical slugs unchanged; future rename preserves aliases.                                                                                                                                         |
| P1A-007 | PROPOSED | Relationship-specific eligibility: Collection/Experience optional Work links omitted; Exhibition required/minimum failure alone causes targeted withdrawal; no blanket cascade.                                                               |
| P1A-008 | PROPOSED | Bounded receipt table for retry-safe operations; no message bus, event sourcing or generic revision graph.                                                                                                                                    |
| P1A-O01 | OPEN     | DB/ORM/auth/storage/provider choice: PostgreSQL, Drizzle, Better Auth are candidates only; hosting/runtime, connection limits, transaction/locking capability, backup/restore, region/residency and operating cost must be established FIRST. |
| P1A-O02 | OPEN     | Phase 1B delivery/CDN revocation, rights retention/erasure, session authorization, clocks, retry reconciliation and cache staleness contract.                                                                                                 |
| P1A-O03 | OPEN     | Phase 1C DTO schemas, digest canonicalization, validators, exact presentation allowlists, bounded content limits and compatibility fixture acceptance.                                                                                        |
| P1A-O04 | OPEN     | Phase 1D/2A visual feasibility, scene budgets, device coverage and dependencies; five approved references remain targets.                                                                                                                     |
| P1A-B01 | BLOCKED  | Production implementation approval until architecture contracts accepted; database/CDN atomicity cannot be asserted from a document.                                                                                                          |
| P1A-B02 | BLOCKED  | Owner portrait repository/publication permission absent; no asset ingestion authorized.                                                                                                                                                       |

Owner reports independent Antigravity audit verified Phase 0R1 commit/instructions/reference integrity. This task records that as owner-supplied evidence; audit output/session transcript was not supplied or independently rerun here. Historical Phase 0 checklist remains a dated checklist, not a current assertion that the owner report is false.

Overengineering review: a shared fixed publication kernel removes duplicated per-domain workflows; relational relationships/usage dependencies remain because they enforce concrete safety and reverse lookup requirements. The cost is transaction/validator enforcement of kind-specific rules; review this tradeoff rather than pretending JSON CHECKs enforce it. No tenants, role hierarchy, content builder, scheduler, taxonomy service, revision graph, derivative service, queue or speculative search indexes.

## R1 refinement outcomes

Owner accepts the shared identity/publication, fixed-kind, mutable-draft/immutable-release direction (APPROVED direction, not approval of every physical field). R1-01 through R1-04 detailed policies remain PROPOSED for acceptance:

| ID     | Status   | Outcome and remaining validation                                                                                                                                                                                        |
| ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1-01  | PROPOSED | Live optional filtering + reviewed Exhibition minimum/required/compact composition; only explicit composition failure withdraws Exhibition. Compare alternative automatic sanitized release replacement in contract 03. |
| R1-02  | PROPOSED | Immutable private_claim_manifest on content_release + retained source revocation events and bounded active scan; no extra table at V1 scale.                                                                            |
| R1-03  | PROPOSED | Mandatory composite media_usage UNIQUE and release_media FK with item/locale/use/scope; live permissions separately gated.                                                                                              |
| R1-04  | PROPOSED | Work supports capabilities; placement selects supported variants and bounded layout overrides; code registry owns implementation/fallbacks.                                                                             |
| R1-O01 | OPEN     | 1B cache/delivery veto, revocation retention/erasure and time semantics; cannot be solved by FK.                                                                                                                        |
| R1-O02 | OPEN     | 1C final source version/digest/DTO validators, registry version compatibility and localized omission/empty-state contracts; curator approves each Exhibition minimum.                                                   |

No new actual project claims, source evidence or KIG public identity are introduced. Twelve tables remain. Existing provider OPEN decisions and implementation BLOCKED status remain unchanged.
