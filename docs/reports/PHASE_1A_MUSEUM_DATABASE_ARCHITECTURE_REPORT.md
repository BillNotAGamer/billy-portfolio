# Phase 1A Museum database architecture report

Task: MUSEUM-P1A-DATABASE-CONTRACT-001. Date: 2026-11-15, Asia/Bangkok.

## Executive verdict

CONDITIONAL PASS for independent architecture review and continuation to Phase 1B/1C specification. No implementation approval is implied. Twelve physical tables are proposed, with a complete field/key/check/index/lifecycle catalog, portable Mermaid relationship diagram, publication alternative comparison, eighteen scenario walkthroughs, baseline field mapping and decision register. The design needs review of the fixed shared-content-table tradeoff and dependent-container withdrawal semantics.

## Repository state and safety

Main root: `F:\Coding\Web development\Personal Portfolio\billy-portfolio`, branch main, HEAD `54a0bd6772510e6bfb5306915a79959d5b328185`. Protected status: modified next-env.d.ts; untracked docs/phase-1-3/evidence-final.zip and docs/phase-1-4/evidence.zip.

Foundation worktree: `.git-worktree/phase0-museum-foundation`, branch phase-0/museum-foundation, verified HEAD `64912f461b01a103ba6a794fd60126c49d990f41`, clean. Neither protected worktree was edited.

New worktree: `F:\Coding\Web development\Personal Portfolio\billy-portfolio\.git-worktree\phase1-museum-architecture`. New branch: `phase-1/museum-architecture-contracts`, created from verified foundation HEAD above; initial status clean. Final HEAD remains the same; changes are unstaged and uncommitted by explicit instruction. No dependencies, migrations, runtime code, routes, media binaries, infrastructure or remotes were changed.

## Documents and schema summary

New files under `docs/museum-architecture/phase-1a/`:

1. 01_DATABASE_DOMAIN_CONTRACT.md: twelve-table catalog, fixed domain payloads, block schemas, invariants, indexing and enforcement matrix.
2. 02_LOGICAL_ERD.md: cardinalities, identity specializations and composite-key notes.
3. 03_PUBLICATION_PERSISTENCE_DECISION.md: alternatives, recommendation, publication transaction, retries, visibility and revocation.
4. 04_DOMAIN_SCENARIO_VALIDATION.md: all eighteen scenarios including rejection/rollback/audit paths.
5. 05_EXISTING_CONTENT_PARITY_MAPPING.md: source fields, slugs, evidence gates, import and regression strategy.
6. 06_DECISION_REGISTER.md: approved requirements versus proposed persistence and unresolved dependencies.

Also new: this report and `docs/handoffs/MUSEUM-P1A-DATABASE-CONTRACT-001.md`.

Narrow modifications: foundation standards OPEN escalation clause; decision-log clarification and Phase 1A link; roadmap 2A/2B/3 sequence; historical Phase 0R1 Maker byte count corrected to 2,526,591 after checking manifest and actual file length. Actual PNG/hash/manifest unchanged.

Twelve tables: administrator, content_item, work_slug, content_draft, content_release, publication, release_relation, media_asset, media_usage, release_media, audit_event, operation_receipt. Work/profile/experience/collection/exhibition/credential are a fixed kind union with schema validation. Credentials share one category model. Material claims are bounded approved snapshot objects; ordinary prose is not normalized into claims. Relations and media dependencies stay relational for integrity and reverse lookup. No derivative table or general renderer registry.

## Alternative comparison and complexity

Mutable working draft plus immutable sanitized releases is recommended over a revision record on every edit. Both can support pointers and locale isolation; the former has simpler authoring, retention and recovery for one administrator. Releases are append-only; pointer replacement, dependent rows, audit and retry receipt commit together. Immutable content and mutable visibility are distinct.

The shared fixed content table reduces duplicated lifecycle structures but trades some DB kind-specific constraints for explicit server validation/transactions. Independent reviewers should challenge that tradeoff against actual queries. No multi-tenant/RBAC service, event bus, edit graph, arbitrary CMS schema, page builder, normalized sentence table or speculative indexes are introduced. Receipt/dependency tables each solve a concrete retry/revocation problem.

## Security assumptions and parity findings

Single enabled admin is authorized near every private read/mutation. Public readers use active locale pointers and sanitized snapshots, never draft joins. Approval is bound to exact content and use scope. Private originals/approval notes stay out of DTOs. Public history-by-release-ID is not provided. Same-locale target eligibility and live media/credential vetoes are transactional or read-time rules, not fictional cross-table CHECK constraints.

The three canonical slugs and six localized case-study routes map to three stable Work identities. Every Project/CaseStudyRecord field, including interaction payloads, qualifiers and inherited VI fields, is accounted for. Three conceptual illustrations remain distinguished from three missing approval-pending real-media candidates. Existing aliases and unavailable metric/security/deployment claims remain qualified. No content was imported or rewritten.

## Unresolved decisions and dependencies

Phase 1B must finalize authentication/session policy, media delivery/derivatives, quarantine/redaction, external revocation, cache staleness, expiry and failure recovery, retention/erasure and receipt retention. A DB transaction cannot recall already downloaded bytes. Phase 1C must finalize exact DTO/validators, digest canonicalization, allowlists, fallback and fixture parity. Phase 1D defines visual integration and budgets. Production hosting/runtime, pooling/transaction capacity, backups, region and operating constraints precede final provider selection. PostgreSQL/Drizzle/Better Auth/object storage are candidates only.

Owner reports independent Antigravity verified prior commit/loading/reference integrity. This is attributed evidence, not a rerun or an independently inspected transcript. Current Codex read the applicable worktree AGENTS/GEMINI and governance explicitly; automatic prompt assembly was not independently inspected.

## Verification and final state

Read-only checks verified main/foundation HEAD/status/worktree relationships and absence of the proposed branch/path before creation. Existing content, project route, unit tests and Phase 1.4 browser tests were inspected. PostgreSQL official constraint/isolation documentation supports the distinction between row constraints and transactional rules; see sources in contract 01.

Document checks use scoped installed Prettier, `git diff --check`, relative-link validation and scenario/table-count checks. Final actual results and exact changed/untracked inventory are recorded in the portable package's VERIFICATION.txt and INVENTORY.txt generated after document formatting. Application/type/unit/E2E/build/SQL tests are NOT RUN: this task introduces no runtime implementation or executable schema. Mermaid is portable source reviewed structurally; no diagram renderer was installed or executed.

Final expected Git scope: four modified tracked Markdown files listed above and eight new Markdown files (six contracts, report, handoff); no staged paths and no new commit. The final read-only status verification accompanies the package. Historical Prettier debt, default Turbopack gap and focus flake are not resolved by this task.

## Independent review package

Archive: `F:\Coding\Web development\Personal Portfolio\_billy_museum_refs_v1\BILLY_MUSEUM_PHASE_1A_DATABASE_REVIEW_PACKAGE.zip`.

Contents: actual six Phase 1A contracts, report, handoff, root AGENTS/GEMINI, nine foundation documents, handoff template, visual manifest/README, corrected historical Phase 0R1 report, plus INVENTORY.txt and VERIFICATION.txt. Visual binaries, portrait, environments, dependencies, build output, private client media and application source are excluded. The archive checksum is stored beside the ZIP in a SHA256 sidecar and reported in the final response; a ZIP cannot contain its own final checksum. Documents remain review proposals.
