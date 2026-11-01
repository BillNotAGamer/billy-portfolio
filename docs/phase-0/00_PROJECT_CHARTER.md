# Billy Portfolio — Phase 0 Project Charter

**Status:** Phase 0 planning baseline  
**Date:** 2026-11-01  
**Implementation authorization:** Not granted  
**Creative recommendation status:** Proposed — awaiting owner approval

## 1. Purpose

Plan a new bilingual portfolio for Billy Tran that works simultaneously as a commercial positioning instrument, a creative-frontend demonstration, and a credible record of business-software engineering. Phase 0 defines the content, experience, art direction, technical constraints, risks, and acceptance gates. It does not create an application.

The central design problem is productive tension:

> Make the experience memorable enough to demonstrate authored creative engineering, while making the evidence legible enough that a client or technical reviewer can trust the underlying software work.

This charter uses `docs/references/NEW_PORTFOLIO_CONTENT_BLUEPRINT_V0_1.md` as the planning baseline and `docs/references/PORTFOLIO_FULL_CONTENT_AUDIT_REPORT.md` as the detailed extraction source. Neither document independently proves production results, client authorization, or legal identity.

## 2. Verified workspace baseline

| Item | Initial state |
|---|---|
| Intended root | `F:\Coding\Web development\Personal Portfolio\billy-portfolio` |
| Active root | Exact match |
| Repository distinction | New portfolio root; different from legacy `billytran-portfolio` named in audit §§1–2 |
| Git | Not initialized; no branch, HEAD, remote, index, or Git working-tree status exists |
| Existing content | `docs/references/` only |
| Phase 0 outputs before work | None |
| Reference audit | Present; 168,741 bytes; 1,958 lines; SHA-256 `CE9C96CE3F8227F34570B3BD7658E8FADFBC5D5F12CE568B25B3C25D379C60E5` |
| Content blueprint | Present; 13,099 bytes; 166 lines; SHA-256 `7C381D4FD5D04DC27D654E481267238DDFB4411150F4B8DAF75A5BD6C3FBA7A7` |

The legacy repository is referenced only through the supplied audit. It was not opened, modified, imported, or treated as an implementation template.

## 3. Mission

Position Billy as an internationally competitive **Independent Developer / Technical Consultant** who can:

- shape unusually strong digital presentation and interaction;
- turn operational complexity into coherent interfaces and data models;
- deliver full-stack web systems, portals, reservations, authorization, and integrations;
- work responsibly with performance, accessibility, localization, maintainability, and confidentiality.

The portfolio should make three kinds of proof mutually reinforcing:

1. **Experiential proof:** the site itself demonstrates composition, typography, motion judgment, responsive craft, and progressive enhancement.
2. **Engineering proof:** case studies expose roles, workflow rules, architecture, and tradeoffs without leaking confidential details.
3. **Commercial proof:** visitors quickly understand what Billy can help with, why the work is relevant, and how to begin a conversation.

## 4. Primary audiences and desired decisions

| Audience | Immediate question | Evidence needed | Desired decision |
|---|---|---|---|
| International business client | “Can this person understand and deliver my operational product?” | Clear scope, ownership, workflows, sensible services, reliable contact | Start a qualified project conversation |
| Technical decision-maker | “Are the architectural claims specific and credible?” | Stack in context, data/auth decisions, constraints, tradeoffs, maintainability | Advance Billy to technical discussion |
| Creative agency/reviewer | “Is this authored, technically expressive work?” | Distinct art direction, purposeful interaction, motion quality, fallbacks | Remember, share, shortlist, or collaborate |
| Recruiter/hiring manager | “Who is Billy, what did he build, and how do I reach him?” | Fast identity, skills, three projects, role clarity, language switch, contact | Interview or request more material |

These are not separate websites. The home experience should offer a fast factual route and a richer exploratory route without making either visitor fight the interface.

## 5. Positioning thesis

### Source-documented foundation

The supplied sources describe a production-minded full-stack web developer working across Next.js/TypeScript, ASP.NET Core/C#, PostgreSQL, authentication and permissions, REST integrations, and bilingual product delivery. The evidence is concentrated in three active case studies described in audit §§5–6 and blueprint §4.

