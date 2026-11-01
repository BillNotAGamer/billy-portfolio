# Phase 1.0 Creative QA Evidence

## Review status

**PASS for owner review.** This is evidence for a local creative prototype, not a claim of production readiness, complete WCAG conformance, or independent award-level assessment.

## Test conditions

- Date: 2026-11-02 (Asia/Bangkok)
- Browser: installed stable Google Chrome, automated through Playwright 1.64.1
- Application mode: `next build` followed by `next start`
- Desktop capture viewport: 1440 × 1000 CSS px
- Mobile capture viewport: 375 × 812 CSS px
- Additional automated reflow widths: 320, 768, 1024, and 1920 CSS px
- Screenshot source: rendered browser pages only; no design mockups or fabricated product captures

## Curated screenshot inventory

All evidence is stored in `docs/phase-1/evidence/`.

| File                           | Evidence                                                           |
| ------------------------------ | ------------------------------------------------------------------ |
| `01-en-desktop-hero-1440.png`  | English editorial hero, navigation, spatial motif, primary actions |
| `02-vi-desktop-hero-1440.png`  | Vietnamese hero and diacritic rendering at desktop width           |
| `03-en-mobile-hero-375.png`    | English mobile composition and primary CTA                         |
| `04-vi-mobile-hero-375.png`    | Vietnamese mobile composition, reflow, and CTA fit                 |
| `05-selected-work-desktop.png` | Three intentionally differentiated project treatments              |
| `06-proof-experience.png`      | Default Experience mode and complete proof composition             |
| `07-proof-system.png`          | System mode recomposition and system-focused field                 |
| `08-proof-evidence.png`        | Evidence mode recomposition and trust boundary emphasis            |
| `09-spatial-proof-field.png`   | Explicit Trust layer state in the spatial field                    |
| `10-workflow-trace.png`        | Freight case-study workflow trace at its default stage             |
| `11-reduced-motion-proof.png`  | Proof composition with reduced-motion preference active            |

## Interaction evidence

### Advanced Proof Mode

- Uses a native single-select radio group with Experience selected by default.
- All three arguments remain in the document and visual composition; mode changes alter hierarchy, order, active scale, connector emphasis, and field color/depth.
- Standard radio keyboard behavior was tested: focus plus Arrow Right changes System to Evidence.
- Selected state is communicated by structure, fill, text, and native checked state—not color alone.

### Spatial Proof Field

- SVG/CSS 2.5D planes represent Interface, Workflow, Data, and Trust.
- Four visible buttons work through click, focus, and Enter without hover.
- The current layer updates an adjacent live text explanation.
- An explicit caption identifies the field as a conceptual explanation, not a production architecture diagram.
- Essential meaning is available in text and does not depend on SVG perception.

### Cinematic Workflow Trace

- Five stages are selectable with visible active state: job record, shipping details, charge records, role visibility, and reporting readiness.
- Stage selection changes connector progress, counter, headline, and explanation.
- Mobile becomes a vertical timeline; no horizontal scroll or pinned sequence is required.
- The page visibly states: “Illustrative system model; sequence requires owner validation.”

## Responsive and localization review

- Automated overflow assertions passed for both English and Vietnamese at 320, 375, 768, 1024, 1440, and 1920 CSS px.
- Vietnamese hero copy was reviewed in both desktop and mobile evidence. Diacritics render without clipping.
- The 375px composition preserves the hero identity, spatial motif, value statement, and complete primary CTA.
- The responsive navigation uses a native `details`/`summary` disclosure; a 375px Playwright flow opened it and reached the work index.
- No essential information requires hover.

## Accessibility evidence

- Axe 4.14 scanned `/en`, `/vi`, `/en/work`, and `/en/work/freight-operations` against WCAG 2 A/AA and WCAG 2.1 A/AA tags.
- Final result: zero serious or critical automated violations.
- An initial scan found insufficient vermilion/cobalt contrast and a logo accessible-name mismatch. The editorial red was darkened, dark-field annotations gained light text, selected proof indices receive a surface-aware color, and the redundant logo `aria-label` was removed.
- Proof and workflow controls passed click and keyboard checks.
- Visible focus styling, skip navigation, semantic landmarks, one page `h1`, heading hierarchy, and touch-sized controls are implemented.
- With JavaScript disabled, identity, work content, Proof Mode explanation, case-study identity, and workflow narrative remain present.
- Reduced-motion emulation produced an effective transition duration at or below 0.01 seconds.
- Automated results do not establish complete WCAG 2.2 AA conformance; assistive-technology review remains future work.

## Visual review pass 1

Observed weaknesses:

1. Development screenshots contained Next.js toolbar/compilation artifacts.
2. The inactive Proof Mode argument grid stretched to the spatial panel height, producing an unintentional empty block.
3. A fixed skip link appeared inside element-level captures after navigation/focus changes.
4. The original vermilion missed AA contrast on paper and contact surfaces.
5. The 375px Vietnamese hero clipped the bottom edge of the primary action.

Refinements:

- Moved curated capture to the production server.
- Allowed the argument grid to size to its content.
- Made the skip link absolute and reveal only on keyboard-visible focus.
- Rebalanced accent colors by surface while retaining the red/cobalt/evidence palette.
- Tightened mobile display type and spatial-field footprint.

## Visual review pass 2

Observed result:

- Desktop hero has a clear identity hierarchy, purposeful asymmetry, and a technical motif that supports rather than replaces the message.
- Selected Work avoids repeated cards: the flagship is direct, hospitality is offset into a tinted field, and the bilingual portal uses a heavier technical typographic treatment.
- Proof Mode reads as the visual center of the system and no longer contains a dead block.
- The Spatial Proof Field is legible as layered relationships instead of a decorative node cloud.
- Workflow Trace has a distinct cobalt cinematic field while preserving free page navigation.
- Vietnamese line breaks remain more vertically demanding than English but feel intentionally composed at tested widths.
- The mobile hero now shows the complete primary action within the 812px evidence viewport.

## Remaining creative weaknesses

- The prototype relies on authored diagrams rather than permissioned project media; this is honest but limits empirical visual proof.
- English and Vietnamese share one composition system. Future art direction may tune individual long-form case-study layouts further by locale.
- Motion is intentionally restrained and mostly state-based; future owner review should determine whether one additional signature transition adds value without weakening performance or accessibility.
- No independent creative jury or real-user study has assessed the work, so no “award-winning” or equivalent quality claim is made.
