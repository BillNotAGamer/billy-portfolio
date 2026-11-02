# Accessibility, performance, and regression

## Final quality gates

| Gate                        | Outcome                  |
| --------------------------- | ------------------------ |
| Prettier                    | PASS                     |
| ESLint                      | PASS                     |
| TypeScript `tsc --noEmit`   | PASS                     |
| Vitest                      | PASS — 10/10             |
| Production dependency audit | PASS — 0 vulnerabilities |
| Next production build       | PASS — 14 static outputs |
| Production Chrome E2E       | PASS — 50/50             |
| Curated evidence capture    | PASS — 1/1               |

The 50-test final browser run includes the original portfolio, Phase 1.1, Phase 1.2, performance, and video-decoding suites. It covers native/managed keyboard operation, touch, rapid and reverse input, navigation during motion, Axe WCAG A/AA tags, reduced motion, JavaScript-disabled content, local links, all required widths, 200% zoom equivalent, and responsive overflow.

## Accessibility results

No serious or critical Axe findings remained in final tested states. Essential project content is present without JavaScript. Selected state is exposed through checked radios or `aria-pressed`; focus follows keyboard state changes; all transcripts and evidence limitations remain visible. Reduced motion preserved semantics and content with authored transition durations at `0.00001s`.

## Local performance evidence

Home Phase 1.2: 140 KB JavaScript, 16 KB CSS, 94 KB fonts, 268 KB total recorded resources, LCP 156 ms, CLS 0.002536.

Freight route: 145 KB JavaScript, 16 KB CSS, 94 KB fonts, 273 KB total recorded resources, LCP 228 ms, CLS 0.050328, zero observed long tasks, zero running animations after settle, and 156 ms from control activation through two animation frames including automation overhead.

These are localhost, Chrome, 1440×1000, unthrottled lab observations. They are not field measurements. The home delta from the recorded Phase 1.1 baseline is +3 KB CSS and +3 KB total resources, with unchanged recorded JavaScript and font transfer.

## Limitations

Only installed Chrome stable was available. Firefox/WebKit and device-hardware profiling remain future verification work. Automated Axe supplements but does not replace manual assistive-technology review.