### Editorial proposal

**Working positioning:**

> Billy designs and engineers digital systems where interface clarity and operational logic must work as one.

This is an editorial proposition, not an approved headline. It avoids unsupported superlatives, does not imply mobile delivery, and joins the creative and business ambitions in one sentence.

### Commercial focus

- Operational platforms and role-aware dashboards.
- Customer portals and API-connected experiences.
- Reservation, content, and business workflow systems.
- Bilingual English/Vietnamese web experiences.
- Creative frontend execution where interaction supports meaning.

“Mobile delivery” should not be a lead specialization unless the owner supplies current evidence; blueprint §8 and audit §§13.2 and 17.2 identify this conflict.

## 6. Content foundation

The public work architecture is limited to exactly three active records:

1. **UniWave Go Freight** — flagship logistics operations and full-stack architecture case study.
2. **Truyền Thuyết Champong Brand Portal** — public brand, reservation, media, and administrative workflow case study.
3. **UniWave Customer Portal** — lightweight bilingual portal, API integration, JWT flow, and routing case study.

Frame Commerce, Pulseboard, and Northstar Mobile are archived placeholders in audit §6.4 and are forbidden as professional evidence.

English (`en`) is the primary international experience; Vietnamese (`vi`) is a complete experience, not a partial translation. Copy length, line breaks, motion timing, metadata, labels, and image descriptions must be reviewed independently per locale.

## 7. Creative ambition

The experience should feel like a designed publication about operational systems rather than a template wearing effects. Its creative qualities should come from:

- editorial hierarchy and deliberate asymmetry;
- transformations between human-facing interfaces and underlying system structure;
- selective kinetic typography and diagrammatic motion;
- art-directed case-study differences within a consistent evidence framework;
- tactile interactions that reveal relationships rather than merely react to the pointer;
- thoughtful mobile reinterpretation rather than desktop effects compressed into a narrow viewport.

The project does not need WebGL to be exceptional. If dimensional graphics are used, they must explain a concept, remain optional, and have an equivalent static narrative.

## 8. Experience principles

1. **Identity immediately, proof quickly.** Name, role, value proposition, selected-work path, and contact route are visible without completing an intro.
2. **Evidence before decoration.** Decorative graphics never masquerade as product screenshots or system proof.
3. **Complexity is layered.** A scanning visitor gets the proposition; an interested reviewer can progressively reveal architecture and decisions.
4. **Native behavior remains trustworthy.** Scrolling, links, focus, back navigation, and reading order must remain predictable.
5. **Motion carries meaning.** Motion explains hierarchy, state, cause, transition, or system flow; otherwise it is removed.
6. **Every essential path survives reduction.** Reduced motion, keyboard navigation, no WebGL, and feasible no-JavaScript continuity retain all core content and actions.
7. **Bilingual by composition.** EN/VI variation is a design input, not a late QA task.
8. **Commercial clarity is part of craft.** The portfolio must say what Billy does, show why it is credible, and invite an appropriate next step.

## 9. Phase boundaries

### Authorized in Phase 0

- Read repository documentation and inspect repository/Git state.
- Research public design and technical references.
- Create the required Markdown planning documents under `docs/phase-0/` and `docs/reports/`.
- Record proposals, hypotheses, risks, assumptions, and decisions awaiting approval.

### Explicitly excluded

- Framework bootstrap, routes, components, HTML, CSS, JavaScript, React, WebGL, assets, or placeholder app code.
- Dependency installation or lockfiles.
- Copying legacy code, visuals, motion, monogram, or design decisions.
- Access to credentials, private systems, production databases, or legacy repository files.
- Publication, client outreach, deployment, commit, or push.
- Any claim that Phase 0 planning demonstrates tested runtime quality.

## 10. Constraints

### Evidence and confidentiality

- Client names, logos, screenshots, admin views, operational rules, demos, and repositories require explicit clearance.
- Shipping data, reservation data, financial/margin data, credentials, private business processes, and customer details are confidential.
- Qualitative value statements remain qualitative until evidence supports measurement.
- A generated illustration may explain an abstract system but may never be presented as a real product screen.

