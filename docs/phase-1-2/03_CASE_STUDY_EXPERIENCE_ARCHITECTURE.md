# Case-study experience architecture

## Shared structure

Every English and Vietnamese project route now renders from a typed `CaseStudyRecord` through a shared semantic `CaseStudyExperience` shell:

1. Differentiated case-file cover.
2. Four-chapter in-page navigation.
3. Business context and constraints.
4. Documented responsibility.
5. Project-specific interactive study.
6. Engineering decisions.
7. Evidence frame and publication note.
8. Qualified outcomes, related work, and contact path.

The six locale/slug routes remain statically generated. Essential narrative, evidence captions, outcome qualifications, and interaction transcripts render in server HTML and remain available with JavaScript disabled.

## Project differentiation

### Freight Operations

The flagship uses the Operational Cross-Section and retains the accepted five-stage Workflow Trace. Its narrative covers jobsheets, shipping detail, buying/selling charges, VAT-sensitive handling, role visibility, relational context, and reporting readiness only to the extent supported by supplied source material.

### Hospitality Platform

The hospitality case uses a guest/staff diptych, branch-aware reservation concepts, and an operational sequence. It describes public/admin MVC responsibilities, branch/holiday/blockout conditions, media handling, and booking communication without inventing customer data or conversion claims.

### Bilingual Logistics Client Portal

The portal case uses a typographic EN/VI request-response plate. It explains dictionary localization, REST integration, session-aware client states, and proportionate vanilla architecture without presenting a production endpoint, token, payload, shipment, or quote.

## Component boundaries

- `content/case-studies.ts`: typed bilingual facts, qualifications, evidence provenance, and interaction data.
- `case-study-experience.tsx`: shared server-rendered case structure.
- `operational-cross-section.tsx`: flagship client interaction.
- `decision-sequence.tsx`: supporting keyboard-operable sequences.
- `evidence-frame.tsx`: public classification and disclaimer boundary.

Existing legacy case components were left in place rather than deleted because removal was unnecessary to the acceptance scope.
