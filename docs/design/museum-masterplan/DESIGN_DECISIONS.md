# Design Decision Register

Date: 2026-12-02

## A. Binding owner decisions

| ID  | Decision                                                             |
| --- | -------------------------------------------------------------------- |
| D01 | Museum is the sole primary portfolio experience.                     |
| D02 | Seven original concepts remain the visual reference.                 |
| D03 | Reconstruct architectural scale and composition.                     |
| D04 | Initial exterior camera should closely follow the concept.           |
| D05 | Interior exhibition space must be open and naturally illuminated.    |
| D06 | Unified Grand Hall houses three signature exhibits.                  |
| D07 | Dedicated Gallery Wing houses additional production projects.        |
| D08 | Additional projects use reusable frames and dynamic CMS content.     |
| D09 | Cinematic Guided Journey replaces any free-roaming proposal.         |
| D10 | The Maker ends the journey with a central personal portrait.         |
| D11 | Exactly five lights illuminate the portrait.                         |
| D12 | The owner supplies the Mona Lisa-inspired portrait.                  |
| D13 | Adjacent information introduces the creator, philosophy and contact. |
| D14 | Avoid unnecessary implementation complexity.                         |
| D15 | Preserve valuable existing work in recoverable form.                 |
| D16 | Claude is the selected architectural reconstruction agent.           |

## B. Proposed design treatments

These guide implementation but are not independently owner-approved
construction details:

- Asymmetric triangular positioning of three signature exhibits.
- Full-height glazing primarily along one side of the Grand Hall.
- Contrasting monumental stone, bronze and oxide-red architectural surfaces.
- Modular exhibition bays.
- Compression and release at the Threshold.
- Symmetrical final portrait room.
- Dark backdrop and classical gold portrait frame.
- Frontal final camera.
- Preliminary dimension ranges below.

## C. Preliminary scale references

These are adjustable starting points, not fixed construction dimensions.

| Element                        | Preliminary reference |
| ------------------------------ | --------------------- |
| Light Court width              | 24-32 m               |
| Exterior facade height         | 10-15 m               |
| Clearance beneath glass bridge | 4.5-5.5 m             |
| Grand Hall width               | 26-34 m               |
| Grand Hall depth               | 32-45 m               |
| Grand Hall height              | 9-12 m                |
| Initial camera height          | 1.6-1.8 m             |

Adjust dimensions to achieve coherent spatial geometry and concept
composition. Do not optimize dimensions in isolation.

## D. Deferred decisions

