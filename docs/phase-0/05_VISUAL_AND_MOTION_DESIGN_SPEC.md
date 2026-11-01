# Visual and Motion Design Specification

**Direction:** Margin / Method — proposed, awaiting owner approval  
**Maturity:** Pre-implementation hypothesis; values require prototyping, contrast checks, font testing, and owner review.

## 1. Design-language thesis

The portfolio should feel like an independent technical journal assembled with the discipline of a product system. Editorial scale supplies emotion; annotations, diagrams, captions, and provenance supply credibility. The system is warm and human enough for business readers, precise enough for technical readers, and compositionally bold enough to demonstrate creative frontend judgment.

The visual language must not imitate newspapers literally or use “paper” as nostalgic decoration. It uses editorial behaviors—hierarchy, pacing, marginalia, sequencing, captioning, and intentional asymmetry—to organize evidence.

## 2. Typography

### 2.1 Type roles

| Role | Philosophy | Candidate category |
|---|---|---|
| Display | Literary authority with expressive proportions; excellent Vietnamese diacritics | Open-licensed editorial serif with verified Vietnamese subset, e.g. Newsreader or Noto Serif Display as prototype candidates |
| Body/UI | Neutral, warm, highly readable, robust at small sizes | Open-licensed Vietnamese-capable humanist sans, e.g. Be Vietnam Pro or Noto Sans as candidates |
| Data/index | Compact rhythm for numbers, labels, provenance codes | Same sans in tabular/uppercase styling; avoid adding a third font unless testing proves value |

Candidates are not final selections. Before adoption, verify license, Vietnamese glyphs/diacritics, italic/bold availability, variable-font behavior, file size, fallback metrics, and rendering on Windows/Android/iOS.

### 2.2 Hierarchy

- **Display XL / cover:** editorial statement; 1–3 lines preferred; never a paragraph.
- **H1:** page/project identity; one per page.
- **H2:** narrative chapters with visible section number or running head.
- **H3:** decisions, workflow stages, and capability groups.
- **Body lead:** concise proposition or chapter introduction.
- **Body:** 60–75 characters per line on reading pages; 45–65 on annotated spreads.
- **Caption:** media/evidence explanation; must remain readable, not decorative microtype.
- **Label:** uppercase or small caps only for short stable tokens; Vietnamese labels must be reviewed for tone and readability.

### 2.3 Responsive scaling hypothesis

Use fluid steps with bounded `clamp()` behavior in implementation. Initial design targets, not code:

| Token | Narrow | Wide | Suggested use |
|---|---:|---:|---|
| Display XL | 48 px | 124 px | Home cover statement |
| Display L | 40 px | 88 px | Project hero/title |
| H1/H2 | 32 px | 64 px | Major chapters |
| H3 | 24 px | 36 px | Decisions/capabilities |
| Lead | 20 px | 28 px | Introductory narrative |
| Body | 17 px | 20 px | Long-form reading |
| Caption/label | 13–14 px | 15–16 px | Evidence metadata; never below 12 px CSS |

Line height tightens only on display sizes. Body target: roughly 1.5–1.65; captions: 1.35–1.5. Test Vietnamese accents for clipping at every line-height.

### 2.4 Editorial composition rules

- Text may overlap rules or colored fields, never other text or evidence media.
- Rotated essential text is prohibited; decorative indices may rotate only when duplicate readable text exists.
- Widows/orphans are tuned where possible but never through hardcoded text splitting that breaks localization.
- Manual line breaks are locale-specific content, not shared markup assumptions.
- Italics are for voice/term distinction, not entire body paragraphs.
- Underlines remain reserved for links or clearly differentiated editorial marks.

### 2.5 Readability boundaries

- No body copy over animated/video imagery.
- No low-opacity body text on paper tones.
- No justified long-form copy.
- No more than two font families at launch.
- No per-character scrambling of Vietnamese or important headings.
- Font loading must not make content invisible; fallback stack is designed, not accidental.

## 3. Color and materials

### 3.1 Palette hypothesis

| Token | Proposed value | Role |
|---|---|---|
| Paper 0 | `#F3EFE4` | Primary warm background |
| Paper 1 | `#E7E0D2` | Secondary field / code blocks |
| Ink 0 | `#151411` | Primary foreground |
| Ink 1 | `#4D4A43` | Secondary text after contrast validation |
| Vermilion | `#E8472E` | Editorial action, active annotation, focus companion |
| Cobalt | `#2457D6` | System/link accent |
| Evidence green | `#2E6B4F` | Verified/approved evidence label; never sole indicator |
| Warning amber | `#9A5A00` | Pending/conditional status in internal tooling; public use limited |

Exact values are provisional. Test text/background pairs with actual font weights against WCAG 2.2 AA; do not assume token names imply compliance.

### 3.2 Project accents

- Go Freight: copper/rust plus cobalt signal.
- Champong: deep restaurant red plus warm cream.
- Customer Portal: cobalt plus cool aqua.

