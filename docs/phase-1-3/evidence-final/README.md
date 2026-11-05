# Phase 1.3 final quality evidence

Captured on 2026-11-05 from the production build (`next start`) in Chrome 156.0.8078.80.

## Sticky navigation

`sticky-navigation/` contains paired evidence for Hospitality and Client Portal:

- `*-01-element-capture-artifact.png` reproduces the original element-screenshot composition. Playwright auto-scrolls the full target section to the viewport edge while the real sticky chapter navigation remains pinned, so the navigation crosses the section heading in the generated image.
- `*-02-anchor-settled.png` records the faithful settled viewport after keyboard activation of the real chapter control.
- `*-03-mobile-anchor.png` records the 375 x 812 CSS px anchor result, where the chapter navigation is intentionally non-sticky.
- `geometry.json` records sticky position, scroll position, section and heading coordinates for artifact reproduction, keyboard anchor activation, back/forward restoration, manual scrolling, and mobile navigation.

The application correction replaces native chapter anchors with the project's existing Next.js `Link` component. This resolves the observed Chrome keyboard-fragment case in which Enter updated the hash but did not move the target into view. No sticky height, stacking, or layout geometry was changed.

## Vietnamese editorial QA

`vietnamese/` contains desktop and mobile screenshots for Hospitality and Client Portal after activating non-default interactive states. The associated automated check also covers every Vietnamese case-study route for the targeted unnecessary English terms and horizontal overflow.

## Performance

- `performance/resource-transfer-corrected.json` contains exact browser-reported byte values, mutually exclusive per-resource classifications, transfer/encoded/decoded definitions, production conditions, and comparable `/en` and Freight route totals.
- `performance/freight-cls-repeated.json` contains five independent Freight cold-load CLS samples and the resulting distribution.

The original Phase 1.3 evidence remains unchanged. These files supersede only the ambiguous aggregation and screenshot composition identified during final review.
