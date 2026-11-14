# Agent handoff protocol

Status: Reconstructable handoff requirement **APPROVED**; repository procedure **PROPOSED**

Phase: Museum Phase 0R1
Last reviewed: 2026-11-15

## 1. Purpose

Every task must be reconstructable from repository state and written evidence. Agent memory, chat history, and verbal summaries are supplementary only.

## 2. Required lifecycle

### Start

1. Confirm repository root, worktree path, branch, HEAD, status, worktrees, and applicable instructions.
2. Record owner changes and declare them protected.
3. Identify authoritative documents, accepted decision IDs, scope, non-goals, and acceptance checks.
4. Confirm exclusive worktree ownership.

### During work

1. Keep a scope-to-file map.
2. Record new decisions with status and evidence.
3. Run checks in safe isolation and retain exact commands/results.
4. Record failed or skipped checks immediately; do not hide them behind later success.
5. Keep sensitive values and private assets out of the handoff.

### Finish

1. Review the final diff and status.
2. Complete every applicable field in the handoff template, including intended staging, exclusions, and actual instruction-loading evidence per agent surface.
3. Link evidence by repository-relative path and identify conceptual versus authentic artifacts.
4. State the exact first action for the next agent.
5. Do not merge, push, deploy, publish, or delete the worktree unless separately authorized.

## 3. Handoff storage

- Template: `docs/museum-foundation/templates/AGENT_HANDOFF_TEMPLATE.md`.
- Completed handoffs: `docs/handoffs/<task-id>.md` unless a phase-specific accepted convention supersedes it.
- Use stable task IDs such as `MUSEUM-P1-ARCH-001`.
- A handoff committed with work is preferred when commits are authorized; otherwise leave it as a clearly reported worktree change.

## 4. Evidence rules

The handoff must distinguish:

- checks run and passed;
- checks run and failed;
- checks not run and why;
- initial failures that passed on retry;
- historical evidence not regenerated in the task;
- screenshots/videos generated in the task;
- conceptual visuals versus authentic project/browser evidence.
- reference source paths, hashes, provenance, and privacy/publication restrictions when visual inputs are used.
- the exact intended staging list and every generated/private/unrelated exclusion.

Do not include raw environment output, tokens, credentials, private URLs, customer data, or confidential approval notes.

## 5. Receiving-agent checklist

- Confirm the worktree/branch/HEAD actually exists.
- Compare final status and changed files with the handoff.
- Read accepted decisions and unresolved items before editing.
- Re-run the smallest decisive check if reproducibility matters.
- Do not assume the previous agent's uncommitted state exists elsewhere.
- If the handoff is incomplete, preserve the state and request correction rather than guessing.

## 6. Integration handoff

Integration is a separate authorized task. The integrator must verify clean ownership boundaries, review commits/diffs, resolve decision conflicts, rerun relevant checks, and document the resulting branch/HEAD. A completed development handoff does not authorize merging into `main`.
