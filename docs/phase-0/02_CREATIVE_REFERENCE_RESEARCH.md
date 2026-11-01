# Creative Reference Research

**Research date:** 2026-11-01  
**Coverage:** 8 differentiated websites/experiences  
**Method:** public pages, indexed page content, Awwwards listing data, and official technical disclosures. No copyrighted assets or source code were downloaded.

## 1. Method and observation labels

- **Observed:** directly supported by accessible page content or explicit site controls/text.
- **Verified metadata:** stated by the site owner, official page, or Awwwards listing.
- **Inference:** interpretation from available structure, indexed descriptions, alt text, or award metadata; not claimed as hands-on interaction.
- **Unavailable:** the crawler could not execute or inspect the interaction. No interaction claim is made.

The requested Awwwards page for 0110 Studio repeatedly timed out. Its official site was accessible, and the Awwwards URL remains recorded as the requested reference. Aristide Benoist, Active Theory, and Studio Freight returned JavaScript shells or very limited static content; their motion analysis is therefore conservative and marked as inference. The exercise is comparative design research, not a technical audit, accessibility conformance test, or performance benchmark.

## 2. Reference set at a glance

| # | Reference | Type | Evidence access |
|---:|---|---|---|
| 1 | [Stefan Vitasović — Portfolio25](https://stefanvitasovic.dev/) / [Awwwards listing](https://www.awwwards.com/sites/stefan-vitasovic-portfolio25) | Creative-developer portfolio | Official page and rich Awwwards metadata accessible |
| 2 | [0110 Studio](https://www.0110studio.ca/) / [requested Awwwards listing](https://www.awwwards.com/sites/0110-studio-portfolio-web) | Multidisciplinary studio portfolio | Official site accessible; Awwwards listing timed out |
| 3 | [Bruno Simon](https://bruno-simon.com/) | Game-like 3D developer portfolio | Official page and owner-authored technical disclosure accessible |
| 4 | [Aristide Benoist](https://aristidebenoist.com/) | Motion/development portfolio | Indexed content accessible; live page requires JavaScript |
| 5 | [Active Theory v5](https://v5.activetheory.net/) | Interactive production studio | Official positioning accessible; detailed live experience not crawler-visible |
| 6 | [Studio Freight](https://studiofreight.com/) | Brand/experience studio portfolio | Official case-study/info content accessible; home interaction requires JavaScript |
| 7 | [Immersive Garden](https://immersive-g.com/) | Immersive digital studio | Official portfolio and project summaries accessible |
| 8 | [Locomotive](https://locomotive.ca/en) | Digital-first design agency | Official bilingual site content and project architecture accessible |

The [Awwwards platform](https://www.awwwards.com/) was also used as a discovery/metadata source, not as a creative concept to imitate.

## 3. Detailed analyses

### 3.1 Stefan Vitasović — Portfolio25

**Verified type and purpose.** A personal portfolio for a design-driven creative developer focused on motion and interactivity. The Awwwards listing records Site of the Day (20 September 2025), Next.js, WebGL, motion, filters/effects, transitions, and unusual navigation. The official page states the role, location, experience, current position, availability, and contact immediately.

**Art direction and typography.** **Observed:** the accessible text repeats name and role many times, suggesting typography used as visual material rather than a single conventional heading. The Awwwards listing records a single blue palette (`#066bbd`). **Inference:** repetition, monochrome color discipline, and minimal factual copy likely create an identity-led, kinetic field.

**Layout and composition.** **Observed:** Intro, Projects, and About are the primary destinations; professional identity and availability remain compact. **Inference:** the portfolio prioritizes a few authored scenes instead of a long service-marketing page.

**Interaction and motion.** **Verified metadata:** loading intro, project navigation, project singles, filters/effects, transitions, WebGL, and motion. Detailed timing and input behavior were not interactively tested.

**Storytelling.** The story is “creative developer as author”: minimal biography plus work as the main proof. It communicates specialization with economy.

**Technical characteristics.** Next.js and WebGL are listed by Awwwards; the listing’s developer score shows strong animation/WPO and weaker accessibility relative to its other categories. This is a useful reminder that award-level motion does not automatically mean strong accessibility.

**Originality.** Typographic repetition and a highly constrained palette create recognition without needing a generic dark-tech surface.

**Usability strengths.** Clear professional identity, small navigation set, direct availability/contact, and explicit mobile-layout consideration in the Awwwards highlights.

**Potential concerns.** Unusual navigation and loading treatment can delay task completion; a single-color system and heavy effects can make states ambiguous. The Awwwards accessibility subscore is evidence to investigate, not proof of a particular defect.

**Transferable principle.** A portfolio can feel expansive while its factual IA remains very small. Concentrate invention in transitions and composition, not in the number of destinations.

**Do not copy.** Repeated-name composition, blue monochrome, exact intro, navigation behavior, or WebGL treatments.

### 3.2 0110 Studio

**Verified type and purpose.** A studio offering web design/development, 3D/animation, and brand/campaign work. The official page frames the promise as bringing an idea and building websites, 3D worlds, motion, or brands.

**Art direction and typography.** **Observed:** binary-like numeric project indices (`0001`, `0010`, `0110`) turn the studio name into a classification system. Service blocks pair plain commercial descriptions with reels and intentionally encoded decorative strings. **Inference:** this mixes computational language with a broader motion/brand identity.

**Layout and composition.** **Observed:** hero → three service disciplines → a work field separating digital/physical artifacts → inquiry. Work can be explored by moving toward edges or dragging. Each listed project has a concrete name, date, medium, and image alt description.

**Interaction and motion.** **Observed from instructions:** drag/edge exploration is a signature navigation behavior. Work includes an interactive portfolio described as built with React Three Fiber and GSAP. Exact physics, transitions, and keyboard support were not tested.

**Storytelling.** Breadth is organized by discipline and artifact rather than a chronological agency biography. Numeric coding supplies continuity across heterogeneous work.

**Technical characteristics.** The official page explicitly describes one portfolio as React Three Fiber + GSAP and several projects as Next.js or Webflow work. These are project-specific disclosures, not necessarily the stack of the current site.

**Originality.** A numbering grammar and spatial browsing metaphor make a mixed portfolio feel like one authored catalog.

**Usability strengths.** Clear services, concrete included deliverables, direct inquiry, dated work, and descriptive image alternatives visible to the crawler.

**Potential concerns.** Edge/drag exploration may hide work from keyboard or touch users unless paired with a list. Encoded decorative text can add noise for assistive technologies if not hidden correctly.

**Transferable principle.** A classification grammar can unify projects more convincingly than a generic card grid.

**Do not copy.** Binary identity, edge-drag work field, service-reel layout, numeric indices, or encoded glyph strings.

### 3.3 Bruno Simon

**Verified type and purpose.** A creative-developer portfolio presented as a driveable 3D world. The official site explicitly invites the visitor to drive around and exposes controls for mouse/keyboard, touch, and gamepad.

**Art direction and typography.** **Observed through accessible content:** playful language, a “world” framing, achievements, circuit, whispers, sound, quality control, and secrets create a toy/game identity. Type is supporting UI rather than the main spectacle.

**Layout and composition.** This is spatial rather than page-linear: the environment is the index. An options/controls layer, map behavior, interaction prompts, and behind-the-scenes panel provide conventional UI around the world.

**Interaction and motion.** **Observed:** driving, boost, brake, jump, camera drag, map, respawn, hydraulics, honk, interaction, touch gestures, and gamepad mapping. The visitor’s movement is the narrative mechanism.

**Storytelling.** Biography and projects become places and discoveries. The act of exploring proves the exact creative-development capability being sold.

**Technical characteristics.** Owner-authored disclosure lists Three.js, TSL for WebGL/WebGPU, Rapier physics, Howler.js audio, open source under MIT, and downloadable CC0 music. Quality, renderer, reset, and respawn controls acknowledge operational realities.

**Originality.** The interface is inseparable from the creator’s specialty. The metaphor is not decoration applied to a résumé; it is the product demonstration.

**Usability strengths.** Multiple input mappings, quality control, reset/unstuck actions, and transparent technical disclosure. The conventional panel content means some facts remain readable outside the world.

**Potential concerns.** High initial cognitive and rendering load; visitors with little time may not discover the right project; motion, audio, physics, and continuous rendering are expensive; spatial navigation can be exclusionary. Server-dependent social features can degrade, as the accessible page itself reported an offline server state during research.

**Transferable principle.** The strongest signature interaction directly embodies the practitioner’s specialty and includes recovery controls.

**Do not copy.** Vehicle, game world, achievements, physics playground, secret hunting, control mappings, or scene composition.

### 3.4 Aristide Benoist

**Verified type and purpose.** An independent developer specializing in motion and interaction. Indexed official content presents a numbered archive of 30 projects with completed date, type, role, client, short proposition, and an explore action.

**Art direction and typography.** **Observed in indexed text:** highly typographic project names, uppercase metadata, letter-spaced/segmented words, and black-background descriptions in third-party indexed evidence. **Inference:** type and motion form the primary visual material.

**Layout and composition.** **Observed:** a serial archive makes every project comparable through the same five facts. Client, role, date, and type appear before deeper exploration.

**Interaction and motion.** Live interaction was unavailable because the official page required JavaScript. Specialization and project records support a motion-led reading, but exact transitions are not claimed.

**Storytelling.** Credibility accumulates through a disciplined body of work rather than a long biography. Role labels (“fullstack dev & motion,” “front-end dev & motion”) make technical contribution legible beside famous client names.

**Technical characteristics.** Some projects explicitly name native WebGL. No current-site framework claim is made.

**Originality.** A dense typographic archive makes volume, continuity, and role the identity.

**Usability strengths.** Consistent metadata aids scanning; scope and authorship are unusually explicit.

**Potential concerns.** A JavaScript-only shell harms content continuity for some environments. A long archive can become repetitive and high motion can make comparison tiring.

**Transferable principle.** Repeat a compact evidence schema across projects so creative presentation never obscures role and scope.

**Do not copy.** Project numbering, split-letter typography, black archive aesthetic, or exact metadata layout.

### 3.5 Active Theory v5

**Verified type and purpose.** A creative digital production studio building websites, apps, installations, VR, and AR. The official page states that work is crafted in-house by an integrated design/development team with a specialized toolset emphasizing performance, efficiency, and detail.

**Art direction and typography.** Detailed visual content was unavailable to the crawler. **Inference from positioning and studio history is deliberately excluded from factual analysis.** This reference is retained primarily for its integration of creative ambition and engineering discipline.

**Layout, interaction, motion.** Unavailable in research evidence. No claim is made about navigation or live effects.

**Storytelling.** The key verified story is organizational: disciplines are integrated, not handed off. This supports a “design and engineering as one practice” portfolio position.

**Technical characteristics.** Only the official claim of a specialized in-house toolset and focus on performance/efficiency is recorded; no specific library is inferred.

**Originality.** The lesson is not a visible motif but a credible operational promise: ambitious experiences can be framed as meticulous production, not experimentation detached from delivery.

**Usability strengths / concerns.** Not assessed due access limitation.

**Transferable principle.** Pair every creative proposition with the production principle that makes it viable.

**Do not copy.** Any visual or interaction element attributed to Active Theory without direct observation.

### 3.6 Studio Freight

**Verified type and purpose.** A strategy, design, and technology studio organized around “Moving Missions Forward.” Official pages describe its website as an ecosystem including work, an editorial “Manifest,” principles, and capabilities.

**Art direction and typography.** **Observed:** the home’s accessible shell reduces the identity to one forceful statement. The info page uses principle-led copy and recurring transport/movement language. **Inference:** a verbal system, not just visual styling, carries the brand.

**Layout and composition.** **Observed from accessible pages:** work case study, info/capabilities, and editorial ecosystem form separate depths. The self-case-study narrates why the studio reintroduced itself, then connects brand promise to the site.

**Interaction and motion.** Home interaction required JavaScript and was not observed. No detailed motion claim is made.

**Storytelling.** Strongest lesson: a concept becomes convincing when naming, service language, principles, case-study narrative, and information architecture all reinforce it. “Mission/movement/transport” is a system rather than a hero gimmick.

**Technical characteristics.** The current site stack was not verified. Studio Freight’s public association with Lenis is not used as proof that the current site requires smooth scrolling.

**Originality.** A sustained conceptual vocabulary unifies commercial information with editorial culture.

**Usability strengths.** Clear promise, detailed principles, service breakdown, and long-form self-explanation give buyers substance beyond a showreel.

**Potential concerns.** Metaphor-heavy writing can obscure simple services; a JS-required home can weaken baseline access.

**Transferable principle.** Extend the central metaphor through copy, IA, transitions, and proof labels—then keep literal service language close by.

**Do not copy.** Transport metaphor, “manifest” construct, “moving missions” language, principles, or home statement.

### 3.7 Immersive Garden

**Verified type and purpose.** A digital design/strategy studio presenting web experiences, corporate sites, e-commerce, and destination work for international brands.

**Art direction and typography.** **Observed via page structure and image-rich records:** an aspirational headline is followed immediately by high-profile work with large imagery and concise editorial descriptions. **Inference:** cinematic project imagery supplies most of the visual differentiation while typography remains controlled.

**Layout and composition.** A portfolio river alternates mission statements with project entries. Each entry receives a one-sentence narrative rather than only a category label.

**Interaction and motion.** The copy repeatedly frames projects as journeys, immersive storytelling, and 3D experiences, but the current home’s exact interaction was not tested.

**Storytelling.** Project descriptions lead with experience and cultural idea—poetry, heritage, aviation, time, urban vision—before technology. The technology stays in service of a story world.

**Technical characteristics.** Project types (Web Experience, E-Shop, Corporate, Destination) are verified; specific current-site libraries are not.

**Originality.** High-end presentation arises from project-specific worlds held together by restrained studio framing, not one effect repeated on every project.

**Usability strengths.** Clear “see all projects,” consistent type labels, short summaries, and contact address. The catalog communicates breadth quickly.

**Potential concerns.** Cinematic media can become bandwidth-heavy; luxury tone can suppress concrete role/technical proof; repeated “journey” language may become generic.

**Transferable principle.** Give each case study a distinct narrative atmosphere while retaining one shared evidence scaffold.

**Do not copy.** Luxury cinematic tone, project-image treatment, client-specific worlds, or journey phrasing.

### 3.8 Locomotive

**Verified type and purpose.** A bilingual Montréal digital-first design agency. The official page combines featured work, agency proposition, articles, culture, store, careers, language switch, and contact.

**Art direction and typography.** **Observed:** playful emoji/symbol insertions, repeated progressive phrases (“Digital” → “Digital-First…” and “Based” → full location), and large identity statements create personality inside a conventional IA.

**Layout and composition.** Featured projects lead; a human-centered agency statement follows; then articles, culture, and store create an ecosystem. The work list remains explicit and linked.

**Interaction and motion.** Repeated text in the accessible source suggests progressive text choreography, but timing and motion were not tested. The site links its own scroll product but this does not prove the current site’s implementation.

**Storytelling.** The agency balances polished client proof with eccentric culture. Design and code are framed as expression; people are the differentiator.

**Technical characteristics.** The official site is English/French and exposes conventional navigation and content to the crawler. No framework is asserted.

**Originality.** Personality comes from language, symbols, and tone without removing direct work links.

**Usability strengths.** Prominent work and contact, bilingual switch, conventional destinations, descriptive project links, and broad non-project proof.

**Potential concerns.** Emoji/symbol density can create screen-reader noise; playful age/adult symbols may be brand-specific and commercially inappropriate elsewhere; large animated type may compete with project scanning.

**Transferable principle.** Keep the information architecture conventional enough that a distinctive voice can be playful without creating navigation debt.

**Do not copy.** Emoji language, progressive location phrase, typographic timing, culture architecture, or tone.

## 4. Comparative synthesis

| Reference | Dominant proof mechanism | Best lesson for Billy | Main caution |
|---|---|---|---|
| Stefan Vitasović | Site interaction + tightly edited identity | Small IA can support ambitious presentation | Unusual navigation/accessibility tradeoff |
| 0110 Studio | Classification grammar + spatial catalog | Create a system that unifies heterogeneous evidence | Drag/edge discovery can hide content |
| Bruno Simon | Portfolio as interactive artifact | Signature interaction should embody specialty | High cost and task friction |
| Aristide Benoist | Repeated project metadata | Make role and scope explicit beside spectacle | JS dependence and archive fatigue |
| Active Theory | Integrated craft/production promise | Explain how ambition is made reliable | Limited observable evidence |
| Studio Freight | Concept carried through language and IA | A metaphor must be systemic, not ornamental | Metaphor can obscure literal offer |
| Immersive Garden | Project-specific cinematic worlds | Art-direct each case study inside a shared frame | Media weight and thin technical proof |
| Locomotive | Conventional IA + eccentric voice | Personality need not cost findability | Symbol/motion noise |

## 5. Five principles of outstanding experiential web design

1. **Concept and behavior are inseparable.** The signature action should express what the practitioner does, as Bruno Simon’s navigation embodies interactive-world building.
2. **A stable information spine supports experimentation.** Clear work, about, and contact destinations let motion and composition become adventurous without making the site unknowable.
3. **Restraint creates hierarchy.** One or two exceptional behaviors have more authorship than constant animation on every element.
4. **Project evidence receives its own art direction.** A common narrative scaffold can still let each case study adopt a domain-specific rhythm, palette accent, and diagram language.
5. **Operational controls are part of craft.** Quality settings, fallbacks, recovery, keyboard alternatives, reduced motion, and readable baseline content make an experience feel finished rather than merely impressive.

## 6. Five overused patterns that make creative portfolios generic

1. A dark gradient hero with a chrome/glass 3D object unrelated to the work.
2. The same oversized grotesk headline, horizontal marquee, pill tags, and magnetic cursor used without a concept.
3. Smooth-scroll hijacking and long pinned sections whose only purpose is to reveal ordinary cards.
4. Technology-logo clouds that substitute inventory for engineering decisions.
5. “Selected work” mockups with fictional screens, invented metrics, or vague outcomes such as “increased efficiency” without provenance.

## 7. Five ways to express engineering complexity clearly

1. **Progressive system layers:** begin with a human goal, then reveal interface, workflow, permissions, data, and integration layers on demand.
2. **State-change narratives:** visualize one representative record moving through valid states rather than drawing an unreadable total architecture diagram.
3. **Role lenses:** show what Sales, Accounting, Admin, Staff, or Customer can see and do, with confidential data abstracted.
4. **Decision annotations:** pair a visible feature with the constraint and tradeoff that shaped it (“branch-specific availability → blockout rules → admin control”).
5. **Evidence labels:** visually separate screenshot, verified fact, owner statement, editorial explanation, and illustrative diagram.

## 8. Three distinctive, technically meaningful opportunities

### Opportunity A — Proof Mode

Each project plate has three equivalent views: **Experience**, **System**, and **Evidence**. Selecting a view re-composes the same content: user-facing journey, underlying workflow/architecture, and provenance/role. This is not a hidden tab set; URLs or semantic controls preserve access, and all views remain readable without animation.

### Opportunity B — Workflow Trace

A single anonymized object (jobsheet, reservation, shipment query) progresses through a truthful set of states. Scroll or keyboard step controls illuminate roles, validation, integrations, and decisions. Reduced motion switches to a numbered static sequence.

### Opportunity C — Bilingual Composition Shift

The language switch visibly reflows typographic composition while keeping the user’s place, demonstrating that localization changes design geometry. The change is a short layout transition, not text scrambling; reduced motion updates immediately.

## 9. Research implications for Billy Portfolio

- Do not build a game world or generic 3D monogram; neither explains Billy’s strongest evidence.
- Make role, constraint, decision, and outcome as visually prominent as stack labels.
- Use an editorial evidence system to turn absent screenshots from a temptation to fabricate into a clear acquisition plan.
- Preserve conventional work and contact routes at all times.
- Let one signature interaction—Proof Mode or Workflow Trace—carry the creative demonstration.
- Treat “Awwwards-level” as craft, coherence, and finish, not as an award claim or a visual genre.

## 10. Technical and standards references informing evaluation

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for accessible content and interaction planning.
- [MDN `prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) for motion alternatives.
- [Web Vitals](https://web.dev/articles/vitals) for future field measurement framing.
- [React Three Fiber introduction](https://r3f.docs.pmnd.rs/getting-started/introduction) and [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) for capability/complexity context only; neither is assumed necessary.

