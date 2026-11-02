# Phase 1.2 baseline and Phase 1.1 verification

## Repository baseline

- Workspace: `F:/Coding/Web development/Personal Portfolio/billy-portfolio`
- Branch: `main`
- Phase 1.2 starting HEAD: `2d4473c800323605a7c5f158903e0b6d8dc58385`
- Phase 1.1 implementation: `4e4eb3c4f883d81d14cdc07762db58e25eeaa454`
- Phase 1.2 implementation: `09f5762887abdd79e4195c731efb6771dffe5337`
- Git metadata: `.git` present; `.git-worktree` absent; no remotes configured.
- Runtime used: Node `v26.7.0`, npm `11.19.0`, Next.js `16.4.3`.

The approved Margin / Method Enhanced and System Folio direction was retained. Existing hero, Selected Work, Proof Mode, Spatial Proof Field, Workflow Trace, bilingual routing, no-JavaScript content, and publication-safe aliases were treated as acceptance baselines rather than redesign targets.

## Sources reviewed

The Phase 0 direction, content blueprint, evidence register, technical architecture, Phase 1 reports, Phase 1.1 creative/motion/implementation/accessibility reports, and accepted Phase 1.1 evidence were reviewed before implementation. Relevant installed Next.js 16 guides were also read before route and component changes.

## Baseline finding and bounded repair

The initial selected browser regression found one real transient contrast issue in Workflow Trace: an opacity keyframe could place text at approximately 4.34:1 during entry. This was not a Phase 1.2 concept change. The smallest repair removed opacity interpolation from `trace-detail-enter` while retaining its spatial transform. The exact failing accessibility state and the full later regression passed.

## Owner state preserved

The pre-existing `next-env.d.ts` modification and untracked `docs/phase-1-1/evidence.zip` were not staged. Next production builds temporarily rewrote `next-env.d.ts`; its owner state was restored after each build. No history rewrite, push, deployment, dependency upgrade, or legacy-reference edit occurred.

The baseline history contains legacy reference documents and must receive a confidentiality review before any future public push.
