# Decision Log and Phase 1 Readiness

**Phase 0 status:** Complete subject to owner review  
**Creative direction status:** Proposed — not owner-approved  
**Implementation authorization:** Not granted in Phase 0

## 1. Decision-state definitions

- **Approved source constraint:** Explicitly established by the task or supplied source hierarchy.
- **Proposed decision:** Phase 0 recommendation awaiting owner approval.
- **Assumption:** Used to make planning progress; must be confirmed or replaced before it controls implementation.
- **Open decision:** Owner choice or evidence is required.
- **Publication dependency:** Approval or verification required before public release.

## 2. Decision log

| ID | Decision / constraint | State | Rationale | Owner action |
|---|---|---|---|---|
| D-001 | Operate only in `F:\Coding\Web development\Personal Portfolio\billy-portfolio` | Approved source constraint | Exact workspace required and verified | None |
| D-002 | Phase 0 is documentation-only | Approved source constraint | Task explicitly forbids implementation | Approve a later phase before code |
| D-003 | Treat blueprint as planning baseline and audit as detailed extraction, not independent proof | Approved source constraint | Source hierarchy in blueprint §2 | None |
| D-004 | Public portfolio contains exactly three current projects | Approved source constraint | Blueprint §4 and audit §§5–6 | Confirm publication status per project |
| D-005 | Exclude Frame Commerce, Pulseboard, and Northstar Mobile | Approved source constraint | Archived placeholders | None |
| D-006 | English primary; Vietnamese complete localized experience | Approved source constraint | Project brief and blueprint §1 | Nominate fluent reviewer |
| D-007 | Primary positioning: Independent Developer / Technical Consultant | Proposed decision | Joins commercial and engineering goals without framework lock-in | Approve title and VI wording |
| D-008 | Working proposition: “I design and engineer digital systems where interface clarity and operational logic work as one.” | Proposed decision | Integrates creative and business ambitions | Approve/revise copy |
| D-009 | Recommend Margin / Method | Proposed decision | Highest weighted score: 90.3/100; strongest credibility/clarity/feasibility balance | Approve, reject, or request revision |
| D-010 | Use Proof Mode as signature interaction | Proposed decision | Makes Experience/System/Evidence relationship tangible with manageable risk | Approve conceptual prototype |
| D-011 | Use Workflow Trace inside case studies | Proposed decision | Turns systems complexity into causal narratives | Validate project state sequences |
| D-012 | Keep optional System Atlas bounded and SVG-first | Proposed decision | Adds creative depth without making WebGL essential | Decide after baseline prototype |
| D-013 | Do not include Lenis by default | Proposed decision | Native scroll is adequate; no concept-specific need yet | Reconsider only with prototype evidence |
| D-014 | Next.js/React/TypeScript server-first architecture is preferred | Proposed decision | Supports localized routes, metadata, server content, and small client islands | Confirm in Phase 1 architecture record |
| D-015 | Local typed metadata + MDX/structured Markdown is preferred initially | Proposed decision | Three projects do not justify CMS overhead | Confirm owner editing needs |
| D-016 | No separate About route initially | Proposed decision | Available biography is stronger in context of evidence | Revisit if richer career material is supplied |
| D-017 | Contact form implementation depends on hosting/privacy decision | Open decision | Static vs server hosting changes security and transport | Choose form vs email and hosting model |
| D-018 | Services consolidate into Operational Products, Customer Platforms, Product Modernization | Proposed decision | Buyer-oriented and evidence-linked | Approve labels and proof for modernization |
| D-019 | Low legacy budget tiers are not reused automatically | Proposed decision | They may weaken consultant positioning | Define pricing/intake strategy |
| D-020 | Project screenshots/diagrams need asset-specific approval | Approved source constraint | Client/privacy risk | Obtain permissions or approve aliases |
| D-021 | Performance budgets and WCAG 2.2 AA are future targets | Proposed quality constraint | Establishes measurable guardrails without claiming achievement | Accept targets for Phase 1 |