- Final identity, ordering and design of the three signature exhibits.
- Whether and how to integrate the existing Stratified Alignment.
- Final materials, lighting production and photometric targets.
- Gallery capacity, ordering, overflow and future expansion strategy.
- Extended project-information interaction.
- CMS implementation details and publishing workflows.
- Final portrait texture, frame detailing and personal editorial copy.
- Production release and Git integration (prepared in Phase 06, D52–D53;
  integration and deployment still need the owner's separate authorization).

## E. Change control

An implementation decision may resolve geometry, technical feasibility
or ordinary layout details within the approved direction.

It must not silently replace an owner-approved creative decision.

Record material implementation assumptions in the final report.
Request owner input only for a genuine design conflict or blocker.

Do not create additional phases automatically.

The five SVG drawings are reconstructed conceptual schematics.
They are not measured architectural drawings or newly approved designs.

## F. Owner decisions — Phase 02 targeted visual closure

Date: 2026-12-02. Recorded from the owner's explicit instruction.

| ID  | Decision                                                                                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D17 | Phase 02 artistic acceptance is pending; one focused visual closure task is authorized, not another reconstruction or refinement sequence.                                                                          |
| D18 | Substantially closer fidelity to the seven concepts is required, prioritized: Light Court, Threshold, Grand Hall; Gallery Wing and The Maker receive minor refinements only.                                        |
| D19 | Professional external graphical assets are authorized (CC0 preferred; other licenses only if they support commercial use and runtime distribution; no purchases without authorization), with a provenance manifest. |
| D20 | Targeted architectural refinements are authorized where they materially improve concept fidelity.                                                                                                                   |
| D21 | Concept / Cycles / browser three-way comparison is mandatory for the three priority destinations.                                                                                                                   |

## G. Owner decisions — Phase 03 Signature Collection

Date: 2026-12-02. Recorded from the owner's explicit instruction.

| ID  | Decision                                                                                                                                                                                                                                                                                |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D22 | Phase 01 and Phase 02, including the Targeted Visual Closure, are formally owner-accepted.                                                                                                                                                                                              |
| D23 | Phase 03 is authorized as one consolidated task: three signature sculptures designed as a collection and integrated into the Grand Hall.                                                                                                                                                |
| D24 | Positions and projects: A Freight Operations Platform, B Hospitality Brand & Reservation Platform, C Bilingual Logistics Client Portal. The working titles and artistic directions are implementation briefs authorized for exploration and delivery, not final owner-approved artwork. |
| D25 | Static sculptures are preferred; no telescoping mechanisms, simulation or elaborate mechanical validation.                                                                                                                                                                              |
| D26 | Only localized plinth, presentation-light and camera adjustments are allowed; the accepted architecture, Gallery Wing and The Maker are preserved.                                                                                                                                      |
| D27 | Storytelling uses the existing verified bilingual content; no invented metrics, outcomes, architecture or capabilities.                                                                                                                                                                 |

Implementation choices made under D23–D27 are consolidated in
`docs/ARCHITECTURE.md`; the phase record is in the external release archive (D58). The Stratified Alignment
(section D) was inspected; its geometry and mechanism were not restored.

## H. Owner decisions — Phase 04 Dynamic Project Gallery

Date: 2026-12-03. Recorded from the owner's explicit instruction. These
resolve the deferred gallery capacity, ordering, overflow and extended
project-information decisions of section D.

| ID  | Decision                                                                                                                                                                                                                                                                   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D28 | Phase 04 is authorized as one consolidated task within the accepted architecture; the Museum, the Signature Collection and The Maker are preserved.                                                                                                                        |
| D29 | Curated Permanent Gallery: the eight physical bays stay, one assigned project each; content is independent of geometry; administrators will select, replace and reorder. Further projects live in the Archive. No expandable architecture, no visitor-controlled rotation. |
| D30 | Gallery Walk: the default camera travels slowly along the straight corridor, facing The Maker, and never turns toward a painting by itself.                                                                                                                                |
| D31 | Occupied frames and plaques respond to hover, click, touch and keyboard with restrained feedback.                                                                                                                                                                          |
| D32 | Exhibit Focus: the visitor stands before the painting; scrolling waits; Project Details and Back to Gallery; the return restores the exact corridor position and orientation.                                                                                              |
| D33 | Editorial Exhibition Print: one reusable template composed from project data, the image dominant, with HTML equivalents. No manually authored posters.                                                                                                                     |
| D34 | Project Details keep the artwork and the museum: context, challenge, solution and capabilities on the left; stack, architecture, infrastructure and website on the right; a scrolling layout on phones. No invented facts.                                                 |
| D35 | Database Supabase PostgreSQL and media provider ImageKit are configured by the owner. Phase 04 prepares a provider-independent contract; live integration, administration and publishing are Phase 05. No remote writes, migrations or seeds.                              |
| D36 | The public Museum stays usable without database or ImageKit connectivity during Phase 04.                                                                                                                                                                                  |

Implementation choices made under D28–D36 are consolidated in
`docs/ARCHITECTURE.md`; the phase record is in the external release archive (D58).

## I. Owner decisions — Phase 05 Museum Management Platform

Date: 2026-12-03. Recorded from the owner's explicit instruction.

| ID  | Decision                                                                                                                                                                                                                                                                                                  |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D37 | Phase 04 is accepted (direct browser verification, 6/6 pass). Phase 05 is authorized as one consolidated task; museum-wide content management is approved. The accepted architecture, sculptures, materials, lighting, camera choreography and Gallery interactions are preserved.                        |
| D38 | Infrastructure: the owner's Supabase PostgreSQL and ImageKit; Drizzle ORM, Drizzle Kit, Better Auth and Zod. No paid services, no silent provider switch.                                                                                                                                                 |
| D39 | One owner-administrator, no public registration, private provisioning without hard-coded credentials, TOTP enrolment and recovery, server-side authentication, authorization, validation, session security and rate limiting; Supabase's Data API exposes no private content.                             |
| D40 | Lightweight draft and published release workflow: drafts never change the published version; publishing validates both languages and media; unpublishing removes public visibility and gallery placements consistently; caches are invalidated after publication; stale fixtures never resurrect content. |
| D41 | Gallery Curator on the actual eight bays: assignment, replacement, removal, reordering and empty bays; no duplicates; unpublished projects never public; atomic changes; other projects stay in the Archive.                                                                                              |
| D42 | Structured editorial content for the Light Court, Threshold, Grand Hall, Gallery Wing and The Maker. No page builder or 3D scene editor; architecture and visual identity stay source-controlled.                                                                                                         |
| D43 | The owner-supplied portrait (`owner-assets/the-maker-portrait.webp`) is owner-authorized: imported into ImageKit, shown whole in the golden frame under the five spotlights, replaceable through the workspace; the original is preserved and never regenerated, retouched, distorted or cropped.         |
| D44 | Non-destructive schema creation, controlled initial imports and isolated, uniquely namespaced integration-test writes are authorized. Destructive migrations, overwriting remote content and operations with material data-loss risk need explicit owner authorization. No database reset.                |

Implementation choices made under D37–D44 are consolidated in
`docs/ARCHITECTURE.md`; the phase implementation record is in the external
release archive (D58).

## J. Owner decisions — Phase 06 Final Experience & Production Release

Date: 2026-12-03. Recorded from the owner's explicit instruction. Phases
01–05 are owner-accepted; Phase 06 is the final development phase, not
another architectural reconstruction. Target: a release candidate; owner
acceptance, repository integration and live deployment follow separately.

| ID  | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D45 | Phase 06 is authorized as one coherent phase. The accepted architecture, geometry, sculptures, materials, lighting, Gallery Wing behaviour, Maker portrait, bilingual content, CMS, database, media security and authentication policies are preserved; existing systems are reused.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| D46 | **The Museum Awakens.** A light loading composition in the initial HTML and critical CSS, independent of WebGL: dark basalt, warm bronze light, the existing typography and BILLY branding, and architectural linework derived from the approved Light Court facade. Sequence Darkness → First Light → Architectural Awakening → Grand Reveal, revealed only on genuine critical asset readiness and a rendered first frame; adaptive duration (about 2–3 s when compatible with readiness), faster cached visits, session-aware replay, reduced motion, accessible status, bounded failure with Retry and direct Archive access. No second WebGL scene, heavy video, fake progress or autoplay audio.                                                                                                                                                                                               |
| D47 | **Directed Cinematic Journey.** The existing guided camera is refined, not replaced: easing, orientation, acceleration, interruption and chapter pacing. Light Court composed arrival and intentional entry; Threshold continuous passage; Grand Hall reveal of all three works, then deliberate exhibit focus; Gallery Wing slow axial walk, explicit selection, frontal focus and exact return; The Maker composed portrait reveal. Camera and content transitions are synchronized; visitor control, keyboard, touch, responsive framing and reduced motion are kept. No free roaming, forced scrolling or orbit systems.                                                                                                                                                                                                                                                                         |
| D48 | **Quiet Luxury Editorial.** Existing fonts kept; stronger bilingual hierarchy; chapter labels, titles, descriptions and actions settle with the camera; light motion tokens (restrained opacity, small translations, bronze and ivory accents); better chapter directory discoverability, artwork feedback, detail panels and return transitions; touch equivalents for hover. No kinetic type, custom cursors or new dependencies.                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| D49 | **Brand foundations.** Identity _Independent Developer & Technical Consultant_; tagline _Worlds, built with purpose._; positioning _Business-minded. Design-conscious. Engineering-driven._; hero _I design and build digital products where business strategy, engineering and exceptional experiences converge._; pillars _Designed with intent. Engineered with precision. Built for real value._; Maker statement _I don't just build interfaces. I build the systems behind them._; philosophy _Complexity must earn its place._; supporting statement _Good design attracts. Good engineering earns trust._; primary CTA _Discuss a project_. Six capabilities: Creative Development, Full-stack Engineering, Software Architecture, Business Process Engineering, Security & Infrastructure, AI-assisted Engineering, presenting the owner's marketing background and engineering experience. |
| D50 | Project storytelling follows Context, Challenge, Solution, Engineering, Outcome and Evidence, using only established facts, existing evidence and confirmed contact channels. Mutable content stays in the CMS; changes are prepared as drafts for owner review, never silently overwritten or published. Further projects and case studies follow after release and are not blockers.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| D51 | **Professional production standard.** Measured before/after performance; prioritized Light Court assets; compatibility, accessibility, WebGL failure and context-loss recovery; preserved security policies (single owner, TOTP, 30 min idle, 12 h absolute, 5 min step-up, protected drafts, media authorization, append-only audit); least-privilege runtime database permissions prepared and verified in isolation; isolated backup/restore rehearsal; complete bilingual discoverability; verified failure behaviour. Analytics optional.                                                                                                                                                                                                                                                                                                                                                       |
| D52 | **Lean release on Netlify Free** with its default HTTPS subdomain, the existing Supabase PostgreSQL and ImageKit, at no additional hosting cost. Cloudflare Workers Free only as a demonstrated-necessary contingency. A material change to an existing functional contract is documented with options for owner approval. No paid services, no remote deployment in this phase.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| D53 | Repository preparation distinguishes runtime source and assets, essential documentation and historical artifacts; nothing is deleted, staged, committed, merged, pushed, tagged or deployed during the phase. Work stops for owner acceptance before repository integration and live deployment.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

Implementation choices made under D45–D53 are consolidated in
`docs/ARCHITECTURE.md`; the phase implementation record is in the external
release archive (D58).

## K. Owner decisions — release (Phase 06 accepted)

Date: 2026-12-04. Recorded from the owner's explicit instruction.

| ID  | Decision                                                                                                                                                                                                                                                   |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D54 | Phase 06 is **accepted** by the owner. Feature development is complete; the accepted museum (Phases 01–06) is the release.                                                                                                                                 |
| D55 | Hosting: Netlify Free on its default HTTPS subdomain.                                                                                                                                                                                                      |
| D56 | Media uploads are limited to 4 MiB in production (`BILLY_UPLOAD_MAX_MIB=4`).                                                                                                                                                                               |
| D57 | The application keeps connecting as `postgres` for the release (an accepted trade-off). The tested least-privilege role (`lib/db/runtime-role.ts`) stays in the repository for later adoption; live roles and permissions are not changed.                 |
| D58 | "Product over process": Git holds the production application, the current design sources and essential documentation only. Large binary sources and the development history are archived outside Git (verified archive with SHA-256 manifest). No Git LFS. |
| D59 | The whole accepted museum — every reconstruction phase and Phase 06 — is integrated into `main`, through a separately authorized integration task.                                                                                                         |
| D60 | Search indexing stays off (`BILLY_INDEXING` unset) during the first live verification and is switched on after production acceptance.                                                                                                                      |
| D61 | Workspace cleanup and the comprehensive case study wait until production acceptance and a separate authorization.                                                                                                                                          |
