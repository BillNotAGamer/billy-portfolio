# Phase 1.3 Final Quality Closure

**Date:** 2026-11-05 (Asia/Bangkok)

**Workspace:** `F:\Coding\Web development\Personal Portfolio\billy-portfolio`

**Branch:** `main`

**Baseline HEAD:** `6529e1903b378bb26d07689b5052fe8da4c1a6b2`

**Verified implementation commit:** `073ada88818141d46dc4a431b0c4fd55b0a7a50d` (`fix: close Phase 1.3 quality findings`)

**Final readiness:** **PASS**

The accepted Margin / Method Enhanced frontend, System Folio, Operational Cross-Section, and the established case-study compositions were preserved. Phase 1.4 was not started.

## 1. Sticky chapter navigation

### Root cause

The independent-review images combined an evidence-capture artifact with one real keyboard fragment-navigation defect:

1. `after-07-hospitality-interaction.png` and `after-08-portal-interaction.png` were element-level screenshots of a tall section. Playwright scrolled the target element to the viewport edge before capture while the genuine sticky chapter navigation remained pinned at the top. This placed the section heading underneath the navigation in the generated element image. It was not the settled viewport reached through ordinary scrolling or a correctly executed anchor transition.
2. In a fresh production Chrome page, pressing Enter on the native chapter anchor could update `location.hash` without scrolling the requested section. DOM semantics alone therefore did not establish a usable keyboard result.

### Resolution

The chapter controls now use the project's existing Next.js `Link` component for fragment navigation. This is the smallest root-level correction: it restores keyboard activation and history navigation without changing sticky height, stacking, section spacing, or the accepted visual composition. Existing `scroll-margin-top` behavior remains responsible for the target offset.

### Verification

All measurements below were recorded at 1440 x 1000 CSS px unless otherwise noted.

| Route         | State                               | Navigation bottom | Section top | Heading top | Result                                     |
| ------------- | ----------------------------------- | ----------------: | ----------: | ----------: | ------------------------------------------ |
| Hospitality   | Reproduced element-capture artifact |             57 px |     -279 px |      -88 px | Overlap reproduced only in element capture |
| Hospitality   | Keyboard anchor settled             |             57 px |       64 px |      255 px | Clear                                      |
| Hospitality   | Browser forward restoration         |             57 px |       79 px |      270 px | Clear                                      |
| Hospitality   | Ordinary manual scrolling           |             57 px |       77 px |      268 px | Clear                                      |
| Client Portal | Reproduced element-capture artifact |             57 px |     -237 px |      -46 px | Overlap reproduced only in element capture |
| Client Portal | Keyboard anchor settled             |             57 px |       64 px |      255 px | Clear                                      |
| Client Portal | Browser forward restoration         |             57 px |       79 px |      270 px | Clear                                      |
| Client Portal | Ordinary manual scrolling           |             57 px |       77 px |      268 px | Clear                                      |

At 375 x 812 CSS px, the chapter navigation intentionally computes to `position: relative`. Hospitality settled with the target heading at 433 px and Client Portal at 465 px, with no overlap, horizontal overflow, scroll trap, or forced sequence.

Direct fragment navigation, keyboard focus plus Enter, ordinary scrolling, mobile layout, and back/forward restoration all passed. Paired artifact, settled, and mobile evidence is stored in `docs/phase-1-3/evidence-final/sticky-navigation/`; exact geometry is recorded in `geometry.json`.

## 2. Vietnamese editorial refinement

All visible Vietnamese case-study content and related public-facing project summaries were audited. Hospitality and Client Portal received the most extensive refinement, while Freight content was also checked to keep terminology consistent across the portfolio.

Unnecessary English code-switching was replaced with natural Vietnamese where it did not carry a necessary technical meaning. Representative changes include:

- `workflow`, `staff`, and `availability` became `quy trình`, `nhân viên`, and context-specific Vietnamese availability wording.
- `booking` / `reservation`, `localized`, and `self-service` became `đặt bàn`, `đã được bản địa hóa`, and `tự phục vụ`.
- `request` / `response`, `production`, `case study`, and `media` became `yêu cầu` / `phản hồi`, context-specific `thực tế`, `hồ sơ dự án`, and `hình ảnh`.
- Decorative Hospitality sequence labels now read `KHÁCH` and `NHÂN VIÊN` in Vietnamese instead of `GUEST` and `STAFF`.
- Freight and project-evidence copy was normalized where Vietnamese alternatives were clearer, without changing evidence status or factual boundaries.

Established technical terms and proper names remain where appropriate, including API, REST, JWT, MVC, Next.js, TypeScript, PostgreSQL, Entity Framework, Cloudinary, and Resend.

Automated editorial checks activated real non-default Hospitality and Client Portal controls, scanned all Vietnamese case-study routes for the targeted code-switching set, and asserted no horizontal overflow at desktop or mobile widths. Desktop and 375 px visual evidence is in `docs/phase-1-3/evidence-final/vietnamese/`. No claims, outcomes, screenshots, client approvals, or implementation capabilities were invented.

## 3. Resource-transfer accounting reconciliation

### Why the previous figures did not add up

The previous `/en` figures were not mutually exclusive categories:

- The CSS bucket selected every resource whose `initiatorType` was `link`. That included preloaded font files, so fonts appeared in both the CSS and font values.
- The displayed total used a separate all-resource aggregation rather than the sum of the displayed category values.
- The expression `transferSize || encodedBodySize` mixed two different byte meanings whenever transfer size was zero.
- The navigation document was excluded from the resource total.

