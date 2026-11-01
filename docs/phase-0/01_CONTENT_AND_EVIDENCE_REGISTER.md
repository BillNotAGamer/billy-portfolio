# Content and Evidence Register

**Status:** Planning register — not publication approval  
**Primary baseline:** Content blueprint §§2–8  
**Detailed extraction:** Content audit §§3–6, 9–18

## 1. Provenance vocabulary

Every consequential public claim or asset must carry one of these states in the future content model.

| State | Meaning | Publication behavior |
|---|---|---|
| `SOURCE-DOCUMENTED` | Present in one or both supplied source documents | May be planned, but still subject to accuracy, recency, and rights checks where relevant |
| `OWNER-VERIFICATION-REQUIRED` | Needs the owner to confirm accuracy, scope, recency, or wording | Do not publish as settled fact |
| `EDITORIAL-PROPOSAL` | New positioning, headline, synthesis, or narrative created for this portfolio | Review and approve as copy; never use as evidence of an achievement |
| `MISSING` | Required or useful material is absent | Show no false substitute; use an honest structural placeholder only during design |
| `CONFIDENTIAL` | Private operational, financial, customer, authentication, or system information | Exclude, redact, aggregate, or replace with a safe abstract diagram |
| `PUBLICATION-APPROVAL-REQUIRED` | Fact or asset may be accurate but requires owner/client/legal permission | Do not expose publicly until approval is recorded per item |

The legacy audit also uses terms such as “verified,” “production,” and “100% complete.” In this new repository those terms are treated as statements made by the audit, not independent verification. The content blueprint §2 explicitly limits its authority.

## 2. Professional identity assessment

| Domain | Source material | Phase 0 assessment | State | Required action |
|---|---|---|---|---|
| Public display name | Billy Tran | Consistent across legacy content | `SOURCE-DOCUMENTED` | Owner confirms preferred public name |
| Vietnamese/legal name | “Bảo Trần” inferred from email/LinkedIn by audit §3.1 | Inference is not legal proof | `OWNER-VERIFICATION-REQUIRED` | Do not publish until owner explicitly supplies it |
| Primary role | Software Engineer / Fullstack Web Developer | Supported as source positioning and project scope | `SOURCE-DOCUMENTED` | Choose one lead title for public hierarchy |
| Other titles | Next.js Developer; Business Web Systems Builder; Independent Engineer | Useful but repetitive and framework-heavy | `SOURCE-DOCUMENTED` | Curate; do not display all as equal titles |
| Proposed title | Independent Developer / Technical Consultant | Given by Phase 0 brief; commercially stronger umbrella | `EDITORIAL-PROPOSAL` | Owner approves title and Vietnamese equivalent |
| Availability | Open to remote roles, freelance builds, product collaboration | May change frequently | `OWNER-VERIFICATION-REQUIRED` | Confirm at launch and define update owner |
| Geography/time zone | Audit says remote/global English/Vietnamese markets | No publishable location is established | `OWNER-VERIFICATION-REQUIRED` | Owner decides whether city/country/time zone is useful |
| Education/certifications | None supplied | No claim available | `MISSING` | Optional; do not create filler |
| Awards | None supplied for Billy/new portfolio | No award claim allowed | `MISSING` | Never imply Awwwards recognition before it exists |

### Positioning strengths

- Unusually coherent intersection of public-facing interface work and operational back-office systems.
- Concrete experience across two backend ecosystems: TypeScript/Next.js and C#/ASP.NET Core.
- Repeated evidence of role-aware workflows, relational data, integration, and bilingual delivery.
- Three case studies cover internal operations, public brand/reservation, and customer self-service rather than repeating one product type.

### Positioning weaknesses

- Legacy copy reads as a list of titles and technologies rather than a focused buyer proposition.
- “Mobile delivery” is unsupported by active case studies (blueprint §8; audit §§13.2, 17.2).
- No quantified, independently verified outcomes; qualitative value language risks being upgraded into unjustified metrics.
- No testimonial, CV, public demo, repository, or project imagery.
- Low contact-form budget tiers may signal commodity execution rather than consultant-level engagements.
- Client/publication permissions are unknown, making the current project names provisional for launch.

## 3. Expertise and claim classification

### Strong source-documented areas

These areas appear in specific project records, not only generic skill lists:

| Capability | Project evidence in supplied audit | State / caution |
|---|---|---|
| Next.js and TypeScript full-stack structure | UniWave Go Freight, audit §6.1 | `SOURCE-DOCUMENTED`; exact version and deployment status need verification before prominence |
| PostgreSQL relational modeling | All three narratives collectively; Drizzle and EF Core in first two | `SOURCE-DOCUMENTED` |
| Authentication and role-aware workflows | Better Auth/RBAC in Go Freight; JWT flows in Customer Portal | `SOURCE-DOCUMENTED`; do not convert to a guarantee of security |
| Operational workflow modeling | Freight jobsheets/charges; restaurant reservations/content | `SOURCE-DOCUMENTED`; sensitive rules may be `CONFIDENTIAL` |
| ASP.NET Core MVC and C# | Champong Brand Portal | `SOURCE-DOCUMENTED` |
| Cloudinary and Resend integrations | Champong Brand Portal | `SOURCE-DOCUMENTED`; implementation details and production credentials are `CONFIDENTIAL` |
| REST API integration | Customer Portal and legacy service copy | `SOURCE-DOCUMENTED` |
| English/Vietnamese localization | Full source copy plus Customer Portal case study | `SOURCE-DOCUMENTED`; translation quality still needs editorial review |
| Responsive web UI | Skill inventory and project narratives | `SOURCE-DOCUMENTED`; not a measured quality result |

### Areas requiring restraint or validation

| Claim area | Why it is not yet safe | State |
|---|---|---|
| “Secure” systems or data flows | Architecture terms are present, but no security assessment was supplied | `OWNER-VERIFICATION-REQUIRED` |
| Performance/SEO optimization | Listed as a capability; no measurements for the three projects | `OWNER-VERIFICATION-REQUIRED` |
| Production status/live operation | Audit calls work production/client work; no independent environment verification in this repository | `OWNER-VERIFICATION-REQUIRED` |
| Google Drive API, Railway, Docker | Mentioned by legacy audit, not central in the three public narratives | `OWNER-VERIFICATION-REQUIRED` before lead placement |
| Three.js/GSAP/WebGL expertise | Legacy portfolio used them, but legacy source is not new-project evidence and was not inspected here | `SOURCE-DOCUMENTED` only as audit-described legacy implementation; new site must demonstrate its own quality |
| Mobile application delivery | Only archived placeholder evidence | `MISSING`; explicitly exclude as a lead specialization |
| Revenue, ROI, conversion, user count, time savings, accuracy uplift | No evidence supplied | `MISSING` |

## 4. Engineering philosophy

The legacy content supplies four pillars (audit §3.4): full-stack development, business workflows, system integration, and performance/SEO. A stronger future synthesis is:

> **`EDITORIAL-PROPOSAL`** — “Interfaces become valuable when they make the system beneath them understandable, dependable, and easier to operate.”

Supporting editorial principles, pending owner approval:

- Model the real workflow before optimizing the interface.
- Make permissions and data ownership explicit.
- Choose architecture in proportion to the product rather than for novelty.
- Treat localization, accessibility, error states, and maintenance as product behavior.
- Use creative interaction to clarify relationships, not conceal missing evidence.

These are proposed narrative framings. The owner should confirm that they represent actual working practice.

## 5. Commercial services assessment

Legacy audit §12.1 and blueprint §3 provide four source service groups. Phase 0 recommends consolidating them into three buyer-oriented offers:

| Proposed offer | Source basis | Proof anchors | State |
|---|---|---|---|
| Operational Products | Full-stack dashboards, roles, CRUD, databases | UniWave Go Freight | `EDITORIAL-PROPOSAL` based on `SOURCE-DOCUMENTED` work |
| Customer Platforms | Brand sites, reservations, portals, localization, integrations | Champong + Customer Portal | `EDITORIAL-PROPOSAL` based on `SOURCE-DOCUMENTED` work |
| Product Modernization | Maintenance, refactoring, performance, delivery readiness | Legacy services | `OWNER-VERIFICATION-REQUIRED`; needs a concrete example before equal prominence |

Commercial copy should describe engagement outcomes and constraints, not promise a fixed technology. The future intake form should ask for goal, current state, decision deadline, and engagement type before displaying low budget bands. Pricing strategy remains an owner decision.

## 6. Active case-study master records

### A. UniWave Go Freight

**Role in portfolio:** flagship systems case study.  
**Source anchors:** blueprint §4.A; audit §§5.1, 6.1, 15.4.

| Field | Registered content | State |
|---|---|---|
| Identity | UniWave Go Freight; slug `uniwave-go-freight` | `SOURCE-DOCUMENTED`, `PUBLICATION-APPROVAL-REQUIRED` |
| Domain | Internal freight operations dashboard | `SOURCE-DOCUMENTED` |
| Stack | Next.js, React, TypeScript, PostgreSQL, Drizzle ORM, Better Auth, Tailwind CSS, Zod | `SOURCE-DOCUMENTED`; owner verifies versions/actual scope |
| Role | Full-stack structure, relational schema/data flow, role-aware views, workflow translation | `SOURCE-DOCUMENTED`, `OWNER-VERIFICATION-REQUIRED` for exact ownership language |
| Workflow evidence | Sales/Accounting/Admin separation; jobsheets; shipping notes; selling/buying charges; VAT-related rules; export-ready records | `SOURCE-DOCUMENTED`; details may be `CONFIDENTIAL` |
| Value | More structured operations, role clarity, reduced spreadsheet reliance, maintainable foundation | Qualitative `SOURCE-DOCUMENTED`; not a measured result |
| Metrics | None | `MISSING` |
| Visual evidence | Sanitized dashboard captures, role views, workflow diagram | `MISSING`, `PUBLICATION-APPROVAL-REQUIRED` |
| Public demo/repository | None; legacy links went to contact | `MISSING`; label honestly |

