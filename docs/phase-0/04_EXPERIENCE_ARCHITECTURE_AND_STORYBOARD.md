# Experience Architecture and Storyboard

**Governing direction:** Margin / Method — proposed, awaiting owner approval  
**Architecture goal:** One coherent bilingual portfolio with a fast evidence path and an optional deeper method path.

## 1. Proposed information architecture

```text
/
└── locale resolution → /en (default) or explicit user choice
    ├── /en and /vi
    │   ├── Hero / identity
    │   ├── Selected work index
    │   ├── Proof Mode explainer
    │   ├── Three project plates
    │   ├── Engineering perspective and capabilities
    │   ├── About / working principles
    │   ├── Collaboration / services
    │   └── Contact
    ├── /[locale]/work
    │   └── Filterable/listable archive (three entries initially; future-safe)
    ├── /[locale]/work/uniwave-go-freight
    ├── /[locale]/work/truyen-thuyet-champong
    ├── /[locale]/work/uniwave-customer-portal
    └── /[locale]/contact (optional dedicated conversion route)
```

### Architecture decision

Do not create a separate About route initially. The owner’s perspective is commercially useful only when connected to proof, so it belongs on home between capabilities and collaboration. Add a separate About route later only if verified career history, CV, speaking, writing, or richer biography makes it substantive.

The homepage is not a compressed résumé. It is a guided decision sequence:

```text
Who → What kind of value → Show me work → How does it work →
Why trust the method → How can we collaborate → Contact
```

## 2. Navigation model

### Persistent global navigation

- Billy Tran / home.
- Work.
- Approach.
- Collaboration.
- Contact.
- EN / VI switch with the target language written out in the accessible name.

On home, Work/Approach/Collaboration may target sections. From case studies, they route back to equivalent localized destinations. Native URLs remain copyable; no navigation is canvas-only.

### Dual-speed browsing

**Fast path:** hero → selected work → case-study summary → contact. All core facts are visible without activating Proof Mode.

**Deep path:** select System or Evidence mode → inspect workflows/decisions → open full case study → traverse next project.

The control changes emphasis, not entitlement. A visitor never has to discover a secret gesture to access factual content.

## 3. Visitor journeys

### Visitor A — International business client

1. Lands on `/en`; reads identity and outcome-oriented proposition.
2. Selects “View selected work.”
3. Scans three project plates by business domain and scope—not stack alone.
4. Opens a project closest to their need.
5. Reads business problem, Billy’s role, product approach, and qualitative outcome.
6. Optionally selects System mode for architecture confidence.
7. Sees collaboration models and sends a brief.

**Success condition:** can explain what Billy builds, point to a relevant example, and identify a low-friction next action within two to three minutes.

### Visitor B — Technical decision-maker

1. Uses Work or selects System mode from the hero/index.
2. Opens Go Freight as the flagship technical case.
3. Inspects constraints, role matrix, architecture, permission boundary, decisions, and tradeoffs.
4. Checks provenance labels and notices missing/unverified metrics are not overstated.
5. Reviews engineering principles and future quality practices.
6. Contacts with a repository/product brief.

**Success condition:** finds specific decisions and scope without wading through decorative motion or generic stack claims.

### Visitor C — Creative agency or reviewer

1. Encounters confident editorial composition and immediate type choreography.
2. Activates Proof Mode and observes a coherent re-composition rather than novelty effects.
3. Explores project-specific plates, bilingual reflow, and Workflow Trace.
4. Evaluates responsive/reduced-motion behavior and secondary-page art direction.
5. Reaches contact/availability.

**Success condition:** remembers the evidence-led editorial concept and sees creative frontend judgment in the interaction details.

### Visitor D — Recruiter or hiring manager

1. Reads name, proposed role, summary, and availability.
2. Opens Work and scans role/stack/domain across all three projects.
3. Reads concise About and capabilities.
4. Uses CV link if later supplied or contact/social links.

**Success condition:** reaches identity, skills-in-context, project scope, and contact in under 90 seconds without needing the cinematic path.

## 4. Homepage narrative storyboard

### Section 1 — Cover / identity

