# NEW PORTFOLIO — CONTENT BLUEPRINT v0.1

**Date:** 2026-11-01  
**Status:** Planning baseline — subject to owner validation and creative-direction approval  
**Source:** `PORTFOLIO_FULL_CONTENT_AUDIT_REPORT.md`, Gemini-generated audit of the legacy `billytran-portfolio` repository  
**Scope:** Content and information architecture only. This is **not** a request to reuse any legacy source code, UI components, visual identity, or animation implementation.

## 1. Mission and positioning

Design a new portfolio experience from scratch to demonstrate both outstanding creative frontend engineering and the ability to deliver reliable business software. The target audience is international businesses, product teams, agencies, and potential employers who may hire an independent developer / technical consultant. Editorially emphasize demonstrated outcomes, scope, architectural decisions, and responsible ownership rather than unsubstantiated superlatives.

The legacy site communicates "Software Engineer / Fullstack Web Developer / Next.js Developer / Business Web Systems Builder." Treat these as source copy, not frozen future headlines. Do not present the new portfolio as evidence of awards not actually received.

**Content languages:** English (`en`, primary) and Vietnamese (`vi`). Retain meaning across locales; preserve original copy in the source audit; any rewritten text must be versioned and approved separately.

## 2. Source-of-truth hierarchy

1. **Legacy content audit**: canonical *handoff document* available for the new project. It transcribes legacy content and source references, but is not an independent proof of production performance or client authorization.
2. **Original legacy content file**: `data/portfolio.ts` (as located in old repo); reference for fidelity if any text differs or needs direct verification. It should not be mechanically copied into the new app without curation.
3. **Technical evidence**: legacy `docs/PORTFOLIO_R1_REAL_PROJECTS_AUDIT_REPORT.md`; useful to verify technical claims, but not included as a separate attachment in the current handoff.
4. **Owner-approved content updates**: supersede legacy marketing copy once checked; track approved version, date, and provenance.

Do not infer legal identity from email addresses, LinkedIn slugs, or other indirect signals. Public brand display, client identity, screenshots, and outcome metrics require explicit clearance/verification.

## 3. Extracted content inventory

| Group | Observed content | State |
|---|---|---|
| Personal/professional profile | Display name, job titles, hero copy, About narrative, philosophy | Available for editorial adaptation; validate inferred personal details |
| Projects | Three active project case studies, each in EN/VI | Rich text available; technical claims and permissions may need verification |
| Technical skills | Six displayed categories, 36 items | Available; review outdated/overbroad claims |
| Career narrative | Four progression phases | Available; do not mistake phases for dated employment history |
| Services | Four offerings, 12 deliverable points | Available; regroup around high-value services if desired |
| Contact | Email, GitHub, LinkedIn, inquiry categories, localized form copy | Available; verify links and privacy/security behavior for new implementation |
| SEO | Titles, descriptions, project metadata, language alternatives | Available; rewrite for new positioning |
| Images | No live project screenshots or profile image in legacy site | Missing — new media production required |
| Testimonial, CV, verified demo links | None in legacy portfolio | Missing or owner-supplied only |

The audit also lists 28 historical screenshot assets related to **the old portfolio's design QA**, not project showcase screenshots. Do not mistake these for assets suitable for new project galleries.

## 4. Case study master records

### A. UniWave Go Freight

- **Slug:** `uniwave-go-freight`
- **Proposed role in new site:** flagship technical engineering case study.
- **Observed domain:** internal freight operations dashboard.
- **Observed technology:** Next.js, React, TypeScript, PostgreSQL, Drizzle ORM, Better Auth, Tailwind CSS, Zod.
- **Documented themes:** Sales/Accounting/Admin access separation; jobsheets/shipping notes; selling/buying charges; VAT-sensitive workflow rules; structured data model; operational ownership.
- **Existing narrative sections:** overview (3 paragraphs/language), problem (3 items), solution (3), responsibilities (4), highlights (5), business value (4).
- **Do not claim without verification:** measured time saved, monetary return, percentage accuracy gain, system user counts or scale.
- **Missing media:** sanitized dashboard imagery and optionally a high-level architecture diagram.
- **Permissions:** client branding and operational details require clearance.
- **Legacy source:** audit §§6.1, 15.4.

### B. Truyền Thuyết Champong Brand Portal

- **Slug:** `truyen-thuyet-champong`
- **Proposed role in new site:** combined public-facing design + business backend case study.
- **Observed domain:** restaurant marketing / digital menu / reservation and administration.
- **Observed technology:** ASP.NET Core MVC, C#, PostgreSQL, Entity Framework Core, Tailwind CSS, Razor Views, Cloudinary, Resend.
- **Documented themes:** public site and back office; branch availability; holidays/blockouts; booking messages; image media operations; interactive menu flipbook.
- **Existing narrative sections:** overview (3 paragraphs/language), problem (3 items), solution (3), responsibilities (4), highlights (6), business value (4).
- **Missing media:** permissioned public-site captures and anonymized or demo-only administrative imagery.
- **Permissions:** brand, branch and reservation data must be cleared or anonymized.
- **Legacy source:** audit §§6.2, 15.4.

### C. UniWave Customer Portal