**Safe story shape:** explain the transition from scattered handoffs to a role-aware system, then reveal the relationship among records, permissions, and charge workflows. Do not expose real rates, margins, shipment/customer records, credentials, internal tax values, or private screens.

**Anonymized fallback:** “Freight Operations Platform.” The alias itself is an `EDITORIAL-PROPOSAL`.

### B. Truyền Thuyết Champong Brand Portal

**Role in portfolio:** bridge between expressive public experience and operational backend.  
**Source anchors:** blueprint §4.B; audit §§5.1, 6.2, 15.4.

| Field | Registered content | State |
|---|---|---|
| Identity | Truyền Thuyết Champong Brand Portal; slug `truyen-thuyet-champong` | `SOURCE-DOCUMENTED`, `PUBLICATION-APPROVAL-REQUIRED` |
| Domain | Restaurant marketing, menu, reservation, branch, and administration platform | `SOURCE-DOCUMENTED` |
| Stack | ASP.NET Core MVC, C#, PostgreSQL, EF Core, Razor Views, Tailwind CSS, Cloudinary, Resend | `SOURCE-DOCUMENTED`; owner verifies versions/actual scope |
| Role | Backend/MVC workflows, data models, administrative workflows, connection of customer UX and operations | `SOURCE-DOCUMENTED`, `OWNER-VERIFICATION-REQUIRED` for exact ownership |
| Workflow evidence | Branch availability, holiday/blockout logic, booking communications, menu/content/media administration | `SOURCE-DOCUMENTED`; actual operational configuration may be `CONFIDENTIAL` |
| Value | Clearer booking flow, manageable content/media, stronger brand channel, less staff friction | Qualitative `SOURCE-DOCUMENTED`; not measured |
| Metrics | None | `MISSING` |
| Visual evidence | Cleared public pages; fictionalized/admin demo screens; reservation-state diagram | `MISSING`, `PUBLICATION-APPROVAL-REQUIRED` |
| Public demo/repository | None verified | `MISSING` |

**Safe story shape:** contrast the public guest journey with the staff operating model, then show how availability rules connect them. No real reservation records, customer details, private messages, branch constraints, or credentials.

**Anonymized fallback:** “Hospitality Brand & Reservation Platform.” `EDITORIAL-PROPOSAL`.

### C. UniWave Customer Portal

**Role in portfolio:** evidence of proportional architecture, localization, and integration.  
**Source anchors:** blueprint §4.C; audit §§5.1, 6.3, 15.4.

| Field | Registered content | State |
|---|---|---|
| Identity | UniWave Customer Portal; slug `uniwave-customer-portal` | `SOURCE-DOCUMENTED`, `PUBLICATION-APPROVAL-REQUIRED` |
| Domain | Bilingual logistics self-service portal | `SOURCE-DOCUMENTED` |
| Stack | HTML5, CSS3, vanilla JavaScript, REST APIs, JWT, Vercel rewrites, JSON localization | `SOURCE-DOCUMENTED` |
| Role | Localization/UI flow, API client and session handling, multilingual routing, portal shaping | `SOURCE-DOCUMENTED`, `OWNER-VERIFICATION-REQUIRED` for exact ownership |
| Workflow evidence | Shipment tracking, quote estimation, authenticated client flows, EN/VI experience | `SOURCE-DOCUMENTED` |
| Value | Direct access to shipment information, self-service visibility, bilingual access, lightweight delivery | Qualitative `SOURCE-DOCUMENTED`; do not claim support reduction without evidence |
| Metrics | None | `MISSING` |
| Visual evidence | Desktop/mobile captures using fictional records; localization comparison; request-flow diagram | `MISSING`, `PUBLICATION-APPROVAL-REQUIRED` |
| Public demo/repository | None verified | `MISSING` |

**Safe story shape:** present “architecture in proportion” as the technical decision—delivering authenticated bilingual flows without unnecessary framework weight. Do not imply that client-side JWT handling alone proves security.

**Anonymized fallback:** “Bilingual Logistics Customer Portal.” `EDITORIAL-PROPOSAL`.

## 7. Explicitly excluded work

