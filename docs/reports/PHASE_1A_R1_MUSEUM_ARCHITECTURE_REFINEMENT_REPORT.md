# Phase 1A-R1 Museum architecture refinement

Task: MUSEUM-P1A-R1-ARCHITECTURE-REFINEMENT-001. Date: 2026-11-15, Asia/Bangkok.

## Executive verdict

PASS for completion of the four requested specification refinements; ready for independent architecture acceptance review. The owner-accepted shared-content architecture remains intact. Detailed schema and policy refinements remain PROPOSED until accepted. No runtime/database/concurrency correctness is claimed from documentation checks.

## Exact repository state

Repository: `F:\Coding\Web development\Personal Portfolio\billy-portfolio`.

Worktree: `.git-worktree/phase1-museum-architecture`; branch `phase-1/museum-architecture-contracts`; starting and final HEAD `64912f461b01a103ba6a794fd60126c49d990f41`. Existing uncommitted Phase 1A work was retained. Initial status: four modified tracked governance/report Markdown files and eight untracked Phase 1A Markdown files; zero staged paths. This task adds only this report and its handoff and refines the six existing contracts.

Protected main remains main at `54a0bd6772510e6bfb5306915a79959d5b328185`, with modified next-env.d.ts and untracked docs/phase-1-3/evidence-final.zip and docs/phase-1-4/evidence.zip. Foundation remains phase-0/museum-foundation at `64912f461b01a103ba6a794fd60126c49d990f41`, clean. No branch/worktree was created, no existing document was discarded, and no staging/commit/merge/push/deploy was performed.

## Findings and resolutions

| Finding                                      | Resolution                                                                                                                                                                                                                                                               | Enforcement boundary                                                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| R1-01 broad container withdrawal             | Compare live filtering against automatic sanitized replacement/withdrawal. Recommend optional Collection/Experience links, explicit required/optional Exhibition placements, minimum >=1 and compact-layout validity.                                                    | Role/dependency enum CHECK; same-locale eligibility, minimum and narrative/layout validity through transaction/read validation. |
| R1-02 lost claim source lineage              | Immutable private_claim_manifest attached to exact release, containing claim identity, source/version/digest, exact approval scope and attribution. Retained revocation audit identifies source versions; scan bounded active manifests independently of current drafts. | Atomic immutable release write, private validators and revocation transaction/read veto; no public source metadata.             |
| R1-03 media structural integrity             | Mandatory media_usage UNIQUE(id,item_id,locale,use_key,scope_digest) and release_media composite FKs to both release and exact usage tuple.                                                                                                                              | DB enforces structural match; scope recomputation, rights, epoch and expiry remain TX/read checks; CDN belongs to 1B.           |
| R1-04 conflicting presentation configuration | Work release owns capability identity/mode/defaults; placement selects supported variant and bounded layout overrides. Code registry owns implementation and fallback.                                                                                                   | Publish and live compatibility validation; no CMS renderer paths, scripts or camera choreography.                               |

## Schema and proportionality

Twelve tables remain; no source/claim registry or dependency engine added. content_release gains private_claim_manifest; release_relation gains dependency enum; media_usage gains composite UNIQUE; release_media gains scope_digest and mandatory composite FK; audit_event gains action/time index for source revocation lookup. ERD cardinalities remain unchanged and annotations specify the new keys/fields.

Private JSON versus source-dependency tables was explicitly compared. At V1 scale a bounded active-release scan is sufficient if immutable manifests and monotonic revocation records are retained. A relational source/dependency structure can be reconsidered when demonstrated query volume warrants it. Ordinary sentences remain part of whole-content review.

## Dependency and recovery behavior

The owner's KIG Holding example is a scenario label, not newly imported identity or a factual assertion. Its withdrawal removes optional Work fragments only; independent Experience/Collection prose remains. Business Systems 4 -> 3 members stays public. Empty Collection uses reviewed empty-state copy. Featured Exhibition 3 -> 2 remains public only if missing placement was optional, minimum <=2 and layout/narrative remain valid. Required loss, under-minimum or empty Exhibition withdraws that locale. Direct revocation of a container's own evidence still withdraws that container.