| Attribute | Specification |
|---|---|
| Objective | Establish identity, proposition, availability, and routes to proof/contact immediately |
| Content | Name; proposed title; one-sentence proposition; short capability line; availability (only if owner-confirmed); Work and Contact CTAs; locale switch |
| Composition | Magazine-cover asymmetry: main statement across 8 columns, running identity in margin, compact index of three domains on opposite edge |
| Hierarchy | Name/title → proposition → Work CTA → supporting domains → contact |
| Interaction | Standard links; optional mode preference appears after core CTAs, never before |
| Motion trigger | First paint: short rule draw and stagger limited to three semantic blocks; no per-character scramble |
| Transition | Bottom rule becomes the top edge of the selected-work index |
| Responsive | Mobile uses one column, no vertical/rotated essential text; index becomes three inline links |
| Reduced motion | All text visible immediately; rules render at final length |
| Accessibility | One `h1`; skip link; logical landmark order; CTA focus style; availability not conveyed by color alone |
| Performance | Text-first LCP; no hero video/canvas; font fallback must preserve approximate metrics |
| Takeaway | Billy connects refined interfaces to serious operational systems |

### Section 2 — Selected work index

| Attribute | Specification |
|---|---|
| Objective | Give fast, comparable access to all three real case studies |
| Content | Project title/approved alias; domain; role; one-sentence proposition; 3–5 contextual capabilities; evidence/media status; detail link |
| Composition | Three numbered covers with deliberately unequal scale: Go Freight lead plate; two companion plates; each still gets equivalent semantic prominence |
| Hierarchy | Business proposition → role/scope → project title → stack-in-context → link |
| Interaction | Focus/hover exposes one decision annotation already present in DOM; entire card is not a nested-link trap |
| Motion trigger | Plate enters as a single object; media reveal uses mask/opacity only if allowed |
| Transition | Project index number becomes running chapter number on detail route |
| Responsive | Equal-width vertical stack; lead designation shown by label rather than size alone |
| Reduced motion | No masks; immediate plate display |
| Accessibility | Articles with headings; explicit links; no essential hover content; project count announced in heading/copy, not live region |
| Performance | Responsive images only when approved; fixed aspect ratios prevent CLS; no preloading all case-study media |
| Takeaway | Three different products demonstrate a coherent full-stack range |

### Section 3 — Proof Mode / how to read the work

| Attribute | Specification |
|---|---|
| Objective | Explain the Experience/System/Evidence model before visitors encounter it in depth |
| Content | Three short definitions and a small representative example using non-confidential generic content |
| Composition | Main narrative center; margin notes show what changes under each emphasis |
| Hierarchy | “One product, three lenses” → mode definitions → try control |
| Interaction | Semantic three-option control; changes annotations on the example and later sections only if user chooses persistence |
| Motion trigger | User action, not scroll; 150–250 ms highlight/reflow maximum |
| Transition | Selected mode tint and annotation vocabulary carry into project plate sequence |
| Responsive | Control remains visible; notes move inline under their reference |
| Reduced motion | Immediate state change |
| Accessibility | All definitions remain in DOM; control has clear selected state; no content becomes inaccessible |
| Performance | CSS state where possible; no layout measurement loop |
| Takeaway | Billy evaluates products as experience, system, and substantiated evidence |

### Section 4 — Three project proof plates

This is a deeper preview than the index. Each project receives a different composition but the same evidence contract.

| Attribute | Specification |
|---|---|
| Objective | Demonstrate breadth and give each project one memorable, truthful workflow |
| Content | Problem, role, representative flow, one decision, qualitative outcome, technology context, approved/illustrative media label |
| Composition | Go Freight ledger spread; Champong guest/staff diptych; Customer Portal EN/VI response pair |
| Hierarchy | Human task → constraint → system response → Billy’s contribution → outcome |
| Interaction | Proof Mode changes emphasis; compact Workflow Trace can be stepped by controls |
| Motion trigger | Intersection activates only a restrained connector or caption; user controls advance trace |
| Transition | Closing question links to full project (“See the decisions behind this workflow”) |
| Responsive | Trace becomes numbered list; diptychs stack in reading order; no horizontal scroll dependency |
| Reduced motion | Static arrows/numbers and all states visible |
| Accessibility | Diagrams have adjacent text equivalents; active step is programmatically indicated; media has locale-specific alt/caption |
| Performance | SVG complexity capped; animations use transform/opacity; each project lazy-loads noncritical media |
| Takeaway | The interface and the operational model were designed as one system |

### Section 5 — Engineering perspective and capabilities

| Attribute | Specification |
|---|---|
| Objective | Generalize skills from project evidence without becoming a logo cloud |
| Content | Four capability groups: Product interface; Workflow/data modeling; Trust/permissions; Localization/integration. Each links to projects that evidence it |
| Composition | Evidence matrix: capability rows, project columns, short decision annotations in margin |
| Hierarchy | Capability statement → proof links → selected tools as secondary metadata |
| Interaction | Focus/click a capability to highlight project evidence; optional System Atlas enhancement after feasibility validation |
| Motion trigger | User selection; no autonomous network animation |
| Transition | Matrix collapses into a short philosophy statement |
| Responsive | Capabilities become accordions or headings with project-link lists; all expanded in no-JS version |
| Reduced motion | Immediate highlight; Atlas becomes static SVG if present |
| Accessibility | Table semantics only if information is truly tabular; otherwise lists/sections; never color-only mapping |
| Performance | No WebGL in baseline; optional enhancement loaded after idle/visibility and user capability check |
| Takeaway | Technologies are choices supporting repeatable engineering capabilities |