- **Slug:** `uniwave-customer-portal`
- **Proposed role in new site:** lightweight frontend architecture, localization, and API integration case study.
- **Observed domain:** bilingual customer-facing logistics portal.
- **Observed technology:** HTML5, CSS3, vanilla JavaScript, REST APIs, JWT, Vercel rewrites, JSON i18n.
- **Documented themes:** tracking interface; quotation estimator; authentication-aware client flow; bilingual UX; lightweight architecture.
- **Existing narrative sections:** overview (3 paragraphs/language), problem (3 items), solution (3), responsibilities (4), highlights (6), business value (4).
- **Missing media:** permissioned mobile/desktop portal captures using fictional, scrubbed records.
- **Permissions:** brand and client shipping data require clearance.
- **Legacy source:** audit §§6.3, 15.4.

### Explicit exclusions

**Frame Commerce, Pulseboard, Northstar Mobile** are archived placeholders/replaced prototypes. Do **not** publish them as real completed client work or import their claims into any projects list. No current, evidenced mobile app case study is in the audit.

## 5. Proposed information architecture (for creative direction, not implementation approval)

### Landing experience

1. **Hero / statement:** name and distinct positioning in an art-directed scene; short, verifiable value proposition; immediate project CTA.
2. **Selected work:** three case studies with compelling visual storytelling and concise engineering/business relevance.
3. **Approach / capabilities:** frontend experience engineering, fullstack systems, data & permissions, business workflow integration. Each claim backed by project evidence.
4. **About / perspective:** adapted biography and engineering philosophy, written for an international buyer or reviewer.
5. **Services / collaboration models:** compact commercial offering; avoid presenting every technology as an equal sales argument.
6. **Contact / conversion:** clear low-friction inquiry path plus professional social profiles.

The old four-phase journey may become supporting narrative if it strengthens the story; it need not remain a standalone page section. The old layout and section order are *not* binding.

### Case study page template

- Project proposition, scope, and role.
- Business context and constraints.
- Problem and intended outcomes.
- UI/product experience, with permissioned visuals.
- Technical architecture and notable engineering decisions.
- Implementation/workflow highlights.
- Verified results (or explicitly qualitative impacts where metrics are absent).
- Lessons or tradeoffs, when owner supplies substantive detail.
- CTA to discuss comparable work.

Preserve separate English and Vietnamese versions.

## 6. Content policy / evidence gates

- **FACT:** Information directly stated by the legacy source, subject to confirmation where relevant.
- **EDITORIAL:** New brand copy, creative headings and narrative transitions, not automatically asserted as objective achievements.
- **UNVERIFIED:** ROI, conversion increases, saved hours, speedups, adoption, security guarantees, deployment and live-system status unless independently substantiated.
- **PRIVATE / CONFIDENTIAL:** credentials, production database records, personal information of customers, shipping details, pricing/margins, internal business processes and protected admin screens. Do not copy or expose.
- **APPROVAL REQUIRED:** client trademarks, logos, named client work, public screenshots, public links, testimonials.

Replace any "Live Preview" or "Source Code" CTA without a verified URL with an honest, accurately labeled contact action. Never create fake demos, testimonials, metrics, awards, or credentials.

## 7. Priority missing inputs

**Before public release (hard gates where applicable):**

- Confirm permission to name and depict clients (or approve anonymized aliases).
- Validate professional name, current role/titles, availability, and exact public contact links.
- Verify any claims chosen for prominence, especially security and operational results.
- Check legal/privacy needs for any contact form; implement a new secure route rather than copying old SMTP logic blindly.

**Can be completed during development:**

- Three to five cleared screenshots or equivalent truthful media pieces for each active project.
- Diagrams and visual narratives crafted around real architecture, with secrets and internal details redacted.
- Optional updated CV, testimonials and relevant public demo links.
- New EN/VI editorial copy for the international positioning.

## 8. Editorial flags in the legacy report

1. The tagline **"Fullstack Systems + Mobile Delivery"** implies app delivery without an active mobile case study; replace or substantiate.
2. Contact inquiry budget options include **under $500**, which can undermine high-value consultant positioning; review commercial segmentation before reusing.
3. Qualitative business-value language must not be transformed into numeric outcomes without evidence.
4. Although the audit claims 100% extraction, this document cannot independently confirm full repository coverage. Use it as the planning source, with targeted source verification when needed.
5. The legacy report identifies a Vietnamese/native name by inference; do not publish a legal name without explicit owner confirmation.

## 9. New repository boundary and Codex handoff

- **New repository:** empty project initialized separately by the owner.
- **Content input:** this blueprint plus the complete Gemini audit report, stored as documentation.
- **Legacy repository:** read-only; not a package dependency, git subtree, or source code template.
- **Prohibited migration:** wholesale copying `app/`, `components/`, `styles`, `globals.css`, `data/portfolio.ts`, animation modules, WebGL modules, or old configuration.
- **Permitted:** extract verified wording, link destinations, project narratives and relevant asset references into a new content model, after editorial/permission review.
- **Initial Codex phase:** repository audit/bootstrap and art-direction planning. Do not start production animation or page build before a coherent visual system and experience blueprint are approved.
- **Quality bar:** unique art direction, accessible interactions, reduced-motion and no-WebGL fallback, responsive performance, SEO, secure contact flow, clean architecture and testable delivery.

## 10. Acceptance criteria for Phase 0 content handoff

- All three active projects have bilingual records and evidence/status metadata.
- Archived placeholders are excluded from public work.
- Content schema differentiates facts, new editorial copy, unverified claims, and restricted assets.
- New IA supports both high-end creative storytelling and serious technical case studies.
- Missing assets never silently produce fake portfolio visuals purporting to be real client screenshots.
- Owner can review a content outline and creative direction before the first development phase.

---

**Provenance:** This is a consultant's synthesis of a Gemini-produced audit, not an independent verification of the legacy codebase, real-world production systems, or brand usage rights.
