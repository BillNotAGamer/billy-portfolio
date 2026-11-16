# Phase 1B Museum security architecture report

Task MUSEUM-P1B-SECURITY-CONTRACT-001; 2026-11-15 Asia/Bangkok.

## Verdict and closure

CONDITIONAL PASS: complete for independent security architecture review; implementation/production assurance is not established. Proposed policies require owner acceptance and provider verification. Phase 1A closure succeeded separately, before any Phase 1B file existed.

Repository root: `F:\Coding\Web development\Personal Portfolio\billy-portfolio`. Architecture worktree `.git-worktree/phase1-museum-architecture`, branch phase-1/museum-architecture-contracts. Starting HEAD 64912f461b01a103ba6a794fd60126c49d990f41; verified fourteen reviewed Markdown paths matched R1 review ZIP byte-for-byte. Scoped Prettier and whitespace passed; explicit staging set and cached name-status/check inspected. Commit: `fadc2fe84fd30de19a985818c63184da5f6dda95`, message `docs(museum): accept phase 1a domain and publication contracts`. Postcommit worktree was clean. No Phase 1B content entered that commit.

Committed inventory: six phase-1a contracts, original Phase 1A and R1 reports/handoffs, foundation standards/decision-log/roadmap corrections, historical Phase 0R1 byte-count correction. The owner explicitly accepted this reviewed baseline in the Phase 1B brief; historical proposal labels remain preserved and current acceptance is recorded in Phase 1B decision register.

Main remains main at 54a0bd6772510e6bfb5306915a79959d5b328185 with protected modified next-env.d.ts and untracked docs/phase-1-3/evidence-final.zip and docs/phase-1-4/evidence.zip. Foundation remains phase-0/museum-foundation at 64912f461b01a103ba6a794fd60126c49d990f41, clean. No main/foundation file, reference, application source, dependency, runtime configuration, route, remote or infrastructure changed.

## Documents and design

Seven documents under docs/museum-architecture/phase-1b/: 01 threat model; 02 owner auth/preview/Next.js exposure; 03 media lifecycle/delivery; 04 publishing/cache/provenance/recovery; 05 acceptance matrix; 06 provider/operations; 07 decisions and accepted-baseline compatibility. New report and handoff complete nine Phase 1B files.

Threats map Billy-specific trust boundaries to prevention, detection/recovery and B01–B28 acceptance cases. Owner subject provisioning, MFA/passkey alternatives, expiring revocable sessions, origin/CSRF validation and offline recovery are explicit. Draft preview stays authenticated and private; minimal DAL DTO protects HTML/RSC/client props/metadata/index/prefetch paths. Current next.config.ts only disables powered-by and enables strict React; no deployed auth/header claims are made.

Media proposal: private raster ingest with strict resource/type/decode/redaction controls; SVG and CMS video uploads deferred. Compare public versioned CDN variants, gated private proxy and short-lived signed URLs. Recommend gated proxy/no-store; postcommit eligibility decisions deny old URLs, precommit responses have proposed 10-second server deadline, downloaded copies cannot be recalled. Next optimizer/CDN bypass requires actual evidence. No storage provider selected.

Cache proposal: current primary eligibility for every CMS response, no shared HTML/RSC/media cache, optional private immutable body cache only after live gating. DB atomicity excludes external invalidation. One periodic reconciler and operator probes suffice; failed invalidation never authorizes stale fallback. Retain compact source tombstones and receipts, minimize confidential originals, restore backups privately with latest revocation/erasure state before public reopen. Policy durations and owner recovery custody remain for acceptance.

## Compatibility, complexity and decisions

No material Phase 1A incompatibility found. Composite FKs, exact-scope approval, immutable provenance, optional Work filtering/required Exhibition composition, singleton write lock and restore-to-new-release semantics preserved. No new domain table, CMS framework, event bus or workflow engine. Auth provider may require its own session/factor tables, distinct from twelve domain tables. Creative references, Signature/Standard authority, semantic/no-WebGL fallback and existing EN/VI case studies are unchanged.

Better Auth and Auth.js with database sessions and MFA OAuth issuer compared against primary docs. No dependency/provider selected. Proposed minimal topology: one maintained Next Node app, transactional DB, private object storage, restricted raster processor and one reconciler. Runtime/pooling, region, delivery caps, costs, secrets, backup/restore and proxy/CDN behavior require verification. Owner must accept policy budgets/retention/factor custody; 1C must finalize DTO/schema/route/digest contracts; 1D owns creative implementation details.

## Verification and final state

Documentation-only checks: scoped existing formatter; whitespace including untracked docs; relative links/internal cross-reference review; B01–B28 completeness; decision-status and Phase 1A compatibility review; exact repository scope. Actual final outputs/path inventory and closure commit evidence are preserved in review package VERIFICATION.txt/INVENTORY.txt. No auth, SQL, runtime, browser, concurrency, CDN or storage tests were run. No security controls are reported deployed.

Final HEAD is Phase 1A closure SHA above. Phase 1B remains nine untracked Markdown documents, zero staged changes. Only the authorized Phase 1A commit was made; no push/merge/deploy. Review package: `F:\Coding\Web development\Personal Portfolio\_billy_museum_refs_v1\BILLY_MUSEUM_PHASE_1B_SECURITY_REVIEW_PACKAGE.zip`; checksum recorded in adjacent .zip.sha256 and final response. Includes actual Phase 1B/accepted 1A/governance/report/handoff plus verification inventory; excludes all visual binaries/private media/environment/dependency/build artifacts. Earlier archives untouched.
