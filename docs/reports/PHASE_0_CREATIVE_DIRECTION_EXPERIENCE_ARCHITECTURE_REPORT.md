# Phase 0 Creative Direction and Experience Architecture Report

**Project:** Billy Portfolio  
**Date:** 2026-11-01  
**Status:** PASS — planning/documentation scope complete  
**Implementation status:** Not started  
**Recommended direction:** Margin / Method — **PROPOSED, AWAITING OWNER APPROVAL**

## 1. Executive outcome

Phase 0 has produced a complete creative, content, experience, visual, technical, and quality-planning foundation for the new Billy Portfolio. The work remains inside the documentation-only boundary. No framework, route, component, stylesheet, script, dependency, application asset, commit, push, or deployment was created.

The recommended experience is **Margin / Method**, a proof-led editorial portfolio that presents each project through three connected lenses: Experience, System, and Evidence. It is recommended because it makes the strongest available source material—detailed bilingual narratives and engineering decisions—visually distinctive while remaining credible, navigable, accessible in principle, and technically maintainable.

This recommendation is not approval. Phase 1 cannot begin until the owner approves or revises the creative direction and satisfies the defined entry conditions.

## 2. Repository verification

| Item | Verified result |
|---|---|
| Required workspace | `F:\Coding\Web development\Personal Portfolio\billy-portfolio` |
| Active workspace | Exact match |
| New vs legacy | New portfolio workspace contains only documentation; legacy audit identifies a different root, `...\billytran-portfolio` |
| Initial top-level state | `docs/` only |
| Initial Phase 0 outputs | None |
| Git | Not initialized; no `.git`, branch, HEAD, remote, index, or Git status |
| Application code | None initially; none added |

The absence of Git is acceptable under the brief. “Final working tree status” is therefore **not applicable** in Git terms; the final filesystem change set is reported in §12.

## 3. Reference baseline

Both required references were present and read in full:

| Reference | Size / lines | Initial and final SHA-256 | Use |
|---|---:|---|---|
| `docs/references/PORTFOLIO_FULL_CONTENT_AUDIT_REPORT.md` | 168,741 bytes / 1,958 lines | `CE9C96CE3F8227F34570B3BD7658E8FADFBC5D5F12CE568B25B3C25D379C60E5` | Detailed extraction/source-content record |
| `docs/references/NEW_PORTFOLIO_CONTENT_BLUEPRINT_V0_1.md` | 13,099 bytes / 166 lines | `7C381D4FD5D04DC27D654E481267238DDFB4411150F4B8DAF75A5BD6C3FBA7A7` | Planning baseline/source hierarchy |

The unchanged hashes substantiate that neither reference was overwritten.

The documentation consistently treats the audit as a Gemini-generated account of the legacy repository, not independent verification. Claims, assets, client names, and outcomes remain subject to owner validation and publication permission.

## 4. Content and evidence coverage

### Professional position

Source material supports positioning Billy as a production-minded full-stack web developer with experience in operational systems, customer portals, reservation/content platforms, relational data, permissions/authentication, integration, and EN/VI delivery. Phase 0 proposes the broader title **Independent Developer / Technical Consultant** and the working proposition:

> “I design and engineer digital systems where interface clarity and operational logic work as one.”

Both are editorial proposals awaiting owner approval.

### Three active case studies

1. **UniWave Go Freight** — flagship full-stack freight operations system: role-aware sales/accounting/admin workflows, jobsheets, shipping notes, charge records, VAT-related rules, PostgreSQL/Drizzle, Better Auth.
2. **Truyền Thuyết Champong Brand Portal** — public restaurant brand and operational platform: reservations, branch availability/blockouts, administration, Cloudinary, Resend, ASP.NET Core MVC/EF Core/PostgreSQL.
3. **UniWave Customer Portal** — lightweight bilingual client portal: tracking, quotation UI, REST integration, JWT-based flows, JSON localization, Vercel rewrites.

These descriptions remain source-documented, not independently verified production claims.

### Exclusions

Frame Commerce, Pulseboard, and Northstar Mobile are explicitly registered as archived placeholders and forbidden as completed work. Mobile delivery is not recommended as a lead specialization absent new evidence.

### Evidence gaps

- No cleared project screenshots, recordings, or diagrams.
- No independently verified metrics.
- No public demo or source links.
- No testimonial or CV.
- No confirmed publication rights for client branding or private workflows.
- Owner identity/title/availability and exact project role/team context need validation.

## 5. Research coverage

Eight differentiated public references were analyzed:

1. [Stefan Vitasović — Portfolio25](https://stefanvitasovic.dev/)
2. [0110 Studio](https://www.0110studio.ca/)
3. [Bruno Simon](https://bruno-simon.com/)
4. [Aristide Benoist](https://aristidebenoist.com/)
5. [Active Theory v5](https://v5.activetheory.net/)
6. [Studio Freight](https://studiofreight.com/)
7. [Immersive Garden](https://immersive-g.com/)
8. [Locomotive](https://locomotive.ca/en)

The requested Awwwards listings were consulted where accessible. The 0110 Awwwards page timed out repeatedly; its official site and indexed descriptions supported a limited analysis. Several sites exposed only a JavaScript shell to the research crawler, so live behavior was not fabricated; those sections mark inference and access limits.

Primary technical/standards references included official Next.js, GSAP, React Three Fiber, W3C WCAG 2.2, MDN reduced-motion, Google Web Vitals, and OWASP validation/DoS guidance.

## 6. Creative concepts

### Operational Constellation — 83.7/100

A calm dimensional model of interfaces, roles, records, and integrations. Its **System Atlas** interaction lets visitors inspect how visible product behavior depends on workflow, data, and trust boundaries. It offers the strongest bounded 3D opportunity but carries significant WebGL, diagram, accessibility, and performance risk.

### Margin / Method — 90.3/100

An annotated editorial dossier where main narratives are supported by role, provenance, constraint, decision, and evidence notes. Its **Proof Mode** changes emphasis among Experience, System, and Evidence without hiding core content. It best converts the available bilingual source evidence into distinctive art direction with a manageable runtime.

### Signal Corridor — 80.7/100

A cinematic transaction trace following one human intent through validation, permissions, data, integration, and response. It offers powerful causal motion storytelling but risks forced pacing, pinned-scroll complexity, media weight, and slow comparison for recruiters/business visitors.

## 7. Recommended direction and rationale

## Margin / Method — **PROPOSED, AWAITING OWNER APPROVAL**

It leads the weighted rubric because:

- engineering decisions and evidence become the visual material, not hidden supplementary text;
- it can be exceptional through typography, composition, and one meaningful interaction rather than constant effects;
- it supports conventional navigation and fast scanning;
- it handles absent/uncleared media honestly;
- EN/VI reflow can become part of the authorship rather than an implementation defect;
- it has a low-risk no-WebGL baseline and strong reduced-motion equivalence;
- it scales from a three-project portfolio to future evidence without a conceptual rewrite.

Recommended hybrid hierarchy:

1. Proof Mode as the signature interaction.
2. Workflow Trace as the project storytelling module.
3. System Atlas as an optional SVG-first, WebGL-later enhancement only after baseline gates pass.

## 8. Experience architecture

The proposed localized architecture includes:

- home/landing experience;
- selected work index and optional `/work` archive;
- three full case-study routes;
- engineering capabilities and perspective;
- compact About content on home;
- collaboration/services;
- contact/conversion;
- complete `/en` and `/vi` routes.

The homepage follows: **Who → Value → Work → Method → Trust → Collaboration → Contact**.

Four visitor journeys converge on the same evidence spine:

- clients receive business problem, scope, and collaboration clarity;
- technical reviewers receive decisions, architecture, permissions, and tradeoffs;
- creative reviewers receive typography, Proof Mode, Workflow Trace, and responsive/reduced craft;
- recruiters receive direct identity, role, projects, capabilities, and contact.

Each case study uses a repeatable 11-part narrative from identity and scope through problem, constraints, approach, architecture, decisions, implementation, outcomes, lessons, and CTA. Project art direction differs while evidence contracts remain consistent.

## 9. Visual and motion system

The preliminary system uses:

- an open-licensed Vietnamese-capable editorial serif plus humanist sans;
- warm paper/ink surfaces with vermilion, cobalt, and evidence-green roles;
- a 14-column wide editorial grid that resolves to strict inline reading order on mobile;
- captions/provenance as first-class typography;
- square/lightly softened evidence frames rather than generic glass cards;
- restrained rule drawing, plate assembly, connector traces, and mode-state changes;
- no marquees, magnetic cursor, generic chrome object, or global smooth-scroll assumption;
- reduced motion that removes spatial travel and preserves all state/meaning.

Exact fonts, color values, type scales, and motion timings remain prototype hypotheses.

## 10. Technical feasibility

### Preferred architecture

- Next.js App Router + React + strict TypeScript, confirmed against current stable releases in Phase 1.
- Server-rendered content by default; small client islands for Proof Mode, navigation, trace enhancement, and form behavior.
- Typed metadata/claims/media approvals plus MDX or structured Markdown for long-form case studies.
- Locale-prefixed routes, localized metadata/captions/errors, canonical/alternate URLs.
- Native CSS/IntersectionObserver motion baseline; GSAP only for a few justified sequences.
- No Lenis by default.
- Static SVG is canonical for diagrams; optional R3F/Three.js only for a bounded System Atlas.
- Server-side contact handling only after hosting, privacy, validation, rate limit, spam, retention, and email-provider decisions.

### Preliminary budgets

- LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 as future field targets.
- Initial framework/application JS target ≤ 120 KB gzip.
- Critical CSS target ≤ 25 KB gzip.
- Initial fonts target ≤ 120 KB.
- Initial route transfer target ≤ 600 KB excluding optional below-fold media.
- Zero initial 3D payload; optional 3D loaded separately with an experimental target.

All are hypotheses pending measurement.

### Progressive enhancement

1. Semantic HTML carries complete content/routes.
2. CSS supplies editorial composition/static diagrams.
3. Light JS supplies Proof Mode, menu, form, step controls.
4. Motion JS enhances selected sequences.
5. Optional WebGL enhances one bounded model.

## 11. Accessibility, performance, and security risk assessment

### Critical accessibility risks

- marginalia becoming unreadably small;
- CSS grid visual order diverging from DOM order;
- mode controls hiding content or losing focus;
- diagrams without prose equivalents;
- pinned/scroll-linked motion and locale-specific text splitting;
- canvas-only meaning.

Mitigation is specified through semantic baseline content, visible focus, keyboard/touch parity, inline mobile notes, static trace equivalents, reduced motion, SVG fallback, EN/VI stress tests, zoom/reflow testing, and WCAG 2.2 AA planning.

### Critical performance risks

- font/glyph payload for expressive EN/VI type;
- excessive text animation and client hydration;
- media acquisition leading to heavy images/video;
- optional R3F/Three.js bundle and continuous rendering;
- global scroll libraries or pinned sections harming INP.

Budgets, server-first boundaries, lazy route/section loading, on-demand rendering, fixed media dimensions, and explicit kill criteria address these risks.

### Security/privacy risks

- contact spam/DoS and header/input injection;
- secrets exposed to clients or source;
- personal message retention without policy;
- confidential project records inside media, metadata, filenames, or build output;
- named-client/publication rights assumed from source text.

The strategy requires new server-side validation, layered anti-automation/rate limiting, fixed email headers, secret storage, minimal/redacted logs, declared retention, asset-specific approval, and no reuse of legacy SMTP code.

## 12. Changes made

Created only these Phase 0 Markdown outputs:

- `docs/phase-0/00_PROJECT_CHARTER.md` — 218 lines at audit time.
- `docs/phase-0/01_CONTENT_AND_EVIDENCE_REGISTER.md` — 287 lines.
- `docs/phase-0/02_CREATIVE_REFERENCE_RESEARCH.md` — 287 lines.
- `docs/phase-0/03_CREATIVE_DIRECTION_PROPOSALS.md` — 389 lines.
- `docs/phase-0/04_EXPERIENCE_ARCHITECTURE_AND_STORYBOARD.md` — 355 lines.
- `docs/phase-0/05_VISUAL_AND_MOTION_DESIGN_SPEC.md` — 305 lines.
- `docs/phase-0/06_TECHNICAL_FEASIBILITY_AND_QUALITY_STRATEGY.md` — 471 lines.
- `docs/phase-0/07_DECISION_LOG_AND_PHASE_1_READINESS.md` — 207 lines.
- `docs/reports/PHASE_0_CREATIVE_DIRECTION_EXPERIENCE_ARCHITECTURE_REPORT.md` — this report.

No non-Markdown file exists in the final workspace audit. The two references remain unchanged.

## 13. Acceptance-gate result

| Gate | Result |
|---|---|
| Exact repository verified | PASS |
| References read and incorporated | PASS |
| Three active cases represented | PASS |
| Placeholder work excluded | PASS |
| Evidence/confidentiality policy recorded | PASS |
| Three differentiated concepts | PASS |
| Preferred direction identified | PASS — proposed only |
| Experience storyboard complete | PASS |
| Visual/motion design system complete | PASS at planning level |
| Technical feasibility/quality strategy complete | PASS at planning level |
| Mobile/accessibility/performance addressed | PASS at planning level; not tested |
| Required documents substantive | PASS |
| Application implementation absent | PASS |
| Dependencies absent | PASS |
| Legacy code copying absent | PASS |
| Commit/push/deployment absent | PASS |
| Pre-existing reference content preserved | PASS, hashes unchanged |

## 14. Missing information and owner approvals

Highest-priority open items:

1. Approve/revise the Margin / Method direction and Proof Mode.
2. Approve public title, value proposition, audience priority, and EN/VI wording.
3. Confirm public display name, availability, location/time-zone choice, and links.
4. Verify role/team/dates/workflows/architecture/outcomes for each project.
5. Confirm named-client permissions or approve anonymized aliases.
6. Supply and approve sanitized project media/diagrams.
7. Decide deployment, contact form, privacy, analytics, and content-editing model.
8. Nominate a fluent Vietnamese editorial reviewer.
9. Decide whether optional 3D is worth a post-baseline experiment.

## 15. Phase 1 recommendation

Proceed only after owner approval to a limited vertical-slice phase:

- validate the bilingual type/grid system;
- implement the content/provenance schema;
- prototype home cover + work index + Proof Mode;
- prototype one Go Freight case-study segment with static/enhanced Workflow Trace;
- establish accessibility and performance baselines;
- decide contact/deployment architecture;
- defer full build, video, CMS, smooth scrolling, and 3D.

The detailed mandatory entry conditions are in `docs/phase-0/07_DECISION_LOG_AND_PHASE_1_READINESS.md`.

## 16. Final state declaration

**Application implementation performed:** NO  
**Dependencies installed:** NO  
**Legacy source copied:** NO  
**Reference documents modified:** NO  
**Git commit/push:** NO  
**Deployment performed:** NO  
**Creative direction owner-approved:** NO  
**Phase 1 authorized:** NO

