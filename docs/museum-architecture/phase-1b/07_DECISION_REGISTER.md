# Phase 1B decisions and Phase 1A compatibility

Task MUSEUM-P1B-SECURITY-CONTRACT-001; 2026-11-15.

The owner accepts refined Phase 1A as V1 specification baseline in the Phase 1B brief. Its original PROPOSED labels/report timestamps describe review history; this acceptance record establishes current status without rewriting reviewed artifacts. Accepted scope is domain architecture and R1 policies, subject to security/integration OPEN items, not package/provider implementation approval.

| ID    | Status   | Decision / action                                                                                                                                                                                       |
| ----- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B-A01 | APPROVED | Single enabled owner, server authorization, private drafts, immutable releases, exact-use media approval, EN/VI independence, private immutable provenance, no executable CMS content; owner invariants |
| B-A02 | APPROVED | Phase 1A/R1 specification baseline accepted and authorized fourteen-path local closure commit fadc2fe84fd30de19a985818c63184da5f6dda95; Phase 1B remains uncommitted                                    |
| B-P01 | PROPOSED | Server-revocable session; 30-minute idle/12-hour absolute; fresh factor <=5 minutes; hard session-family deadline preserved across rotation/step-up; no authorization cookie cache                      |
| B-P02 | PROPOSED | Passkeys or password+TOTP; offline recoverable owner bootstrap and rotation; no self-registration                                                                                                       |
| B-P03 | PROPOSED | Raster-only bounded ingest; SVG/video CMS upload deferred; private sanitized derivatives and exact use-scope digest                                                                                     |
| B-P04 | PROPOSED | T1 static/T2 approved bounded caching/T3 private live proxy/T4 admin-only; G1/G2 only for T3, buffering/download limits explicit                                                                        |
| B-P05 | PROPOSED | CMS HTML/RSC/metadata responses no-store, direct current-primary reads; no internal body cache; no ISR/public response stale fallback                                                                   |
| B-P06 | PROPOSED | Retained compact revocation tombstones/receipts while history exists; original documents minimized; controlled erasure and restore ledger                                                               |
| B-P07 | PROPOSED | Post-mutation reconciliation + bounded periodic verification, no broker; private durable image descriptors in existing structured metadata, no new domain table                                         |
| B-O01 | OPEN     | Auth/library/storage/hosting/ORM selection; verify capabilities and monthly cost; no dependencies finalized                                                                                             |
| B-O02 | OPEN     | Owner accepts session/retention/backups/recovery custody, limits and topology; region/residency/monthly budget                                                                                          |
| B-O03 | OPEN     | Phase 1C exact DTO/digest/descriptor/source-version schemas, route names, registry/fallback and client navigation behavior                                                                              |
| B-B01 | BLOCKED  | Production security assurance pending auth/DB/CDN/storage/restore tests; hypothetical cases are NOT RUN                                                                                                 |

## Compatibility review against accepted 1A

| 1A contract                            | Compatibility finding                                                                                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| content_release.private_claim_manifest | Read privately for eligibility, explicitly excluded from public DTO, RSC, metadata and audit payload text; tombstones never depend on mutable draft          |
| release_media tuple                    | Both mandatory composite FKs remain; live rights/expiry/scope recomputation independently checked; no FK claim about storage deletion                        |
| Optional relations / Exhibition        | Omit complete optional card including URL/caption; keep independent Collection/Experience; required/minimum failure withdraws only invalid Exhibition locale |
| Immutable releases / revoke            | Pointers/veto/audit change, release bytes unchanged; exceptional privacy erasure is offline authorized maintenance, never ordinary authoring                 |
| Singleton admin                        | Auth subject maps to existing immutable admin.id; auth provider tables allowed separately; write serialization lock preserved                                |
| Receipts                               | Retain tokens/results with history, authenticate lookup, reject changed digest; bounded rate/body limits, no exactly-once external guarantee                 |
| Presentation / creative parity         | Code-owned Signature/Standard and semantic fallback consume same eligible factual DTO; references and existing DOM/SVG interactions untouched                |

No material schema incompatibility found and no accepted Phase 1A document modified in Phase 1B. Media descriptor fields need 1C schema specification inside existing validated metadata; no normalization is imposed. Reconciliation uses retained DB state/audit and private object metadata, not new distributed infrastructure. Provider operational restrictions may require reopening a narrowly recorded decision before implementation, not covertly weakening revocation.

## Phase 1B-R1 findings and status

Owner review CONDITIONAL PASS accepts direction, not final resource/provider/policy guarantees. Accepted Phase 1A unchanged.

| Finding | Status   | Revised proposal / approval gate                                                                                                                                                |
| ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1-01   | PROPOSED | 10 MiB, 16 MP, 8k axis, 8-bit, isolated 512 MiB, one job/10s benchmark candidates; host/codec peak-memory/cancellation proof required                                           |
| R1-02   | PROPOSED | T1/T2/T3/T4 policies, independent of rights/scope; default client evidence T3, no automatic downgrade; T2 window owner approval                                                 |
| R1-03   | PROPOSED | Protected direct Image unoptimized/proven loader plus deny optimizer/alternate path; GET/HEAD/Range/conditional policy; T1/T2 optimization retained where compatible            |
| R1-04   | PROPOSED | Admin-managed allowlisted hosted-video ID/reference, localized access equivalent and click-to-load consent; no per-Work deploy; provider selection OPEN, direct ingest deferred |
| R1-05   | PROPOSED | Unified credential HTTPS issuer proof link + optional governed raster preview; invalid verification badge/link suppressed; PDF ingestion deferred                               |
| R1-06   | PROPOSED | Restricted V1-R raster profile without dedicated AV only on owner risk acceptance; scanner-required V1-S remains fail-closed                                                    |
| R1-07   | PROPOSED | Tier-1 backup factor/codes and separate Tier-2 control-plane proof; no code prerequisite for Tier-2; hard absolute session deadline survives rotation                           |
| R1-08   | PROPOSED | Independent private versioned ledger with export/replay freshness gate; export gaps block restore/public reopen; direct DB reads, no body cache                                 |
| R1-09   | PROPOSED | Protected response headers, separate HTML creative CSP, B29 restore and B30 injection/header tests                                                                              |
| R1-O01  | OPEN     | Owner accepts limits/profile/residual cache window/video-reference product path/proof policy/recovery and retention custody                                                     |
| R1-O02  | OPEN     | 1C exact delivery policy/DTO/routes/video/proof URL/safe rendering/cache schemas; 1D creative CSP/fallback integration                                                          |
| R1-B01  | BLOCKED  | Production guarantees until benchmarks/auth/provider/CDN/ledger/security test evidence; all B01–B30 NOT RUN                                                                     |

Schema implications are typed media/usage policy, hosted-video block/reference, credential proof fields and ledger format; 1C finalizes representation within existing fixed domains. No accepted 1A table/constraint changed and no provider installed. New provider registry integration requires reviewed code once; new video IDs for existing registry providers are content updates.