### Section 6 — About / working principles

| Attribute | Specification |
|---|---|
| Objective | Add personal perspective and collaboration confidence without an unsupported career chronology |
| Content | Concise biography; 3–5 owner-approved working principles; current direction; optional verified location/time zone/availability |
| Composition | Long-form main column with hand-annotated principle numbers and optional portrait/artifact area |
| Hierarchy | Perspective statement → biography → principles → current direction |
| Interaction | Minimal; links to LinkedIn/GitHub only after verification |
| Motion trigger | Single section reveal; no animated résumé timeline |
| Transition | Final principle becomes invitation to collaborate |
| Responsive | Natural reading flow; portrait optional and not sticky |
| Reduced motion | Static |
| Accessibility | Plain language; no text inside images; external links identify destination/context |
| Performance | Optional portrait uses responsive image; no background video |
| Takeaway | Billy’s judgment and working style support the project evidence |

### Section 7 — Collaboration / services

| Attribute | Specification |
|---|---|
| Objective | Translate capabilities into buyer-relevant offers and set expectations |
| Content | Operational Products; Customer Platforms; Product Modernization (pending proof); suitable engagement types; what a first conversation should include |
| Composition | Three service propositions as editorial briefs, not equal glossy cards; example outcomes linked to case studies |
| Hierarchy | Buyer problem → offer → evidence → engagement note → CTA |
| Interaction | Expand “good fit / not the right fit” details; no pricing carousel |
| Motion trigger | Simple disclosure transitions; content available without JS |
| Transition | Selected offer can prefill an inquiry type only with user action |
| Responsive | Vertical briefs with clear CTA after each |
| Reduced motion | Native disclosure or instant state |
| Accessibility | Proper headings/buttons; no hidden terms; touch targets ≥ 44 CSS px where practical |
| Performance | Text-only baseline |
| Takeaway | Collaboration is scoped around product problems, not a commodity technology menu |

### Section 8 — Contact / conversion

| Attribute | Specification |
|---|---|
| Objective | Convert qualified interest with low friction and transparent privacy |
| Content | Email and verified professional links; concise form; response expectation only if owner confirms; privacy/data note; fallback mailto |
| Composition | Strong closing statement in main column; form as a structured brief in the margin/grid |
| Hierarchy | Invitation → direct email → form → professional links/privacy |
| Interaction | Field validation after blur/submit; clear submitting/success/error; preserve user input on recoverable failure |
| Motion trigger | State transition only; no celebratory particle effect |
| Transition | Successful send confirms next step; footer follows without trapping focus |
| Responsive | Single-column form; correct input types; sticky CTA avoided when keyboard is open |
| Reduced motion | Immediate state changes |
| Accessibility | Visible labels, instructions before fields, error summary plus inline errors, focus management, status announcement, autocomplete, adequate targets |
| Performance | Form code loads near interaction/viewport; direct email works if script fails |
| Takeaway | There is a clear, professional next step with honest data handling |

## 5. Work archive page

With only three projects, `/work` is deliberately simple:

- a clear heading and one-line selection policy;
- a list/grid switch only if it serves different scanning needs;
- filters deferred until at least six meaningful projects exist;
- each entry shows domain, role, year/period if verified, and a one-sentence proposition;
- future projects can be added without altering the home narrative;
- no archived placeholders appear.

The page becomes useful for recruiters and direct links even when home remains highly art-directed.

## 6. Case-study experience architecture

### Shared narrative spine

1. **Project identity and proposition** — approved name/alias, domain, concise value, media/provenance status.
2. **Scope and developer role** — team context, responsibilities, period, exclusions; owner-verified.
3. **Business problem** — current workflow and user/operational need without unsupported dramatization.
4. **Constraints** — permissions, branch rules, localization, integration, legacy, confidentiality, or time where verified.
5. **Product and UX approach** — primary actors, tasks, states, and interaction decisions.
6. **Relevant technical architecture** — only the level needed to understand decisions; no secret infrastructure.
7. **Important engineering decisions** — decision, context, alternatives considered if known, tradeoff, consequence.
8. **Implementation highlights** — selected features or workflows anchored to evidence.
9. **Outcomes** — verified quantitative metrics or explicitly qualitative observations; never upgraded by editorial copy.
10. **Lessons and tradeoffs** — included only when owner supplies substantive insight.
11. **Next project/contact CTA** — relevant service link plus next case study.

