# Phase 1.4 performance and demo reliability

## Measurement method

Measurements use installed Chrome 156.0.8078.80 against `next start` on `127.0.0.1:3100`. Each route uses a new context, direct navigation, CDP cache disabling, `document.fonts.ready`, and a 750 ms settle interval.

Transfer totals use browser-reported `transferSize`, include the document once, include HTTP overhead, and classify every resource into one mutually exclusive category. KiB is bytes divided by 1024. Encoded and decoded body sizes remain separately recorded.

## Baseline comparison

| Route                           |                     Phase 1.3 corrected baseline | Phase 1.4 final | Difference |
| ------------------------------- | -----------------------------------------------: | --------------: | ---------: |
| `/en`                           |                                        283,911 B |       283,883 B |      -28 B |
| `/en/work/freight-operations`   |                                        300,985 B |       300,951 B |      -34 B |
| `/en/work/hospitality-platform` | Not previously recorded in the corrected closure |       298,439 B |        n/a |

The differences are negligible HTTP/document-size variation. No frontend bundle or dependency was added.

## Desktop laboratory results

| Route       |    LCP | CLS | Long tasks | Longest task | Interaction to two frames |
| ----------- | -----: | --: | ---------: | -----------: | ------------------------: |
| `/en`       | 164 ms |   0 |          1 |        76 ms |                       n/a |
| Freight     | 112 ms |   0 |          0 |         0 ms |                     69 ms |
| Hospitality | 140 ms |   0 |          1 |        57 ms |                       n/a |

The interaction measure is harness elapsed time through two animation frames, not INP.

## Constrained mobile laboratory run

- Route: Freight
- Viewport: 375 x 812 CSS px, touch emulation
- CPU: 4x slowdown
- Network: 150 ms RTT, 1.6 Mbps down, 750 Kbps up
- Cache: disabled in a new context
- LCP: 1,524 ms
- CLS: 0
- Long tasks: 2; longest 159 ms
- Freight System control to two frames: 190 ms
- Transfer: 300,951 B

These are local lab observations, not field Core Web Vitals or real-device measurements.

## Repeated Freight CLS

Five independent cold loads produced `[0, 0, 0, 0, 0]`. Minimum, median, maximum, and mean are all 0; no layout-shift entries were recorded. This demonstrates consistency under the tested conditions, not a universal field guarantee.

## Demo rehearsal

The production-browser rehearsal visited the Hero, Work index, System Folio, Freight Cross-Section and Workflow Trace, Hospitality, Client Portal, Contact, and Vietnamese homepage. It activated real controls, exercised keyboard fragment navigation, switched locale, and recorded no relevant console, page, or request errors.

The local server is self-contained after build and does not depend on a public tunnel, client production system, authentication, or backend service.

## Evidence

Exact resource inventories and measurement semantics are in `evidence/performance/route-performance.json`. Repeated CLS samples are in `evidence/performance/freight-cls-repeated.json`.
