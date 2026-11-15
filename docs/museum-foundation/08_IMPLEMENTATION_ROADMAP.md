# Museum implementation roadmap

Status: Phase 1 **PROPOSED**; later phases directional only

Phase: Museum Phase 0R1
Last reviewed: 2026-11-15

## 1. Sequencing principle

Architecture, security, data, and creative contracts precede implementation. The accepted Phase 1.4 frontend remains runnable while persistence and museum experiences are introduced behind explicit compatibility boundaries.

## 2. Phase 1 — Contract specification

### 1A. Database ERD and schema contract

Deliver:

- entity/relationship diagram for profile, experience, credentials, Works, locales, sections/blocks, collections, exhibitions, media, revisions, releases, approvals, and audit events;
- stable identifiers, uniqueness, ordering, lifecycle, locale, revision, retention, and deletion rules;
- transaction boundaries for publish/unpublish and media approval;
- file-backed baseline-to-schema mapping and parity fixtures;
- documented comparison for PostgreSQL/Drizzle candidates without installing them.

Gate: coherent modular-monolith boundaries, no implementation migration, no unexplained polymorphic/JSON escape hatches, and explicit negative/publication cases.

### 1B. Publishing and media security contract

Deliver:

- threat model for the approved single owner-administrator and authenticated admin-only preview boundary;
- server authentication/authorization requirements;
- publication state machine and immutable-release semantics;
- public DTO, preview, cache, and invalidation contract;
- media upload/quarantine/validation/review/redaction/approval/delivery/revocation contract;
- provider-neutral security acceptance tests.

Gate: demonstrable prevention of draft and private-media leakage; provider choices remain separate until requirements are accepted.

### 1C. Frontend/backend data contract

Deliver:

- typed read models for global profile, Work summary/case/deep dive, collection, exhibition, navigation, SEO, and media usage;
- EN/VI completeness and fallback rules;
- error/not-found/unpublished behavior;
- Signature/Standard presentation discriminator;
- current routes/content/evidence mapped to contract fixtures;
- server/client component boundary and payload-minimization rules.

Gate: the current public frontend can be rendered from fixtures with no route, semantic, localization, or media-gate regression.

### 1D. Creative prototype integration contract

Input verified: five approved source references with recorded paths and SHA-256 hashes. The owner portrait remains archive-only and is not required for a non-published prototype.

Deliver:

- one bounded vertical-slice target and comparison rubric;
- renderer interface consuming the same public read model as the semantic fallback;
- motion/camera/input/reduced-motion/no-WebGL behavior;
- representative device/browser and performance budgets;
- asset provenance and placeholder labeling;
- evidence capture protocol.

Gate: visual comparison against approved references, semantic/focus continuity, and measured representative performance. Package selection follows evidence, not preference.

## 3. Phase 1 acceptance package

Phase 1 ends with accepted contracts and decision-log updates, not with a CMS rollout. No schema migration, auth integration, object-store provisioning, or public route switch occurs unless separately authorized as a later phase.

## 4. Later-phase outline

| Phase      | Directional scope                                | Entry condition                                                                                                                  |
| ---------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| 2A         | Creative feasibility prototype                   | Approved 1C data contract and 1D creative contract.                                                                              |
| 2B         | Backend publishing vertical slice                | Approved 1A/1B contracts and the SAME 1C contract used by 2A; hosting/runtime constraints established before provider selection. |
| 3          | Integration                                      | 2A and 2B pass shared data, parity and security gates.                                                                           |
| Subsequent | Remaining functionality and production hardening | Creative, security, accessibility, performance and operating gates accepted.                                                     |

Later phases are not authorized by this roadmap.

## 5. Cross-phase gates

### Architecture

- Explicit contracts and coherent boundaries.
- Existing compatibility understood and tested.
- No unnecessary service or abstraction.

### Creative

- Approved reference comparison covers geometry, lighting, camera, typography, and choreography.
- Placeholder output is never accepted as final fidelity.

### Engineering

- Scoped diff; typecheck and relevant tests pass.
- Baseline routes, localization, case studies, and public media gate do not regress.

### Security

- Server-only admin authorization and publication transitions.
- Draft/private/unapproved content and media cannot leak publicly.

### Accessibility and performance

- Essential content without WebGL/JavaScript enhancement.
- Reduced motion, keyboard navigation, focus order, and EN/VI reflow.
- Browser/performance evidence on accepted representative configurations.

## 6. Known prerequisites

- Phase 1 comparison rubric linking prototype evidence to the five verified references;
- per-project naming, claim, media, rights, and redaction decisions;
- production operating constraints before vendor/provider selection;
- accepted representative performance configurations and budgets.