| Item | Reason | Rule |
|---|---|---|
| Frame Commerce | Archived template placeholder, audit §6.4 | Never present as completed work |
| Pulseboard | Archived template placeholder, audit §6.4 | Never present as completed work |
| Northstar Mobile | Archived template placeholder, audit §6.4 | Never present as completed work or mobile evidence |
| Legacy portfolio QA screenshots | Depict old portfolio behavior, not client projects, audit §9 | Do not use as new case-study media |
| Legacy 3D monogram/design | Old implementation is non-authoritative | Do not copy or treat as a mandatory identity asset |

## 8. Bilingual readiness

| Area | EN | VI | Readiness / risk |
|---|---|---|---|
| Profile/hero source copy | Available | Available | Editorial rewrite and owner approval required |
| Three case studies | Full parallel source text | Full parallel source text | Verify technical vocabulary and natural Vietnamese tone |
| Skills/services/contact | Available | Available | Reframe services; remove duplicated and unsupported statements |
| Metadata | Available | Available | Rewrite mobile claims and social-image gaps |
| Media alt text/captions | Not available | Not available | `MISSING`; author with each approved asset |
| Legal/privacy copy | Not available for new system | Not available | `MISSING`; depends on contact implementation and jurisdiction |

Design requirements:

- Maintain locale-specific line-breaking; do not split headings by character position.
- Allow Vietnamese diacritics full vertical metrics and avoid fonts with incomplete glyph coverage.
- Validate labels, dates, numbers, and technical terms with a fluent reviewer.
- Motion triggers attach to semantic blocks, not assumptions about line count.
- Language switch preserves equivalent page/section where possible and has clear accessible naming.
- Never launch Vietnamese with English-only decorative labels or form errors.

## 9. Asset and proof acquisition register

| Needed item | Minimum useful set | Safety requirements | Gate |
|---|---|---|---|
| Project screenshots | 3–5 per project across key states | Client approval; scrub names, rates, records, tokens, browser/account details | Before final case-study visual design |
| Architecture diagrams | One honest high-level diagram per project | Owner technical validation; no internal hosts, schemas, secrets, or exploitable detail | Before publication |
| Role/scope statement | One concise paragraph per project | Owner confirms solo/team contribution and dates | Before copy lock |
| Results evidence | Qualitative owner statement or cited metrics | Method/source/date required for every metric | Before claims lock |
| Project timeline | Month/year or acceptable general period | Owner verification and client sensitivity check | Before metadata lock |
| Public links | Demo, public page, or repository when truly available | Confirm access, stability, permission, and label | Optional; never fake |
| Portrait/profile media | 1–3 art-directed originals if desired | Owner-supplied/commissioned and licensed | Optional |
| CV/resume | Current approved PDF or accessible web equivalent | Remove sensitive personal details | Before recruiter-optimized launch if offered |
| Testimonials | Named quote, role, organization, permission | Written publication approval | Optional enhancement |

## 10. Publication approval checklist

For each project, approval must record:

- display name or anonymized alias;
- logo/trademark use;
- public site URL;
- each screenshot/video/diagram and its locale captions;
- whether admin interfaces may appear;
- permitted description of operational rules;
- whether the client relationship and Billy’s role may be stated;
- any metric, its source, period, and wording;
- repository/demo availability;
- expiration or re-review date where appropriate.

Approval should be asset-specific. General permission to mention a client does not automatically authorize private screens or data.

## 11. Future content-model requirements

The Phase 1 model should separate:

- stable identifiers and routes;
- localized editorial strings;
- claim records with provenance state, source reference, verifier, and approval date;
- media records with alt text, caption, dimensions, focal point, rights/approval state, and redaction notes;
- public versus internal technical details;
- qualitative outcomes versus quantified metrics;
- project-specific art-direction tokens from factual content;
- availability/contact information that can expire.

Recommended claim fields:

```text
claim_id
project_id / profile_id
locale
statement
classification
source_reference
owner_verified_at
publication_approved_at
approval_scope
review_due_at
notes
```

This is a planning schema, not implementation code.

## 12. Content-release gates

### Non-negotiable before public release

- Public name/title/contact/availability verified by owner.
- Client naming and every project asset explicitly cleared or anonymized.
- No secret, credential, private record, pricing/margin data, customer data, or real shipment/reservation information exposed.
- No unsupported metric, award, testimonial, live status, security guarantee, or mobile claim.
- EN/VI semantic parity and professional language review.
- Honest CTA labels where demo/source links do not exist.

### High priority before design lock

- Project role, dates, constraints, decisions, and qualitative outcomes confirmed.
- Cleared media plan established for all three projects.
- Consultant positioning, service packaging, and intake strategy approved.

### Optional enhancements

- Approved testimonials, CV, public repositories, live demos, expanded project metrics, portrait session, or project video.