Project accents decorate and orient; they do not replace global link/focus semantics.

### 3.3 Surface hierarchy

1. **Base paper:** reading surface.
2. **Plate:** full-bleed or ruled project composition.
3. **Evidence frame:** opaque bordered surface with caption/provenance area.
4. **System field:** faint grid/diagram layer behind, never reducing text contrast.
5. **Action mark:** vermilion or cobalt rule/block indicating interactivity.

Avoid rounded translucent cards as the default component. Corners should be mostly square or lightly softened (2–6 px) to preserve editorial character. Shadows are rare; separation usually comes from rules, color fields, and spacing.

### 3.4 Optional dimensional material

If a System Atlas enhancement is approved, use untextured matte planes, ink-like lines, and subtle depth. No chrome, glass orb, particle cloud, or glowing node network. Static SVG is the canonical composition; 3D is a progressive spatial interpretation.

## 4. Layout system

### 4.1 Container philosophy

- Reading content uses a bounded measure, but editorial plates may reach viewport edges.
- Global side insets are fluid and never lower than practical touch/readability margins.
- A content max-width prevents ultra-wide screens from scattering related information.
- Full-bleed media retains an internal caption alignment to the main grid.

### 4.2 Responsive grid

| Range | Grid hypothesis | Behavior |
|---|---|---|
| Wide desktop ≥ 1440 | 14 columns + outer margins | Main narrative 8–9 cols, evidence margin 3 cols, remaining gutters/offset |
| Desktop 1024–1439 | 12 columns | Margin compresses; annotations may move to 3–4-column side rail |
| Tablet 768–1023 | 8 columns | Side rail becomes alternating full-width annotation blocks |
| Mobile < 768 | 4 columns | Strict reading order; all notes inline; no essential overlap |

Breakpoints follow content stress, not device brands. Vietnamese worst-case text, browser zoom, and 320 px width must inform final values.

### 4.3 Rhythm and density

- Home alternates dense evidence spreads with generous “page breaks.”
- Case studies use chapter bands with consistent top/bottom rhythm.
- Dense diagrams never sit beside dense prose at mobile widths.
- A spacing scale should support fine caption spacing and large editorial pauses; do not use arbitrary per-page values.
- Sections need no decorative container if hierarchy already distinguishes them.

### 4.4 Overflow policy

- No horizontal page overflow at 320 CSS px.
- Long Vietnamese/technical strings wrap; URLs may use controlled break opportunities.
- Tables become semantic stacked records or scroll within a labeled region only when true comparison requires columns.
- Display words do not use viewport-width sizing without upper/lower bounds.
- Media reserves dimensions/aspect ratio before load.

## 5. Interaction vocabulary

### 5.1 Navigation

- Default: ink text with visible target area.
- Hover: short underline/rule extension and optional label shift ≤ 4 px.
- Focus-visible: 2–3 px high-contrast outline with offset; never suppressed by hover styling.
- Active route: text + index/marker, not color alone.
- Mobile menu: ordinary dialog/disclosure behavior, close control, focus containment only while open, Escape support, body-scroll policy tested.

### 5.2 CTAs

- Primary: solid ink or vermilion field with explicit verb.
- Secondary: text link with arrow/rule; not a hollow pill clone.
- CTA movement is minimal; magnetic cursor effects are not recommended.
- Disabled controls are avoided for navigation. Form submit communicates reason if disabled or remains enabled and validates clearly.

### 5.3 Project entries

- The heading/title is a normal link.
- Media may link to the same route only if duplicate interactive targets are handled accessibly.
- Hover/focus reveals a decision annotation; base proposition remains visible.
- Touch uses direct visible content; no “first tap reveals, second tap navigates” ambiguity.

### 5.4 Proof Mode

- Control visually resembles an editorial index, not a novelty switch.
- Selected state uses text, shape/rule, and color.
- Mode changes emphasis tokens (`--proof-opacity`, annotation ordering, highlighted links) but does not remove content from accessibility tree without a justified panel model.
- A mode description appears next to the control and updates without noisy announcements.
- Default is Experience on public landing, with all essential System/Evidence summaries still present.

### 5.5 Media transitions

- Approved screenshots reveal with a single mask or opacity transition.
- Editorial illustrations use a distinct frame and do not morph into screenshots.
- Video never autoplays with sound. Meaningful video includes caption/transcript strategy and a poster.
- Crossfades do not conceal changes longer than 300–450 ms.

### 5.6 Scroll states

- Scroll drives section awareness, not mandatory progress through a fake app.
- Sticky elements are limited to navigation, mode control, or a short workflow map and must not reduce the mobile reading viewport excessively.
- Pinned sections require a demonstrable explanatory benefit and an immediate static alternative.
- Native scroll remains the default; Lenis is not assumed.

### 5.7 Forms and system states

**Fields:** persistent visible label, optional hint, clear required markers, generous hit area, browser autocomplete.

**Focus:** border/outline and optional background shift; no floating-label animation that obscures content.

