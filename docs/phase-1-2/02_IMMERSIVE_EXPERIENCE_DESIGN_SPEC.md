# Immersive experience design specification

## Concepts considered

### Operational Cross-Section — selected

This treatment extends System Folio's Experience / System / Evidence grammar into the flagship Freight Operations case study. Four abstract planes—Interface, Workflow, Records, and Trust—change emphasis as a reviewer selects a lens. The composition explains responsibility and system relationships without reproducing a confidential screen, schema, or event trace.

It was selected because it is specific to Billy's documented full-stack freight work, creates spatial depth with ordinary HTML/CSS/SVG, and strengthens the existing editorial identity without adding a second visual language.

### Causal Folio — not selected

This alternative arranged interface action, rule, record, and outcome on a linear causal path. It was credible but too close to the accepted Workflow Trace and to the sequential studies needed for the supporting projects. Selecting it would have reduced differentiation across the portfolio.

## Signature behavior

- A native radio group exposes Experience, System, and Evidence.
- All arguments stay in the DOM and remain readable; selection changes hierarchy, not availability.
- Rapid and reverse selection resolves to the final input without stale state.
- Keyboard arrow behavior is provided by native radios; touch targets do not depend on hover.
- The design uses one dominant cross-section rather than ambient page-wide animation.
- Conceptual status is stated directly below the visual.

Normal motion uses a restrained 820 ms plane/path transition, 180 ms supporting properties, and a 520 ms argument transform. Reduced motion computes to `0.00001s` for these authored effects. Selected colors and backgrounds snap rather than crossfade, preventing transient contrast failures.

## Supporting project treatments

Hospitality uses a warm, split guest/staff composition and a three-state intent → business rule → operational outcome study. The bilingual client portal uses a cobalt proportional plate and a four-state request → interface → API boundary → localized output study. These are deliberately sequential and supporting; they do not compete with the flagship cross-section.

No GSAP, smooth-scroll library, WebGL, 3D engine, image-generation dependency, or continuous animation was added. Incremental dependency and runtime cost is zero packages.
