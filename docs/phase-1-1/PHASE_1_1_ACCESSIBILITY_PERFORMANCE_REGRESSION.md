# Phase 1.1 Accessibility, Performance, and Regression

## Quality gates

| Gate                     | Result                                                               |
| ------------------------ | -------------------------------------------------------------------- |
| Prettier                 | PASS                                                                 |
| ESLint                   | PASS, zero warnings                                                  |
| Strict TypeScript        | PASS                                                                 |
| Vitest                   | PASS, 6/6                                                            |
| Next.js production build | PASS, 14 static/SSG outputs                                          |
| Production Chrome E2E    | PASS, 34/34 selected non-destructive Phase 1.1/core tests            |
| Axe                      | PASS, zero serious or critical findings on tested core states/routes |
| Responsive overflow      | PASS, EN/VI at 320, 375, 768, 1024, 1440, and 1920                   |
| Reduced motion           | PASS                                                                 |
| Console errors           | PASS, none                                                           |
| Local links              | PASS                                                                 |

Historical evidence-generation specs were not run because they intentionally write into accepted Phase 1.0 evidence directories. The Phase 1.0 baseline files remain unmodified.

## Interaction coverage

- all Proof states readable at initialization and completion;
- rapid Experience/System/Evidence switching resolves without corruption;
- checked state, mode attribute, and active argument agree;
- touch activation works in a real `hasTouch` browser context without hover;
- route navigation during motion produces no console/page errors or surviving document animations;
- Workflow Trace supports direct click, Enter, arrows, Home, and End;
- no forced sequence, scroll trap, or navigation delay;
- conceptual diagrams retain visible captions and prose equivalents;
- JavaScript-off core identity, work, proof explanation, and flagship narrative remain available through the existing regression suite.

## Reduced-motion equivalence

| Target        |          Normal |   Reduced |
| ------------- | --------------: | --------: |
| Folio sheet   |          0.52 s | 0.00001 s |
| Spatial field | 0.82 s / 0.18 s | 0.00001 s |
| SVG plane     | 0.26 s / 0.50 s | 0.00001 s |
| Hero assembly |          0.82 s | 0.00001 s |

The selected mode, headings, body copy, spatial labels, layer explanation, Workflow stage, and disclaimer are unchanged. Reduced motion removes travel and timing, not information.

## Accessibility findings

The first pass exposed insufficient contrast on the new folio indices and inactive Workflow ledger numbers. Explicit high-contrast colors fixed both. Native control semantics, visible focus, logical reading order, touch targets, and existing skip/navigation behavior remain.

The 200% review is automated as a 640px reflow equivalent to a 1280px viewport at 200% zoom. Both locales remain readable without horizontal overflow. Browser automation does not expose every browser's UI zoom implementation, so owner/manual zoom remains recommended.

Automated checks do not establish complete WCAG 2.2 AA conformance. NVDA, VoiceOver, forced-colors depth review, and disability-led usability testing remain outside this local phase.

## Equivalent local performance comparison

| Metric                                 |       Accepted/before observation | Phase 1.1 after |                          Change |
| -------------------------------------- | --------------------------------: | --------------: | ------------------------------: |
| JavaScript                             |                            140 KB |          140 KB |                            0 KB |
| CSS                                    | 12 KB in pre-change remeasurement |           13 KB |                           +1 KB |
| Fonts                                  |                             94 KB |           94 KB |                            0 KB |
| Resources excluding HTML               |                            262 KB |          265 KB |                           +3 KB |
| LCP                                    |       344 ms accepted R1 baseline |          164 ms | -180 ms; local variance applies |
| CLS                                    |       0.0026 accepted R1 baseline |        0.002536 |           effectively unchanged |
| Proof response to two animation frames |           not previously recorded |           97 ms |                 new observation |
| Animation dependency                   |                              0 KB |            0 KB |                       unchanged |

Conditions: installed Chrome, `next start`, localhost, 1440 × 1000, unthrottled. Values are laboratory observations, not field Core Web Vitals. The accepted LCP/CLS values came from the prior equivalent-condition report; the same pre-change remeasurement captured 61 ms TTFB, 206 ms DOMContentLoaded, 233 ms load, 140 KB JS, 12 KB CSS, 94 KB fonts, and 262 KB resources.

The provisional 120 KB JavaScript stretch target remains exceeded by 20 KB, unchanged from Phase 1.0. The creative elevation adds no animation JavaScript.

## Mobile-throttled observation

Chrome CDP at 375 × 812, 4× CPU slowdown, 150 ms latency, 1.6 Mbps down, and 0.75 Mbps up recorded:

- LCP 1,228 ms;
- CLS 0.00173;
- DOMContentLoaded 1,386 ms;
- load 2,284 ms;
- 265 KB resources.

This is a local synthetic trend only. It is not a device, network, percentile, or production claim.

## Confidentiality and security regression

No dependency, secret, environment file, client media, private record, real customer identity, metric, testimonial, or deployment configuration was added. Publication-safe aliases and conceptual disclaimers remain. Legacy reference documents still require confidentiality review before any future public push.

## Known limitations

- No real-user or assistive-technology session was conducted.
- Only installed stable Chrome was automated.
- Field INP/CWV and production RUM do not exist.
- Conceptual visuals cannot substitute for owner-cleared empirical product evidence.
