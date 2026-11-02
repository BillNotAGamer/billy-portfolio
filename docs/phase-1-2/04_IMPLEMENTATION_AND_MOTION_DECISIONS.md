# Implementation and motion decisions

## Technical decisions

- Continued with Next.js App Router static generation and the existing locale/slug contract.
- Used typed content records instead of embedding project claims in interactive components.
- Kept layout and artwork code-native with semantic HTML, CSS, and the existing SVG vocabulary.
- Used native radios for the cross-section and `aria-pressed` buttons with Arrow/Home/End behavior for sequences.
- Kept inactive arguments and full transcripts present to prevent information loss.
- Added no dependency and changed no package version.

## Motion system

Motion communicates selection and spatial emphasis. It does not gate navigation, force scroll, create a timed sequence, or run continuously. Normal computed durations are recorded as:

- Planes: `0.82s, 0.18s, 0.18s`
- Path: `0.82s, 0.18s`
- Argument: `0.52s`

Under `prefers-reduced-motion: reduce`, all three resolve to `0.00001s`. Content, selected semantics, and visual hierarchy remain equivalent. Four authentic Chrome WebM recordings cover the normal cross-section, Workflow Trace, hospitality sequence, and reduced-motion cross-section. Chrome decoded each recording and twelve representative frames were saved.

## Accessibility-sensitive styling

Color and background do not interpolate between selected and inactive argument states. This avoids the transient contrast regression found during implementation. Focus remains on the activated control, inactive labels remain readable, and forced-colors rules preserve selected state. Decorative geometry is not the only carrier of meaning.

## Responsive behavior

The desktop cross-section becomes a deliberate linear stack on small screens rather than a miniature diagram. Project routes were verified at 320, 375, 768, 1024, 1440, and 1920 CSS px, plus a 640 px viewport used as a 200% zoom equivalent. No horizontal overflow was found.

## Performance boundary

The work adds only CSS and existing-framework client modules. Local unthrottled measurements are evidence, not field performance claims. They must not be presented as production-user metrics.