### Accessibility and performance

- Plan toward WCAG 2.2 AA.
- Future measurement targets: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at the 75th percentile; these are targets, not achieved results.
- Essential information cannot depend on hover, audio, drag, a precise pointer, WebGL, or an unskippable sequence.
- Reduced motion replaces spatial travel with short opacity/state transitions or immediate states.

### Licensing

- Use open-licensed or properly licensed fonts and media.
- Do not download or reuse reference-site screenshots, code, designs, or brand assets.

## 11. Major risks and responses

| Risk | Consequence | Phase 0 response |
|---|---|---|
| No cleared project visuals | Case studies may feel abstract | Design honest evidence slots, diagrams, redacted-media patterns, and a media acquisition gate |
| Client-name/publication uncertainty | Launch delay or legal/reputational exposure | Maintain anonymized aliases and require per-asset approval |
| Creative effects overpower identity | Memorable but commercially ineffective | Preserve direct hero copy, persistent work path, skip control, and factual proof blocks |
| Source audit overstates verification | Unsupported claims become public | Use provenance labels and owner verification register |
| English/Vietnamese geometry divergence | Broken layouts and motion | Test locale-specific compositions and avoid hardcoded text geometry |
| WebGL/animation budget creep | Slow LCP/INP, device exclusion | Make dimensional work an enhancement with explicit budgets and kill switches |
| Overly broad services/low budget framing | Weak consultant positioning | Consolidate services around business outcomes; owner to approve intake strategy |
| Custom interaction obscures navigation | Friction for non-creative audiences | Pair expressive interaction with conventional links, lists, and landmarks |

## 12. Definition of success

Phase 0 succeeds when it supplies a reviewable, coherent basis for Phase 1:

- all source constraints and provenance are recorded;
- exactly three real projects are represented, with placeholders excluded;
- three materially distinct creative directions are described and evaluated;
- one direction is recommended but not marked approved;
- the bilingual information architecture and section storyboard are complete;
- the recommended visual, interaction, and motion systems are specified;
- technical architecture, performance budgets, accessibility, security, and QA are feasible in principle;
- missing evidence and owner decisions are explicit;
- all required planning documents exist;
- no application implementation, dependency work, legacy copying, commit, push, or deployment occurs.

## 13. Governance and decision rights

| Decision | Phase 0 authority |
|---|---|
| Record source facts and constraints | Approved by task brief |
| Recommend creative direction | Codex may propose; owner must approve |
| Publish client identities or assets | Owner/client approval required |
| Final marketing copy and titles | Owner approval required |
| Technology selection | Phase 0 recommendation only; confirm in Phase 1 |
| Performance/accessibility compliance | Cannot be approved until implemented and tested |
| Begin implementation | Not authorized in Phase 0 |

## 14. Phase 0 deliverables

- `00_PROJECT_CHARTER.md`
- `01_CONTENT_AND_EVIDENCE_REGISTER.md`
- `02_CREATIVE_REFERENCE_RESEARCH.md`
- `03_CREATIVE_DIRECTION_PROPOSALS.md`
- `04_EXPERIENCE_ARCHITECTURE_AND_STORYBOARD.md`
- `05_VISUAL_AND_MOTION_DESIGN_SPEC.md`
- `06_TECHNICAL_FEASIBILITY_AND_QUALITY_STRATEGY.md`
- `07_DECISION_LOG_AND_PHASE_1_READINESS.md`
- `../reports/PHASE_0_CREATIVE_DIRECTION_EXPERIENCE_ARCHITECTURE_REPORT.md`

## 15. Source map

- Content blueprint §§1–2: mission, positioning, and source hierarchy.
- Content blueprint §§3–4: inventory, three case studies, and exclusions.
- Content blueprint §§5–8: proposed IA, evidence policy, missing inputs, and editorial flags.
- Content audit §§3–6: identity, skills, project catalog, and bilingual case-study extraction.
- Content audit §§9–13: asset gaps, metadata, localization, services, testimonials, and content-quality findings.
- Content audit §§14–18: migration readiness, verbatim source content, unresolved questions, and new-portfolio handoff.

