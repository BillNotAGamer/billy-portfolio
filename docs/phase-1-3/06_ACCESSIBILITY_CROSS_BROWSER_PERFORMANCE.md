# Accessibility, cross-browser, and performance verification

## Accessibility and resilience

- Axe: no serious findings on the core editorial and project routes tested.
- Keyboard: Proof Mode, Workflow Trace, chapter navigation, Operational Cross-Section, Hospitality sequence, and Portal sequence passed.
- Touch/no-hover: retained controls passed.
- Reduced motion: final states and semantics passed with no essential content loss.
- No JavaScript: essential identity, project narrative, evidence boundaries, and deep links remain available.
- 200% zoom-equivalent reflow: passed.
- Horizontal overflow: passed at 320, 375, 768, 1024, 1440, and 1920 CSS px.
- Media accessibility: alt text/captions are localized; video requires controls, captions, and transcript support; autoplay is prohibited.

## Performance measurements

These are local laboratory observations, not field Core Web Vitals or production guarantees.

| Condition                            | Route   | TTFB |     LCP | CLS |     JS |    CSS | Fonts | Total resources | Interaction to two frames |
| ------------------------------------ | ------- | ---: | ------: | --: | -----: | -----: | ----: | --------------: | ------------------------: |
| Desktop, unthrottled                 | `/en`   | 3 ms |  140 ms |   0 | 140 KB | 111 KB | 94 KB |          268 KB |                       n/a |
| Desktop, unthrottled                 | Freight | 3 ms |  108 ms |   0 | 150 KB | 111 KB | 94 KB |          279 KB |                     52 ms |
| 375×812, 4× CPU, constrained network | Freight | 4 ms | 1668 ms |   0 | 150 KB | 111 KB | 94 KB |          279 KB |                    221 ms |

The constrained run reported two long tasks; the longest was 191 ms. No project-media bytes are shipped because no real media is approved. Exact observations are in `evidence/performance/route-performance-after.json`.

## Freight CLS root cause and correction

Equivalent Chrome 156 captures at 1440×1000 established the root cause. The baseline CLS was `0.050328`: a small `0.002526` shift during font loading followed by a dominant `0.047802` shift when the cover heading changed from fallback metrics to Newsreader, reducing the heading block from approximately 423 px to 282 px and moving all following content.

Next local font management, preload, and adjusted fallback metrics removed the swap-induced movement. The equivalent final capture records CLS `0` and no layout-shift entries.

## Cross-browser status

Chrome/Chromium is the only installed browser engine in this workspace and is the engine used for all 62 production E2E checks and evidence capture. Firefox and WebKit are not installed; no result is invented for them. Owner-side Safari/WebKit and Firefox review remains a publication-readiness action.