The apparent `140 KB + 111 KB + 94 KB` versus `268 KB` inconsistency was therefore an aggregation-scope and classification defect in the evidence script, not an unreported reduction in transferred bytes.

### Corrected method

The replacement measurement was made against `next start` on `127.0.0.1:3100` in Chrome 156.0.8078.80, at 1440 x 1000 CSS px, using a new browser context, direct route navigation, and CDP cache disabling before navigation. The localhost connection was unthrottled and `document.fonts.ready` was awaited.

Values use exact browser-reported bytes. KiB means bytes divided by 1024. `transferSize` includes HTTP response headers; `encodedBodySize` is the compressed response body without headers; `decodedBodySize` is the decoded body. The document and every resource appear exactly once in mutually exclusive categories.

| Route                         | Requests | Document | JavaScript |      CSS |    Fonts | Images |    Other |             Total transfer |         Encoded bodies |         Decoded bodies |
| ----------------------------- | -------: | -------: | ---------: | -------: | -------: | -----: | -------: | -------------------------: | ---------------------: | ---------------------: |
| `/en`                         |       23 |  9,179 B |  145,859 B | 14,359 B | 96,616 B |  680 B | 17,218 B | **283,911 B (277.26 KiB)** | 277,011 B (270.52 KiB) | 740,427 B (723.07 KiB) |
| `/en/work/freight-operations` |       26 |  9,033 B |  155,935 B | 14,359 B | 96,616 B |  680 B | 24,362 B | **300,985 B (293.93 KiB)** | 293,185 B (286.31 KiB) | 792,336 B (773.77 KiB) |

The corrected evidence contains the full per-resource inventory and delivery classification at `docs/phase-1-3/evidence-final/performance/resource-transfer-corrected.json`. The original evidence file was not modified.

## 4. Repeated Freight cold-load CLS

Freight was measured over five independent direct navigations. Every run used a new browser context and disabled cache before navigation, then awaited fonts and a 750 ms settle interval.

| Run | CLS | Layout-shift entries |
| --: | --: | -------------------: |
|   1 |   0 |                    0 |
|   2 |   0 |                    0 |
|   3 |   0 |                    0 |
|   4 |   0 |                    0 |
|   5 |   0 |                    0 |

Distribution: **minimum 0, median 0, maximum 0, mean 0**. The complete run record is `docs/phase-1-3/evidence-final/performance/freight-cls-repeated.json`.

## 5. Regression results

| Gate                                                           | Result                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------ |
| Prettier formatting check                                      | PASS                                                   |
| ESLint                                                         | PASS                                                   |
| Strict TypeScript (`tsc --noEmit`)                             | PASS                                                   |
| Unit tests                                                     | PASS — 13/13                                           |
| Production build                                               | PASS — Next.js 16.4.3, 14 static/SSG outputs generated |
| Playwright production-browser suite                            | PASS — 64/64                                           |
| Sticky direct anchor, keyboard, manual scroll, mobile, history | PASS                                                   |
| Vietnamese desktop/mobile editorial and overflow checks        | PASS                                                   |
| Responsive assertions                                          | PASS — 320, 375, 768, 1024, 1440, and 1920 CSS px      |
| 200% zoom-equivalent reflow                                    | PASS                                                   |
| Reduced-motion and no-JavaScript fallbacks                     | PASS                                                   |
| Axe automated accessibility checks                             | PASS — no serious findings in covered states           |
| Corrected transfer-accounting assertions                       | PASS                                                   |
| Five-run cold-load CLS measurement                             | PASS                                                   |
| Production dependency audit                                    | PASS — 0 vulnerabilities reported                      |
| `git diff --check`                                             | PASS                                                   |

The obsolete Phase 1.3 performance test was not rerun because it writes the ambiguous original evidence file. Its corrected replacement is included in the 64-test final suite.

## 6. Git integrity

- Repository root resolved to the requested workspace.
- `.git` exists and `.git-worktree` does not.
- Branch: `main`.
- No Git remotes are configured; therefore no push occurred.
- No deployment occurred.
- No history was rewritten.
- The closure implementation and evidence are committed at `073ada88818141d46dc4a431b0c4fd55b0a7a50d`.
- The report itself is committed separately after creation; its resulting commit is reported in the final operator handoff because a commit cannot contain its own hash.
- The owner-controlled `next-env.d.ts` modification remains unstaged with its original `.next/dev/types` imports. The production build's temporary rewrite was reversed.
- The owner-controlled untracked `docs/phase-1-3/evidence.zip` remains untouched and unstaged.
- Legacy reference documents were not modified. Their confidentiality should still be reviewed before any future repository publication.

After the report-only commit, the expected working tree contains only:

```text
 M next-env.d.ts
?? docs/phase-1-3/evidence.zip
```

## 7. Remaining limitations

- Element-level screenshots of sections taller than the viewport can still compose sticky descendants over earlier section content. This is a capture-method limitation; settled viewport screenshots should be used for sticky-state review.
- Performance values are reproducible local production-build measurements, not public-network or field telemetry. They should not be interpreted as real-user transfer or latency data.
- Five cold-load CLS samples establish consistency for the tested environment but are not a substitute for field data across devices and networks.
- Automated Axe coverage supplements but does not replace manual assistive-technology review.

## 8. Verdict

**Sticky chapter navigation:** PASS

**Vietnamese editorial refinement:** PASS

**Resource-transfer reconciliation:** PASS

**Repeated Freight CLS:** PASS

**Regression:** PASS

**Git integrity:** PASS

**Phase 1.3 final readiness:** **PASS — READY FOR PHASE 1.4 AUTHORIZATION**

Phase 1.4 was not started.
