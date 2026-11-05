# Phase 1.4 browser and accessibility compatibility

## Browser matrix

| Browser                 | Version       | Result                    | Notes                                         |
| ----------------------- | ------------- | ------------------------- | --------------------------------------------- |
| Installed stable Chrome | 156.0.8078.80 | PASS — 2/2 showcase tests | Primary production-browser and capture engine |
| Playwright Chromium     | 156.0.8078.4  | PASS — 2/2                | Project-local engine                          |
| Playwright Firefox      | 157.0         | PASS — 2/2                | Project-local engine                          |
| Playwright WebKit       | 27.2          | PASS — 2/2                | Desktop emulation; not physical Safari/iPhone |

The matrix verified the complete journey, localized routes, SVG geometry, CSS clipping support, sticky fragments, keyboard activation, reduced motion, desktop overflow, and 375 px mobile navigation. Exact results are in `evidence/browser-matrix/results.json`.

## Keyboard and focus

Verified behaviors include skip navigation, header/work links, radio selection, arrow-key spatial navigation in custom sequences, chapter links, browser history, focus retention during state changes, case-study navigation, and contact reachability. No keyboard trap, forced sequence, hidden focus target, or animation-related focus loss was observed.

## Automated accessibility

The 67-test stable-Chrome regression includes Axe checks over representative routes and states and reported no serious findings. It also verifies semantic diagrams, accessible labels, radio/pressed states, no-JavaScript essentials, touch/no-hover use, and conceptual evidence alternatives.

This is not a claim of complete WCAG 2.2 AA conformance. Automated checks do not cover every assistive-technology or cognitive-accessibility concern.

## Reduced motion

- System Folio and project interactions retain their selected state and essential content.
- Cross-browser computed duration is at or below `0.00001s` for authored Cross-Section transitions.
- No content, disclaimer, control, or semantic state is removed.
- A dedicated reduced-motion screenshot is stored in `evidence/motion/15-reduced-motion-system-folio.png`.

## Responsive and reflow

- EN/VI overflow assertions pass at 320, 375, 768, 1024, 1440, and 1920 CSS px.
- Existing 200% zoom-equivalent coverage passes.
- Actual GUI browser zoom was not automated in the headless execution environment.
- Mobile screenshots use 375 x 812 browser emulation, not a real phone.

## Untested areas

- NVDA was not available at the checked standard installation paths; no manual screen-reader claim is made.
- No physical iPhone, iPad, Android device, or physical Safari run was available.
- Owner-side manual assistive-technology and physical-device review remains recommended before public launch.