### Repeatable page storyboard

| Chapter | Experience layer | System layer | Evidence layer |
|---|---|---|---|
| Opening plate | Proposition and approved hero media | High-level system boundary | Name/alias, role, date, approval state |
| Context | Actor and task | Current process/constraint | Source-backed problem statements |
| Approach | User journey | Workflow/state model | Billy’s confirmed contribution |
| Architecture | Interface behavior | Components/services/data/integrations | Owner-validated diagram label |
| Decisions | Visible consequence | Rule/permission/technology tradeoff | Decision provenance and caveat |
| Outcome | User/business change | Operational implication | Metric source or “qualitative” label |
| Reflection | Lesson | Maintainability/future implication | What remains unknown |

### Evidence-safe gallery system

Each gallery slot accepts:

- `approved-product-capture`;
- `approved-public-brand-media`;
- `owner-validated-diagram`;
- `editorial-illustration`;
- `redacted-demonstration` using fictional data;
- `evidence-pending` (internal design state only; public launch should omit empty slots).

Required metadata: locale alt text, caption, type, source/creator, rights state, approval date/scope, redaction note, dimensions, focal point, and optional transcript for video. Decorative art can never occupy a slot labeled as product evidence.

## 7. Project-specific narrative emphasis

### Go Freight

**Opening question:** How do multiple operational roles work from one record without exposing the wrong financial context?

**Hero proof:** role/record matrix plus a sanitized or illustrative jobsheet flow.  
**Workflow Trace:** create/update freight job → shipping note → selling/buying charges → role-specific visibility → export/reporting readiness.  
**Key decision candidates:** relational modeling, Better Auth/session-aware routes, explicit VAT-related workflow rules.  
**Caution:** validate every rule and do not expose real margin/tax/customer data.

### Champong

**Opening question:** How can a brand site become a reliable booking and content operation rather than a brochure?

**Hero proof:** public guest journey paired with staff workflow.  
**Workflow Trace:** select branch/time → availability/blockout rule → reservation record → email communication → admin management.  
**Key decision candidates:** MVC structure spanning public/admin, EF Core relational model, Cloudinary media pipeline, Resend notification flow.  
**Caution:** branch logic and customer/reservation data require validation/redaction.

### Customer Portal

**Opening question:** How much architecture does a bilingual authenticated portal actually need?

**Hero proof:** EN/VI paired mobile view or truthful wireframe plus request flow.  
**Workflow Trace:** choose locale → authenticate/session check → request tracking/quote → API response → localized status.  
**Key decision candidates:** JSON dictionary, REST separation, JWT expiry/request handling, Vercel rewrites.  
**Caution:** do not imply client-side token storage is inherently secure; describe actual constraints after owner verification.

## 8. Locale experience rules

- Locale is a route-level concern (`/[locale]/...`), not a client-only text toggle.
- Each page defines canonical and alternate locale URLs.
- Switching language attempts the equivalent project/section; if unavailable, route to localized page top with a clear notice rather than a broken hash.
- Project names may remain brand names, but category, captions, navigation, forms, metadata, status labels, and diagram text localize.
- Vietnamese headings may use different line breaks, scale steps, and composition. Art direction must tolerate 30–50% expansion in test strings.
- Do not animate per glyph for Vietnamese unless grapheme segmentation and screen-reader output are validated; prefer block/line choreography.
- User-entered form text must survive a locale switch only if doing so is secure and unsurprising; otherwise warn before resetting.

## 9. Global state and transition policy

- Proof Mode preference may persist in the URL query or session, but content and SEO do not depend on it.
- Page transitions never delay browser history, prevent deep linking, or hide the destination while data loads.
- Scroll restoration follows platform expectations; returning from a case study should restore the selected-work vicinity where feasible.
- Focus moves to the destination `h1` after client-side route transitions only if the framework does not already handle it accessibly.
- A “Skip motion” control is needed only if ambient motion exceeds what reduced-motion preference and pause controls already solve.

## 10. Experience acceptance criteria

- Identity, Work, and Contact are actionable at first meaningful render.
- All three projects can be compared without hover or mode changes.
- Every signature interaction has touch, keyboard, reduced-motion, and no-WebGL behavior.
- Case-study diagrams have equivalent prose.
- EN/VI routes have parity in structure and status feedback.
- No project page suggests unavailable media is real evidence.
- Back/forward, deep links, and scroll remain trustworthy.
- Mobile is re-authored as a vertical editorial experience, not a collapsed desktop spread.

