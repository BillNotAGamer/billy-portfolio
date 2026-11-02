# Phase 1.0-R1 Final Acceptance Verification

**Date:** 2026-11-02

**Workspace:** `F:/Coding/Web development/Personal Portfolio/billy-portfolio`

**Scope:** Reduced-motion visual continuity and final Git integrity only

## 1. Confirmed root cause

The blank cream panel exists in the original WebM artifact, but it is not an application rendering defect.

The original `21-proof-mode-reduced-motion.webm` is a 1.32-second, 25 fps VP9 Playwright recording. Decoded frames at 400, 500, and 1000 ms show the selected System control and cream active-panel background while the active heading and body are absent. The last Evidence selection is not captured before the recording ends.

Production Chrome reproduction with `prefers-reduced-motion: reduce` does not reproduce the disappearance. All three modes retain visible text from the earliest capturable post-activation frame through 1000 ms. Computed state remains:

- `display: block`
- `opacity: 1`
- `visibility: visible`
- dark text `rgb(21, 20, 17)`
- cream background `rgb(243, 239, 228)`
- `clip-path: none`
- `overflow: visible`
- `transform: none`
- 16.03:1 text/background contrast
- no active animations by the first sampled frame

The discrepancy is a Playwright video frame-synchronization/capture-workflow artifact. The original workflow began interaction without font and paint pre-synchronization, treated the reduced 0.00001-second transitions as immediately settled, provided no state dwell, and closed the page without post-roll. The 25 fps screencast recorded the background/reflow compositor update but did not receive the active text paint layer or final Evidence state before finalization.

## 2. Screenshot and video comparison

| Evidence                                                          | Result                                           |
| ----------------------------------------------------------------- | ------------------------------------------------ |
| Original settled screenshot `18-proof-reduced-motion-settled.png` | Active text visible                              |
| Original WebM decoded at 400 ms                                   | System selected; active cream panel text missing |
| Original WebM decoded at 500 ms                                   | System selected; active cream panel text missing |
| Original WebM decoded at 1000 ms                                  | System selected; active cream panel text missing |
| Live Chrome time samples                                          | Active text visible in all 12 screenshots        |
| Replacement WebM decoded at 600 ms                                | Experience content and all labels visible        |
| Replacement WebM decoded at 1600 ms                               | System content and all labels visible            |
| Replacement WebM decoded at 2600 ms                               | Evidence content and all labels visible          |

The replacement `14-proof-reduced-motion-faithful.webm` is 4.40 seconds at 1280 × 720 and 25 fps. It is transparently composed from the 12 validated Chrome screenshots, so every recorded frame inherits the visually verified text and labels rather than relying on the nondeterministic live glyph-layer screencast.

## 3. Reproduction method

1. Used the existing production build through `next start` in the configured Chrome channel.
2. Created a Chrome context at 1280 × 720 with `reducedMotion: "reduce"`.
3. Waited for `document.fonts.ready` and two `requestAnimationFrame` callbacks.
4. Scrolled the real Proof Mode controls into view.
5. Activated each mode through its native radio control.
6. Used an independent activation for every target sample so screenshot time did not delay the next target.
7. Captured the viewport immediately and near 100, 500, and 1000 ms.
8. Inspected the active panel, heading, body, inactive labels, geometry, computed paint properties, contrast, and active animation list.
9. Ran axe after each mode.
10. Exercised ArrowRight and ArrowLeft keyboard radio navigation.
11. Decoded both the original and replacement WebMs with the same Playwright-provided FFmpeg binary.

## 4. Time-sampled visual checks

The “immediate” value is the earliest possible frame after Playwright completes the real radio activation and the browser exposes the updated state. The exact observed elapsed times are recorded rather than represented as zero-latency captures.

| Mode       |    Target |  Actual | Selected content visible | Active contrast | Inactive labels  |
| ---------- | --------: | ------: | ------------------------ | --------------: | ---------------- |
| Experience | Immediate |  122 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| Experience |    100 ms |  123 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| Experience |    500 ms |  514 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| Experience |   1000 ms | 1013 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| System     | Immediate |   53 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| System     |    100 ms |  114 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| System     |    500 ms |  513 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| System     |   1000 ms | 1021 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| Evidence   | Immediate |   61 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| Evidence   |    100 ms |  119 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| Evidence   |    500 ms |  514 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |
| Evidence   |   1000 ms | 1017 ms | PASS                     |         16.03:1 | Visible, 16.03:1 |

