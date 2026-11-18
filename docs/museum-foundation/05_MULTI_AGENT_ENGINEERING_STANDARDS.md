# Multi-agent engineering standards

Status: Core safety and evidence requirements **APPROVED**; repository procedure **PROPOSED**; tool-specific loading must be verified per session

Phase: Museum Phase 0R1
Last reviewed: 2026-11-15

## 1. Shared instruction model

`AGENTS.md` at the Git root is the canonical persistent instruction source.

- Codex automatically loads repository `AGENTS.md` guidance and gives more specific nested files precedence for their subtree. Official reference: <https://learn.chatgpt.com/docs/agent-configuration/agents-md>.
- Current Google Antigravity documentation states that the app, CLI, and IDE discover `AGENTS.md`, `GEMINI.md`, and `.agents/rules/*.md` from the workspace and parent directories to the Git root. Official reference: <https://antigravity.google/docs/rules/>.
- Gemini CLI defaults to `GEMINI.md` context files and supports `@file.md` imports. Root `GEMINI.md` is therefore a minimal adapter importing `AGENTS.md`. Official reference: <https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/gemini-md.md>.

Do not duplicate architectural rules across adapters. Update `AGENTS.md`, then verify each environment has loaded it.

### Loading verification

- Codex: start from the intended worktree root, record that root as the active/primary workspace, and have the session identify the applicable `AGENTS.md` before edits. Treat this as an operational check; file presence or an agent self-report alone is not independent proof of prompt assembly.
- Gemini CLI: run `/memory refresh`, `/memory list`, and `/memory show`; verify root `GEMINI.md` and the imported `AGENTS.md` content before edits.
- Antigravity: in an actual Antigravity session, open the intended worktree root as the workspace, inspect active Rules/customizations, and confirm the root `AGENTS.md` content is active before edits. Official support is documented, but this repository has not yet completed that live-session check.
- If loading cannot be verified, stop mutations and record the tool/version/surface as a blocker. File existence alone is not proof of active instructions.

## 2. Work allocation

Every task receives:

- a stable task ID and responsible agent;
- an explicit scope and non-goals;
- one branch and one linked worktree;
- a starting HEAD/status capture;
- applicable authoritative documents and accepted decision IDs;
- required verification and evidence;
- an expected handoff path.

No two agents edit the same worktree concurrently. Parallel tasks must own disjoint worktrees and preferably disjoint file sets. Cross-cutting conflicts are resolved in writing before integration.

Codex and Antigravity/Gemini may implement or review work. Assign responsibility by task scope, available evidence, and independent-review value; do not encode assumptions of model-specific superiority.

## 3. Git and filesystem rules

- Preserve `main` and owner-modified files.
- Inspect status before and after every task.
- Never reset, clean, stash, restore, force-checkout, rewrite history, or discard changes.
- Never push, deploy, publish, merge, or change remotes without explicit task authorization.
- Do not commit automatically. If a commit is authorized, stage only reviewed task files and record the exact commit.
- Apply formatting only to changed files. Do not normalize the documented 120-file Prettier baseline during unrelated work.
- Do not run generators or evidence-writing suites in a dirty owner worktree.
- Worktree paths and branch ownership are part of the handoff contract.

## 4. Change discipline

- Read the implementation and relevant tests before proposing changes.
- For Next.js work, read the relevant installed `node_modules/next/dist/docs/` guide first.
- Prefer the smallest change satisfying an accepted specification.
- Do not combine architecture, dependency, schema, visual redesign, and content rewrite into one unreviewable task.
- Preserve localization, semantic HTML, progressive enhancement, reduced motion, and public media gates.
- Add a decision-log entry when a task accepts, supersedes, or rejects an architectural choice.
- An agent may propose a choice but cannot mark it `APPROVED` without owner/authorized architecture acceptance.

## 5. Verification ladder

Run only checks relevant to the change, broadening with risk:

1. targeted unit/type tests;
2. `npm run lint` and `npm run typecheck`;
3. `npm test`;
4. isolated production build using the repository-default command;
5. relevant Playwright/browser suites;
6. visual, EN/VI, mobile, keyboard, reduced-motion, no-WebGL/no-JavaScript fallback, accessibility, security, and performance evidence as applicable.

Record exact commands, environment, result counts, failures, retries, and whether the default or a fallback build path was used. A passing retry does not erase the initial failure; classify reproducibility.

## 6. Evidence standards

- Keep generated evidence tied to branch, commit/HEAD, route, viewport, browser, locale, motion preference, and capture command.
- Distinguish authentic browser/project evidence from conceptual illustrations and placeholders.
- Never overwrite accepted historical evidence to make a new task appear successful.
- Do not report synthetic timing as Core Web Vitals or laboratory evidence as field performance.
- Do not put confidential data, tokens, internal endpoints, client records, or unapproved media in artifacts.

## 7. Cross-agent review

The receiving agent must reconstruct the task from Git and the handoff, then verify:

- starting and final repository state;
- scope-to-diff alignment;
- decision status and authoritative-source alignment;
- negative security/publication cases;
- actual test/evidence results;
- unresolved warnings and owner decisions.

If the handoff and repository disagree, repository state wins and the discrepancy is escalated.

## 8. Conflict escalation

Stop and escalate when:

- a request conflicts with an `APPROVED` decision or security boundary;
- existing tested behavior would be removed without an accepted migration;
- an applicable creative reference is missing, inaccessible, or fails integrity verification;
- an agent would install, configure, implement, or finalize an unapproved dependency/provider/schema choice that is still `OPEN`; analysis and proposals during specification work are permitted;
- task scope would require deployment, secrets, destructive Git, private media exposure, or concurrent worktree editing;
- verification cannot be performed safely.

## 9. Definition of Done

A task is done only when the requested scope is present, decisions/statuses are explicit, relevant checks and evidence are recorded, security/accessibility/performance implications are addressed, final Git status is known, and the handoff template is complete.