Same-locale rules apply to every edge; global Work withdrawal updates both locales atomically under the singleton writer lock. Work republish may restore optional fragments in active containers; withdrawn Exhibition requires curator-approved new release. Historical snapshot bytes never change. Public card/link fragments are wholly omitted when unavailable, and caches must honor current eligibility/generations.

## Provenance and media integrity

After publish then draft replacement, revoking the original source still finds exact active releases using private_claim_manifest. Publish/restore rejects revoked source versions; missing manifest or unavailable revocation state fails closed. Public DTO retains only approved claim wording/qualifiers and necessary public metric description, never approval/source notes. Revocation events contain private opaque source identities, not original documents or confidential payloads.

Both media FK tuples are non-null and have matching referenced UNIQUE keys. Work, locale, use-key or stored-scope mismatch fails structurally. A stale digest copied alongside altered caption/crop fails transaction scope recomputation. Approved usage scope is immutable; editing a working draft creates a new pending usage without revoking the old public release merely because authoring changed. Revocation and expiry remain independent live vetoes.

## Presentation authority

Standard placement cannot promote a Standard Work to Signature. Placement cannot change facts, permissions, locale or capability identity. Conflict/unknown key blocks publication. Removal after publish uses retained decoder or reviewed semantic fallback; incompatible immersive placement is evaluated under required/optional/minimum rules. Semantic/no-WebGL output uses the same eligible factual release and cannot bypass claim/media veto. Final typed DTOs remain 1C work.

## Compatibility and remaining dependencies

Three canonical slugs, EN/VI semantics, current case-study fields, interaction payloads, qualifiers, conceptual illustration classification and pending real-media restrictions remain unchanged. No project claims/evidence were invented. Contracts 01-06 now include the corresponding model, ERD, transaction, scenario, parity and decision updates. The original Phase 1A report/handoff are historical; this report and R1 handoff supersede their broad-withdrawal descriptions.

Phase 1B still owns delivery/CDN revocation, cache stale behavior, expiry, retained source-revocation/erasure policy and recovery. Phase 1C owns exact DTO/schema/digest/source-version conventions, allowlists and localized omission/empty states. Per-Exhibition minimum and compact-layout policy require curator approval. Providers remain OPEN; no implementation is authorized.

## Validation and final Git scope

Documentation validation: scoped existing Prettier, tracked/untracked whitespace inspection, relative Markdown links, twelve catalog names against ERD entities, eighteen retained scenario rows plus targeted negative examples, mandatory key/policy review, decision-status review and exact scope inspection. Actual final command results, Git statuses and archive inventory are recorded in review-package VERIFICATION.txt and INVENTORY.txt. No SQL, runtime, browser, concurrency or Mermaid-renderer tests were run.

Final scope is fourteen Markdown files relative to HEAD: four pre-existing modified tracked files and ten untracked files (six contracts, original report/handoff, R1 report/handoff). Only six contracts and two new R1 documents were changed by R1. No staged files; HEAD unchanged. Protected worktrees remain unchanged.

## Updated review package

Archive: `F:\Coding\Web development\Personal Portfolio\_billy_museum_refs_v1\BILLY_MUSEUM_PHASE_1A_R1_REVIEW_PACKAGE.zip`.

It includes all six revised contracts, R1 and historical Phase 1A reports/handoffs, root instructions, relevant foundation context, visual manifest/README and generated inventory/verification. It excludes all visual binaries, owner portrait, secret/environment files, confidential client artifacts, dependencies and application output. Exact final SHA-256 is recorded in the adjacent `.zip.sha256` file and final response; self-checksum cannot be embedded in the ZIP. Existing review archives remain untouched.