**Errors:** summary at top after submit plus field-level message; retain input; associate programmatically; do not rely on red.

**Submitting:** button copy changes and progress is announced; prevent duplicate sends server-side.

**Success:** concise confirmation and expected next step; focus moves to message region when appropriate.

**Empty states:** explain why evidence/media is absent internally; public pages omit empty galleries rather than showing fake placeholders.

**404/error:** retain global navigation, locale, contact, and suggested work; creative treatment never hides recovery.

## 6. Motion system

### 6.1 Motion principles

1. **Editorial:** motion behaves like typesetting, page assembly, and annotation—not a physics demo.
2. **Causal:** connectors, highlights, and traces show relationships or state changes.
3. **Hierarchical:** primary chapter transitions receive the most motion; repeated cards receive less.
4. **Interruptible:** navigation and user input take priority; no queued cinematic sequence.
5. **Equivalent:** reduced motion preserves state, order, and emphasis.

### 6.2 Timing hypotheses

| Tier | Duration | Use |
|---|---:|---|
| Immediate | 80–150 ms | Hover/focus color/rule response |
| Interface | 180–300 ms | Mode state, disclosure, small annotation change |
| Editorial | 400–700 ms | Section/plate entrance, media reveal |
| Narrative | 700–1100 ms | One-time chapter transition or Workflow Trace connection |

Avoid long entrance delays and serial cascades. Duration shortens on mobile and whenever several elements change together.

### 6.3 Entrance motion

- Render meaningful content visible in server HTML.
- Enhance with opacity + small block translation (8–20 px) or rule growth.
- Group by semantic block, not every word/card.
- Do not replay on minor scroll reversals.

### 6.4 Scroll-linked motion

- Intersection-based discrete states are preferred to continuous scrub.
- A connector may draw as its related explanation enters.
- Sticky chapter index may update active state.
- No global scale/tilt tied to every scroll pixel.
- If ScrollTrigger is chosen later, each trigger needs scoped ownership and cleanup; native CSS/intersection approaches remain the baseline candidate.

### 6.5 Interaction transitions

- Proof Mode: color, annotation weight, and modest reflow; avoid flipping the whole page.
- Workflow Trace: line/marker advances to the chosen discrete step; prose update is immediate/readable.
- Locale change: route transition may crossfade the main region only after destination content exists; no letter-morphing between languages.
- Project links: outgoing plate may provide a shared visual cue, but navigation cannot wait on animation completion.

### 6.6 Page transitions

- Optional 250–500 ms editorial wipe/rule if compatible with routing, history, focus, and reduced motion.
- Destination `h1` and content must not remain invisible awaiting animation.
- Back navigation should restore context rather than replay a full intro.
- Reduced motion and slow-device modes use immediate navigation or a short opacity transition.

### 6.7 Text choreography

- Animate blocks/lines only when segmentation is stable and accessible.
- Screen readers receive unsplit semantic text.
- Vietnamese grapheme clusters must never be divided incorrectly.
- Kinetic display type appears at most in hero, project chapter transition, and one closing statement.
- Marquees are not recommended; they are overused and complicate reading.

### 6.8 Depth and optional 3D

- CSS depth: overlapping paper plates, subtle scale hierarchy, and shadowless occlusion.
- Parallax: ≤ 12–24 px, pointer/scroll optional, disabled on touch/reduced motion.
- 3D System Atlas only after static SVG prototype proves conceptual value.
- WebGL canvas pauses offscreen, renders on demand, disposes resources, and never owns essential text/links.

### 6.9 Reduced-motion equivalence

Honor `prefers-reduced-motion: reduce` as a default policy:

- remove parallax, lateral travel, camera motion, scale zooms, continuous loops, and text splitting;
- use immediate final states or short opacity/color transitions;
- show all Workflow Trace steps as a numbered static sequence;
- replace page wipe with direct navigation;
- keep progress, selected state, and relationships visible;
- provide pause controls for any optional motion that continues longer than a brief transition.

## 7. Localization design tests

Before visual lock, test at minimum:

- hero and each project title in EN/VI at 320, 375, 768, 1024, 1440, and 1920 CSS px;
- 200% browser zoom and text-only zoom where supported;
- Vietnamese diacritics in every weight/style;
- longest navigation, service, form error, and CTA strings;
- Proof Mode labels and Workflow Trace annotations;
- mixed Latin/technical terms in Vietnamese;
- line-breaking without `overflow-wrap` artifacts;
- font fallback before custom font load.

## 8. Visual acceptance criteria

- The home and all three case studies feel authored, not like one template with swapped accent colors.
- The design remains recognizably Margin / Method without paper texture or animation.
- Body and captions remain comfortable on mobile and at 200% zoom.
- Evidence types are visually unambiguous.
- Focus is as deliberately designed as hover.
- EN and VI compositions each feel intentional.
- The motion system has fewer, stronger moments rather than ubiquitous reveal effects.
- No visual device implies a project artifact is real when it is illustrative.

