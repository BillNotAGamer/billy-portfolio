# Architecture decision log

Status: **ACTIVE**

Phase: Museum Phase 0R1
Last reviewed: 2026-11-15

## Status rules

- `APPROVED`: explicitly accepted owner requirement or accepted architecture decision.
- `PROPOSED`: recommended design awaiting validation/acceptance.
- `OPEN`: unresolved choice with no selected option.
- `BLOCKED`: cannot decide without missing evidence/prerequisite.
- `SUPERSEDED`: replaced by a later accepted decision (record successor ID).

Agents may add proposals and evidence. Only an authorized owner/architecture acceptance may promote a technical proposal to `APPROVED`.

OPEN choices permit analysis and proposals during specification, not installation, configuration, implementation or final selection. Establish production hosting/runtime constraints before selecting providers. Phase 1A proposals are recorded in `docs/museum-architecture/phase-1a/06_DECISION_REGISTER.md`.

## Decision register

| ID             | Status     | Decision                                                                                     | Rationale/evidence                                                                         | Consequence / next validation                                                                   |
| -------------- | ---------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| MUSEUM-ADR-001 | `APPROVED` | Preserve and evolve the existing editorial frontend.                                         | Owner Phase 0 brief; accepted Phase 1.4 baseline at current history.                       | New work requires compatibility and regression evidence.                                        |
| MUSEUM-ADR-002 | `APPROVED` | Product combines immersive museum, professional archive, and secure CMS.                     | Owner Phase 0 brief.                                                                       | All later contracts must satisfy all three, not only visual presentation.                       |
| MUSEUM-ADR-003 | `APPROVED` | Use a modular monolith and the existing Next.js app unless audit finds a compelling blocker. | Owner direction; audit found no framework blocker.                                         | Avoid speculative services and network boundaries.                                              |
| MUSEUM-ADR-004 | `APPROVED` | English and Vietnamese are first-class content variants.                                     | Owner direction and verified baseline.                                                     | Schema, preview, publishing, SEO, tests, and creative QA cover both.                            |
| MUSEUM-ADR-005 | `APPROVED` | Signature and Standard Exhibit modes; no full 3D editor.                                     | Owner direction.                                                                           | Presentation configuration remains constrained and separate from content.                       |
| MUSEUM-ADR-006 | `APPROVED` | Root `AGENTS.md` is the shared governance source.                                            | Owner direction; official Codex and Antigravity discovery support documented.              | Minimal `GEMINI.md` import adapter supports Gemini CLI; actual loading is verified per session. |
| MUSEUM-ADR-007 | `APPROVED` | Isolate Museum tasks by branch/worktree and protect `main`.                                  | Owner Phase 0 safety direction.                                                            | One agent/worktree; no automatic merge, commit, push, or deploy.                                |
| MUSEUM-ADR-008 | `PROPOSED` | Use a server-only DAL and minimal public DTO/projection.                                     | Next.js 16 data-security guidance and draft-leak requirements.                             | Validate schema and transaction boundary in Phase 1.                                            |
| MUSEUM-ADR-009 | `PROPOSED` | Published revisions are immutable; preview is access, not publication state.                 | Reconstructable publishing and safe cache invalidation.                                    | Validate authoring/revision workflow and rollback semantics.                                    |
| MUSEUM-ADR-010 | `PROPOSED` | Use controlled typed content blocks; exclude arbitrary executable CMS content.               | Security, rendering stability, bilingual validation.                                       | Define exact block union in frontend/backend contract.                                          |
| MUSEUM-ADR-011 | `OPEN`     | PostgreSQL and Drizzle selection.                                                            | Owner named them as candidates only.                                                       | Compare operational constraints after ERD/schema contract.                                      |
| MUSEUM-ADR-012 | `APPROVED` | V1 uses one owner-administrator and authenticated server-authorized draft preview.           | Owner Phase 0R1 decision.                                                                  | No multi-user editorial workflow, shareable preview, or advanced RBAC.                          |
| MUSEUM-ADR-013 | `OPEN`     | Object storage, transformation, scanning, CDN, and retention.                                | No provider/deployment constraints verified.                                               | Accept media contract before provider selection.                                                |
| MUSEUM-ADR-014 | `OPEN`     | Public caching API and invalidation strategy.                                                | Current app is static and Cache Components is not enabled.                                 | Specify publication events/stale behavior; verify against installed Next docs.                  |
| MUSEUM-ADR-015 | `OPEN`     | Immersive rendering/animation stack.                                                         | Five source references are verified; representative budgets and prototype evidence remain. | Select mechanisms only after the Phase 1 contract and a constrained prototype.                  |
| MUSEUM-ADR-016 | `BLOCKED`  | Production deployment architecture.                                                          | Phase 0 prohibits infrastructure changes; no deployment config/provider constraints found. | Address only after contracts and operating requirements are accepted.                           |
| MUSEUM-ADR-017 | `OPEN`     | Authentication/session provider.                                                             | Better Auth is an owner-approved candidate, not a selected dependency/provider.            | Evaluate against the single-admin security contract in Phase 1.                                 |
| MUSEUM-ADR-018 | `APPROVED` | Format changed files only; preserve the 120-file baseline debt during unrelated work.        | Owner Phase 0R1 formatting decision.                                                       | Repository-wide normalization requires a separate authorized task.                              |
| MUSEUM-ADR-019 | `APPROVED` | Five verified concept images are the visual target baseline, not production evidence.        | Owner package, manifest/hash verification, and visual inspection.                          | Keep reference binaries separate from public assets; concept details are non-factual.           |
| MUSEUM-ADR-020 | `APPROVED` | Phase 1 is specification-only until its contracts are reviewed and approved.                 | Owner Phase 0R1 direction.                                                                 | No migrations, CMS APIs, auth integration, 3D scenes, or runtime dependency changes.            |

## Decision-entry template

```md
### MUSEUM-ADR-XXX — <title>

- Status: PROPOSED
- Date:
- Context/evidence:
- Decision:
- Alternatives considered:
- Security/privacy impact:
- Accessibility/performance impact:
- Compatibility/migration impact:
- Validation and approver required:
```