The complete computed record is `13-time-sampled-computed-paint.json`.

## 5. Evidence workflow correction

No React component or application CSS was changed because no application defect was found.

The corrected workflow separates live application verification from video packaging:

- waits for fonts before scrolling or interaction;
- waits for two animation frames before capture;
- verifies the checked radio, selected heading/body, inactive labels, computed paint state, contrast, and axe result;
- captures 12 validated full-viewport Chrome screenshots across the three modes and four requested times;
- displays those screenshots as full-frame raster images in a dedicated recorded Playwright page;
- gives the first/last frame 500 ms and intermediate frames 250 ms of dwell;
- saves the WebM only after the recorded page closes and video finalization completes.

An attempted paint-synchronized live screencast preserved active text but could still nondeterministically omit unrelated mode-label glyph layers. It was rejected rather than presented as final evidence. The screenshot-backed WebM is the canonical replacement and its provenance is explicit.

This fixes the evidence defect without changing the user experience or concealing an application issue.

## 6. Keyboard and accessibility verification

- Experience → System → Evidence → System succeeds with ArrowRight/ArrowLeft.
- All radio controls report the expected checked state.
- Essential selected headings and body copy remain visibly readable.
- Inactive mode labels remain visible with 16.03:1 contrast.
- Axe reports zero serious or critical WCAG 2/2.1 A/AA violations in every reduced-motion mode.
- Existing Proof Mode keyboard, settled-state, core axe, and reduced-motion semantic tests pass.

## 7. Regression results

| Gate                                       | Result     |
| ------------------------------------------ | ---------- |
| Prettier                                   | PASS       |
| ESLint                                     | PASS       |
| Strict TypeScript                          | PASS       |
| Final forensic production-Chrome test      | PASS       |
| Existing Proof Mode keyboard test          | PASS       |
| Existing settled Proof Mode + axe test     | PASS       |
| Existing reduced-duration test             | PASS       |
| Existing reduced semantic-equivalence test | PASS       |
| Existing core-route axe test               | PASS       |
| Relevant Playwright regression             | PASS — 6/6 |

## 8. Git integrity

Repository root is `F:/Coding/Web development/Personal Portfolio/billy-portfolio`. `.git` exists, `.git-worktree` does not, `main` is the active branch, and no remote is configured.

| Commit                                     | Purpose                                  |
| ------------------------------------------ | ---------------------------------------- |
| `7f79fb8a0e39e958dfa15f73a8ee28d95d70df38` | Phase 1.0-R1 creative acceptance closure |
| `b0dd0e5ea3fcbdc6c2c0c926d71c9ac22e993afb` | Phase 1.0 implementation                 |
| `caf736c6168d43579ae3fd64094de059840697aa` | Documentation baseline                   |

Owner changes found at preflight are preserved and excluded from final-verification work:

```text
 M next-env.d.ts
?? docs/phase-1/evidence-r1.zip
?? docs/phase-1/evidence.zip
```

No history rewrite, remote operation, push, deployment, or legacy-reference modification occurred.

## 9. Final evidence inventory

All new evidence is under `docs/phase-1/evidence-r1-final/`:

- `01-experience-0ms.png` through `04-experience-1000ms.png`
- `05-system-0ms.png` through `08-system-1000ms.png`
- `09-evidence-0ms.png` through `12-evidence-1000ms.png`
- `13-time-sampled-computed-paint.json`
- `14-proof-reduced-motion-faithful.webm`
- `original-webm-000ms.png`
- `original-webm-400ms.png`
- `original-webm-500ms.png`
- `original-webm-1000ms.png`
- `replacement-webm-0600ms.png`
- `replacement-webm-1600ms.png`
- `replacement-webm-2600ms.png`

## 10. Remaining limitations

- A screenshot cannot be captured at a literal zero milliseconds after a real browser control event; the measured earliest frames are 53–122 ms and are recorded transparently.
- Playwright's live 25 fps screencast can omit independent glyph-layer updates even when DOM state and screenshots are correct. The canonical replacement is therefore screenshot-backed and should not be interpreted as a raw live screencast.
- Automated axe and keyboard checks do not replace an owner-led assistive-technology review.

None of these limitations indicates missing or unreadable application content.

## Final acceptance

**Reduced-motion visual continuity:** PASS

**Screenshot/video consistency:** PASS

**Keyboard and accessibility regression:** PASS

**Git integrity:** PASS

**Final Phase 1.0 creative baseline readiness:** READY