## 3. Approved source constraints

The following can enter Phase 1 without further conceptual debate, though factual content still follows the evidence register:

- New repository is separate from legacy repository.
- No legacy application code, visual design, or animation is authoritative.
- Exactly three active case studies are in scope.
- Archived placeholders are out of scope.
- Client identities/assets and sensitive operational information require permission.
- Unsupported metrics, awards, testimonials, mobile specialization, and security guarantees are forbidden.
- EN and VI must both be complete.
- Accessibility, reduced motion, no-WebGL fallback, responsive behavior, performance, SEO, and secure contact planning are mandatory quality concerns.

## 4. Assumptions used in Phase 0

| ID | Assumption | Impact if wrong | Resolution |
|---|---|---|---|
| A-001 | Billy wants a consultant-led position broader than job seeking | Service/contact hierarchy may change | Owner ranks client, agency, recruiter, employer priorities |
| A-002 | Long-form case studies can be public in some approved form | Work architecture may need private decks or anonymization | Decide per project |
| A-003 | Owner can validate roles, workflows, and architecture | Evidence-led concept weakens without validation | Conduct content interview/source review |
| A-004 | Vietnamese is authored for native readers, not direct machine equivalence | Editorial resources and schedule increase | Nominate reviewer and process |
| A-005 | Text/diagram-first Phase 1 can proceed before all screenshots arrive | Visual direction can be prototyped safely | Owner accepts staged media acquisition |
| A-006 | Server-capable hosting is available if a contact form is desired | Static-only deployment changes form scope | Decide deployment model |
| A-007 | Open-licensed type candidates will meet final Vietnamese and performance needs | Typeface or layout may change | Font spike before design lock |

## 5. Open owner decisions

### Blocking creative lock

1. Approve/reject/revise **Margin / Method** as the primary direction.
2. Choose desired tone: warm paper/ink editorial, dark editorial inversion, or a controlled dual theme.
3. Approve the Proof Mode concept and acceptable annotation/evidence visibility.
4. Decide whether personal portrait/photography is part of the identity.
5. Approve proposed positioning/title and the degree of “consultant” emphasis.

### Blocking content lock

6. Confirm public display name and whether any Vietnamese/native name is used.
7. Confirm current role, availability, location/time-zone wording, and professional links.
8. Verify exact role, team context, dates, current/live status, architecture, constraints, and outcomes for each case study.
9. Confirm mobile development is excluded from lead positioning unless new evidence is supplied.
10. Approve service packaging and contact-intake/pricing strategy.

### Blocking media/publication

11. Provide client permission or select anonymized aliases for UniWave and Truyền Thuyết Champong.
12. Approve each logo, screenshot, video, public URL, admin view, workflow description, and diagram.
13. Supply sanitized media or approve a capture/redaction process.
14. Decide whether source/demo links can be offered and how gated demonstrations are described.
15. Supply any metrics with source/method/time period, or accept qualitative-only outcomes.

### Blocking technical scope

16. Confirm deployment target and whether server-side form handling is desired.
17. Confirm analytics/monitoring/privacy appetite.
18. Decide whether optional System Atlas 3D merits a post-baseline experiment.
19. Confirm owner editing workflow: repository/Markdown versus CMS.

## 6. Publication permission dependencies

No named-client public release should occur until a register records:

- permission authority/person;
- date and scope;
- name/logo permission;
- approved media IDs;
- approved technical/operational description;
- role attribution;
- approved metrics and wording;
- any expiration/review condition.

If permission is unavailable, use the proposed aliases and remove identifying media/details. Anonymization must be reviewed for re-identification risk; changing the title alone may not be enough.

## 7. Recommended Phase 1 scope

### Phase 1 objective

Create an approved design foundation and technical/content prototype—not a polished full website—using one complete vertical slice.

### In scope

- Confirm creative direction and brand/editorial tone.
- Validate EN/VI typography and grid.
- Define design tokens and core primitives at specification/prototype level.
- Model content/provenance/media approvals.
- Build one text-first localized home slice: cover → work index → Proof Mode example.
- Build one representative Go Freight case-study slice with static Workflow Trace.
- Prototype Proof Mode semantics and progressive enhancement.
- Establish performance baseline/bundle budgets and accessibility testing setup.
- Decide hosting/contact architecture; implementation of email transport may remain later.
- Define approved media acquisition/redaction workflow.

### Explicitly defer

- Full three-project production content.
- System-wide page-transition polish.
- Optional WebGL/R3F System Atlas.
- Video pipeline and complex scroll choreography.
- CMS.
- Contact sending unless hosting/privacy decisions and threat model are approved.
- Public deployment/launch.

## 8. Phase 1 entry conditions

### Mandatory

- [ ] Owner explicitly approves a primary creative direction (or requests a defined revision).
- [ ] Owner approves/revises positioning title and audience priority.
- [ ] Owner accepts the evidence/provenance policy.
- [ ] Owner chooses named vs anonymized design path for each project.
- [ ] Go Freight role/workflow facts are verified sufficiently for the vertical slice.
- [ ] At least one fluent Vietnamese reviewer is identified.
- [ ] Phase 1 implementation scope and repository/Git initialization policy are authorized.
- [ ] No pre-existing documentation conflicts are introduced.

### Strongly recommended

- [ ] One approved/sanitized project visual or explicit decision to use diagram-first prototype.
- [ ] Deployment/contact direction chosen.
- [ ] Font candidates approved for testing.
- [ ] Analytics/privacy stance selected.

### Optional

- [ ] CV, testimonials, quantitative metrics, public demo/source links.
- [ ] Portrait/media session.

## 9. Acceptance gates for Phase 1

Phase 1 should not advance to full build until:

- editorial system works in both locales at target viewport/zoom stress cases;
- Proof Mode works with keyboard, touch, reduced motion, and no JavaScript content continuity;
- static Workflow Trace is understandable without animation;
- first route stays within preliminary JS/CSS/font/image budgets or deviations are approved with evidence;
- a screen-reader/keyboard review finds no structural blocker;
- content model rejects confidential/unapproved material from public output;
- owner approves the visual direction based on the vertical slice;
- the optional 3D decision is made independently of baseline approval.

## 10. Phase 0 acceptance gate audit

| Gate | Result | Evidence |
|---|---|---|
| Intended repository verified | PASS | Project charter §2 |
| Both references read/incorporated | PASS | Source maps and evidence register |
| Three real case studies represented | PASS | Evidence register §6 |
| Placeholders excluded | PASS | Evidence register §7 |
| Confidentiality/verification recorded | PASS | Evidence register §§1, 9–10 |
| Three distinct concepts | PASS | Creative proposals |
| Preferred concept reasoned | PASS | Weighted matrix and recommendation |
| Experience storyboard | PASS | Experience architecture §§3–7 |
| Visual/motion system | PASS | Visual spec |
| Technical feasibility | PASS | Technical strategy |
| Mobile/accessibility/performance | PASS at planning level | Storyboard + visual/technical strategies; not runtime-tested |
| Required documents substantive | PASS after report generation | Final file audit required |
| No app implementation | PASS | Documentation paths only |
| No legacy code copied | PASS | No legacy repository access/code files |
| No commit/push/deploy | PASS | Git uninitialized; no deployment action |
| Pre-existing content preserved | PASS | Reference hashes unchanged verification required at close |

## 11. Readiness conclusion

**Phase 0 planning is ready for owner review. Phase 1 is not yet authorized and its mandatory entry conditions are not yet satisfied.**

The highest-leverage next action is not coding. It is an owner review that resolves the creative direction, public identity/positioning, case-study naming permissions, and the first vertical slice’s factual content.

