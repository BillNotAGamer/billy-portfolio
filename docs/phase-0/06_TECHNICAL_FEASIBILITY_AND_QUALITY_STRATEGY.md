# Technical Feasibility and Quality Strategy

**Status:** Planning recommendation only  
**Implementation:** Not authorized  
**Targets:** Future hypotheses; no benchmark or compliance claim is made here.

## 1. Executive recommendation

Use a content-first, server-rendered React architecture with localized routes and deliberately small client islands. Next.js App Router is the leading candidate because it supports route-level localization, server-rendered content, metadata, image/font tooling, route handlers, and the project owner already has relevant experience. The current official docs describe App Router as file-system routing built on Server Components, Suspense, and Server Functions, and make layouts/pages Server Components by default ([Next.js App Router](https://nextjs.org/docs/app), [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)).

This is not an instruction to reproduce the legacy architecture. Phase 1 should bootstrap cleanly and select current stable versions after approval.

Recommended baseline:

- Next.js + React + TypeScript in strict mode.
- CSS architecture based on design tokens, CSS Modules or carefully scoped Tailwind utilities; choose after a small editorial-layout prototype.
- Structured local content (typed data + MDX or validated data files) with claim/media provenance.
- Server-rendered home, work index, and case-study narratives.
- Client components only for Proof Mode, mobile navigation, locale affordances that need browser state, form behavior, and optional motion/diagram enhancement.
- CSS and browser-native APIs first; GSAP only for choreography that is materially clearer and demonstrably cleaned up.
- No Lenis by default.
- No Three.js/R3F in baseline; optional bounded System Atlas experiment after static SVG approval.
- Server-side contact endpoint only if the owner wants a form and hosting supports it; direct email remains a fallback.

## 2. Technology tradeoffs

| Candidate | Value | Cost/risk | Phase 0 recommendation |
|---|---|---|---|
| Next.js App Router | SSR/SSG, localized routing, metadata, server/client boundaries, route handler option | Framework complexity; cache/render semantics require discipline | Preferred candidate, not yet selected/installed |
| React | Component and interaction model; ecosystem | Hydration can spread if boundaries are careless | Use only with server-first boundaries |
| TypeScript | Content/schema safety and maintainability | False confidence if runtime content is not validated | Strict mode plus runtime validation at boundaries |
| Tailwind CSS | Fast tokenized composition and responsive utilities | Long class strings; editorial exceptions can become ad hoc | Compare with CSS Modules in prototype; either is viable |
| CSS Modules / layered CSS | Strong component ownership; expressive editorial layout | Requires token conventions and review discipline | Strong candidate for bespoke composition |
| MDX | Editorial case-study authoring with embedded approved modules | Content can import too much UI; localization duplication | Viable if components are tightly allowlisted |
| Typed data/YAML/JSON | Clear schema/provenance and easy validation | Long-form writing is less comfortable | Use for project metadata/claims/media even if body uses MDX |
| Headless CMS | Owner editing and approval workflows | Integration, cost, preview, schema, and security overhead | Defer until an actual editorial workflow demands it |
| GSAP + ScrollTrigger | Excellent complex timeline/scroll control | Client JS, lifecycle cleanup, pinning/accessibility risk | Add only for 1–3 approved sequences; not a global runtime requirement |
| Native CSS/View Transitions/IntersectionObserver | Small, progressive, composable | Browser differences; less timeline control | Baseline motion candidate |
| Lenis | Consistent custom smooth scrolling and integrations | Replaces native feel, adds runtime/input risk | Do not include unless a prototype proves a specific need |
| Three.js / React Three Fiber | Expressive bounded 3D system model | Bundle/GPU/memory/lifecycle/accessibility cost | Optional enhancement only; SVG is canonical |
| Custom GLSL | Unique material/transition possibilities | Specialized maintenance, shader compilation, device variance | Not justified for initial direction |

React Three Fiber is a React renderer for Three.js and supports reusable interactive scene components, but its own documentation makes clear that it participates in a render loop and must match React majors. That capability does not justify using it absent a proven concept ([R3F introduction](https://r3f.docs.pmnd.rs/getting-started/introduction)).

## 3. Application architecture

### 3.1 Proposed route model

```text
app/
├── [locale]/
│   ├── layout
│   ├── page
│   ├── work/page
│   ├── work/[slug]/page
│   ├── contact/page        (optional)
│   ├── not-found
│   └── error boundary where appropriate
├── api/contact             (only if form approved)
├── robots
└── sitemap
```

This is conceptual structure, not an implementation directive. Locale-prefixed routes are consistent with the official Next.js internationalization guidance, which treats localized content and localized routes as explicit concerns ([Next.js internationalization](https://nextjs.org/docs/app/guides/internationalization)).

### 3.2 Server/client boundaries

**Server by default:** page shells, navigation data, project content, claim status, media metadata, diagrams rendered as static SVG/HTML, SEO metadata, related projects, service copy, initial contact page.

**Client only where required:** Proof Mode state/control; accessible mobile menu; optional Workflow Trace stepper; form progressive enhancement; optional viewport-aware motion; bounded System Atlas.

Rules:

- No page-wide `use client` boundary.
- Client components receive small serializable props, not entire content trees.
- A mode preference cannot force the whole case study to hydrate.
- Third-party animation/rendering code loads only on routes/sections that use it.
- Essential links and content exist in initial HTML.

### 3.3 Localization

- Supported locales: `en`, `vi`; English is default international experience.
- Locale segment validates against an allowlist.
- Translation dictionaries contain interface strings; project long form may use parallel locale files.
- Stable IDs connect equivalent chapters/claims/media across languages.
- Metadata, Open Graph copy, alt text, captions, errors, privacy copy, and form status localize.
- Generate `hreflang`/alternates and canonicals per page.
- Locale selection policy must avoid surprise redirects. Prefer explicit `/en` and `/vi`; root can redirect based on documented policy or default to `/en`.
- CI/build validation checks missing keys and project parity.

### 3.4 Content model

Separate factual data from presentation:

```text
Profile
Project
ProjectLocalizedNarrative
Claim
Decision
WorkflowStep
MediaAsset
EvidenceApproval
Service
Navigation
ContactConfiguration
```

Key rules:

- `Claim.classification` uses the Phase 0 provenance vocabulary.
- Public rendering rejects or omits `CONFIDENTIAL` material.
- Publication builds can fail on unapproved client media or prominent unverified claims.
- Quantitative outcome requires value, unit, period, source, verifier, and approved wording.
- Illustrations and product captures are different media types.
- Art-direction fields (accent, layout variant) cannot change factual content.

### 3.5 Content storage choice

**Recommended for Phase 1:** local typed metadata + locale-specific MDX or structured Markdown for long-form narratives. This supports version review and no CMS dependency while there are only three projects.

Use runtime/schema validation for frontmatter/data. Restrict MDX components to an allowlist such as EvidenceFrame, WorkflowTrace, DecisionNote, RoleMatrix, and PullQuote. Do not permit arbitrary client components in content.

Reconsider a CMS when the owner needs nondeveloper editing, staged approvals, more frequent updates, or more than roughly 8–12 substantive case studies. Do not introduce one for prestige.

### 3.6 SEO and metadata

- Unique localized title/description per route.
- Canonical URL and `hreflang` pair.
- Open Graph images generated from approved identity/project material; no client logo until cleared.
- Person/ProfessionalService and CreativeWork structured data only when facts map accurately; avoid inflated schema claims.
- Sitemap includes public localized routes only.
- Robots policy prevents indexing previews/staging if deployed.
- Semantic headings, descriptive links, and text alternatives are the SEO baseline.
- No keywords that claim mobile delivery, awards, or unsupported specialties.

### 3.7 Asset management

- Source originals retained outside the public delivery folder when they contain sensitive data.
- Sanitized exports receive deterministic IDs and approval metadata.
- Responsive image derivatives and modern formats generated by framework/build pipeline.
- Reserve width/height or aspect ratio.
- Videos have poster, dimensions, captions/transcript plan, muted/no-autoplay default, and compressed variants.
- SVG diagrams are reviewed for text alternatives and sanitized if external tools produce them.
- Fonts are self-hosted when license permits; subset only after EN/VI glyph verification.
- Do not encode confidential media in source maps, hidden DOM, build artifacts, or “unlinked” public paths.

### 3.8 Deployment assumptions

Preferred assumption is a platform that supports Next.js server rendering/route handlers and managed environment secrets. Vercel is a natural candidate but not mandatory. If the site is statically hosted:

- contact form must use a trusted external form service or be removed in favor of email;
- rate limiting/email transport cannot run inside a static export;
- dynamic preview/approval workflows need a separate service;
- core portfolio content remains fully static-compatible.

Select the deployment model before contact implementation, not after.

## 4. Creative frontend architecture

### 4.1 Motion ownership

- Each animated module owns its timeline/listeners and cleanup.
- A small motion policy layer exposes user preference, capability, and approved duration/easing tokens.
- No component reaches into another section’s DOM by global selector.
- Route transition ownership is separate from section motion.
- Development mode should detect duplicate timelines/listeners where practical.

### 4.2 Scroll orchestration

Baseline uses CSS transitions, IntersectionObserver, and discrete active-section state. If GSAP ScrollTrigger is adopted, use scoped contexts, `matchMedia`/responsive variants, explicit refresh policy, cleanup on unmount/navigation, and minimal pinning. The official ScrollTrigger API exposes lifecycle methods such as `kill`, `refresh`, and touch detection; these imply ownership responsibilities, not free animation ([GSAP ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)).

No global smooth-scroll dependency unless real-device testing demonstrates a clear experience gain without keyboard, touch, anchor, restoration, or performance regression.

### 4.3 Proof Mode architecture

- State is a small enum: `experience | system | evidence`.
- Initial server render shows all essential summaries and a default visual emphasis.
- Mode changes CSS data attributes and optionally swaps only bounded nonessential details.
- Query parameter persistence is optional; if used, metadata and indexing ignore it.
- Mode selection is not treated as consent or analytics identity.
- Print stylesheet shows all modes’ meaningful content in a linear form.

### 4.4 Workflow Trace

- Data-driven ordered steps with title, actor, action, system response, evidence/validation note.
- Static ordered list is canonical markup.
- Enhanced client stepper reads the same data.
- SVG connectors are decorative when prose already communicates order.
- User controls, not scroll trapping, own step selection.

### 4.5 Optional WebGL lifecycle

Only for a bounded System Atlas after approval:

- lazy-load after core content and when near viewport;
- capability and user-preference checks select SVG or WebGL;
- render on demand; pause on `visibilitychange` and offscreen;
- cap device pixel ratio; reduce geometry/material count on constrained devices;
- avoid large textures and postprocessing;
- dispose geometry, materials, render targets, event listeners, observers, and renderer context as appropriate;
- handle context loss and expose static fallback;
- no essential text, controls, or links exclusively in canvas;
- record GPU memory/frame-time hypotheses and validate on real low/mid devices.

### 4.6 Progressive enhancement layers

1. **HTML:** complete identity, work, case studies, services, contact links, form action/fallback.
2. **CSS:** full editorial composition and static diagrams.
3. **Light JS:** menu, Proof Mode, form enhancement, discrete traces.
4. **Motion JS:** selected transitions/choreography.
5. **Optional WebGL:** bounded explanatory model.

Failure at any layer leaves the layers below usable.

## 5. Performance strategy

Google describes Core Web Vitals as field-measured, user-centered signals; therefore laboratory scores alone cannot establish success ([Web Vitals](https://web.dev/articles/vitals)). Future targets at the 75th percentile:

- LCP ≤ 2.5 seconds.
- INP ≤ 200 milliseconds.
- CLS ≤ 0.1.

### 5.1 Preliminary resource budgets

Budgets are hypotheses for the initial home route on a representative mobile profile, measured compressed over the network unless stated otherwise.

| Resource | Initial-route target | Route/lazy target | Notes |
|---|---:|---:|---|
| Framework + application JS | ≤ 120 KB gzip | ≤ 180 KB gzip after core interaction | Aim below, not up to, budget; exclude dev tooling |
| Motion-specific JS | ≤ 35 KB gzip | Route/section loaded | GSAP included only if justified |
| Optional 3D JS | 0 KB initial | ≤ 180 KB gzip experiment target | Loaded only for approved Atlas; exact Three/R3F size measured in prototype |
| Critical CSS | ≤ 25 KB gzip | ≤ 55 KB gzip total route CSS | Prevent utility/design-token duplication |
| Fonts | ≤ 120 KB initial | ≤ 200 KB total | Two families maximum; EN/VI glyph needs may raise size |
| Above-fold images | ≤ 250 KB total | Responsive AVIF/WebP where suitable | Hero should remain text-first |
| Initial page transfer | ≤ 600 KB | Excluding optional below-fold media | Ambitious but realistic for editorial baseline |
| Per-project image | typically ≤ 200 KB | Larger only with visible quality need | Provide responsive variants |
| Case-study video | 0 initial | ≤ 3–5 MB short clip target | Poster first, user initiated, adaptive alternatives |
| 3D geometry/textures | 0 initial | ≤ 1.5 MB combined hypothesis | Prefer procedural/untextured geometry |

These are not promises. Phase 1 prototypes must establish actual bundles, image quality thresholds, and device behavior.

### 5.2 Runtime budgets

- No continuous animation on baseline home route.
- Target 60 fps for brief motion on capable devices; graceful 30 fps or static fallback is preferable to unstable animation.
- Avoid long tasks > 50 ms during interaction; monitor total blocking and INP contributors.
- Proof Mode state change should complete visual response within 100 ms before optional animation finishes.
- Cap concurrently animated elements; do not split entire articles into individual DOM spans.
- Pause offscreen media/canvas and cancel scheduled work on navigation.

### 5.3 Performance validation

- Bundle analysis on every creative dependency addition.
- Lighthouse/WebPageTest for lab trend, not as sole proof.
- Real-user monitoring after launch with consent/privacy review.
- CPU/network throttling and low-memory Android testing.
- Test first visit, repeat visit, localized routes, case-study deep links, reduced motion, no WebGL, and JavaScript disabled.
- Inspect layout shifts from fonts, media, sticky controls, and validation messages.

## 6. Accessibility strategy

Plan toward WCAG 2.2 AA. WCAG 2.2 is a W3C Recommendation with technology-agnostic testable criteria; conformance requires implemented content and testing, which Phase 0 cannot claim ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)).

### 6.1 Structural requirements

- Semantic header, nav, main, sections/articles as appropriate, aside only for genuinely complementary notes, and footer.
- Skip link and logical headings.
- DOM reading order matches visual reading order at all breakpoints.
- Project covers are articles with explicit links, not click-only containers.
- Diagrams have nearby equivalent prose; complex images may need long descriptions.

### 6.2 Keyboard and focus

- All controls and routes keyboard reachable in logical order.
- Focus-visible style meets contrast and is never clipped.
- No keyboard traps except properly implemented temporary modal dialogs.
- Proof Mode, menu, disclosures, Workflow Trace, galleries, and form states use appropriate native semantics.
- Route changes and validation manage focus deliberately and conservatively.

### 6.3 Visual and touch

- Contrast tested for text, icons, controls, focus, states, and project accents.
- 200% zoom and reflow without content loss; 400% targeted checks for key flows.
- Touch targets approximately 44 × 44 CSS px where feasible and adequately spaced.
- Color is never the sole carrier of approval, active mode, error, or connection.
- Captions and marginalia remain legible; no essential microtype.

### 6.4 Motion

MDN documents `prefers-reduced-motion` as a widely supported mechanism to remove, reduce, or replace nonessential motion, especially large scale/panning triggers ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)).

- Respect preference before motion initializes where possible.
- Remove parallax, lateral page travel, zoom, continuous loops, and kinetic type.
- Do not autoplay sound.
- Provide pause/stop for persistent motion.
- Static Workflow Trace and SVG fallback preserve meaning.

### 6.5 No-WebGL and no-JavaScript continuity

- SVG/HTML is canonical for diagrams.
- Core content, navigation, work links, locale routes, email, and case studies work without WebGL.
- Without JavaScript, Proof Mode content appears as linear chapters or all summaries; the mobile menu strategy must preserve route access; form either submits natively to a server endpoint or clearly falls back to email.
- Do not promise full form submission without JS until chosen architecture is tested.

### 6.6 Testing

- Automated: axe or equivalent, framework linting, HTML semantics, color tokens, missing alt/labels.
- Manual: keyboard only, screen readers (NVDA + Firefox/Chrome on Windows; VoiceOver + Safari on Apple where available), zoom/reflow, reduced motion, forced colors/high contrast, touch exploration.
- Content: plain-language and bilingual review, meaningful link text, diagram alternatives.
- Real users with disabilities are strongly recommended before launch if budget permits.

## 7. Contact, security, and privacy

### 7.1 Boundary

Do not copy legacy SMTP/contact code. Implement a new threat model and transport after deployment choice.

### 7.2 Server-side flow

1. Receive POST over HTTPS.
2. Enforce origin/CSRF strategy appropriate to architecture.
3. Parse bounded payload; reject unexpected fields/content types.
4. Validate syntax and semantics server-side; client validation is convenience only.
5. Normalize conservatively; preserve legitimate Vietnamese Unicode.
6. Apply layered anti-automation and rate limits.
7. Send through a transactional provider or configured mail transport using server-only secrets.
8. Return generic user-safe errors; log structured operational detail without message contents where possible.
9. Retain data only for the declared response purpose and period.

OWASP recommends validating syntax and semantics and treating validation as only one defense; authorization/output encoding and other controls remain separate ([OWASP Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)). Rate limiting is one layer of DoS defense, not a complete solution ([OWASP DoS guidance](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html)).

### 7.3 Controls

- Schema validation with length limits for name, email, organization, subject/category, and message.
- Accept plain text; do not render user HTML.
- Honeypot/time-to-submit signals as low-friction layers, not sole protection.
- Rate limiting by privacy-conscious keys with burst and sustained policies.
- Optional managed challenge only after observed abuse; accessible alternative required.
- Email header values are fixed/validated to prevent injection; visitor address should not become arbitrary sender header.
- Secrets exist only in hosting secret storage; no client-exposed env variables.
- Logging redacts email/message/headers and has retention/visibility policy.
- Dependency and provider incident considerations documented.

### 7.4 Privacy decisions required

- What form fields are truly needed?
- Who receives submissions?
- How long are messages/logs retained?
- Is consent/notice required in target jurisdictions?
- Will analytics, spam vendors, or email providers receive personal data?
- How can a sender request deletion?

The public privacy note must describe the actual implemented flow, not reuse the legacy assertion.

### 7.5 Confidential client media

- Private source media stays out of public Git/history where possible.
- Redaction review includes image pixels, metadata/EXIF, filenames, browser chrome, URLs, tooltips, downloadable originals, and video frames.
- Approval scope recorded per asset.
- Preview deployments use access controls when confidential media is under review.

## 8. Quality strategy

### 8.1 Design quality

| Requirement | Priority | Acceptance approach |
|---|---|---|
| One coherent original identity across home and case studies | `NON-NEGOTIABLE` | Creative review against concept thesis and anti-copy notes |
| Strong typography in EN/VI | `NON-NEGOTIABLE` | Font/glyph/layout matrix and fluent-language review |
| Project-specific art direction inside shared system | `HIGH PRIORITY` | Side-by-side review of all three routes |
| Proof distinction is visually clear | `NON-NEGOTIABLE` | Unmoderated comprehension check: screenshot vs diagram vs illustration |
| Optional bounded 3D Atlas | `OPTIONAL` | Only after baseline passes budgets/accessibility |

### 8.2 Engineering quality

| Requirement | Priority | Acceptance approach |
|---|---|---|
| Strict typing and runtime content validation | `NON-NEGOTIABLE` | Typecheck/build/schema tests |
| Server-first boundaries and controlled hydration | `NON-NEGOTIABLE` | Bundle/component audit |
| Animation/listener/resource cleanup | `NON-NEGOTIABLE` | Route cycling, profiler, automated lifecycle tests where practical |
| Maintainable tokens/modules | `HIGH PRIORITY` | Architecture review and change exercise |
| Error/not-found/loading behavior | `HIGH PRIORITY` | Route and network-failure tests |
| CMS | `OPTIONAL` | Add only with owner editing requirement |

### 8.3 Experience quality

| Requirement | Priority | Acceptance approach |
|---|---|---|
| Identity, work, and contact quickly available | `NON-NEGOTIABLE` | First-viewport/task tests across breakpoints |
| Keyboard/touch parity for signature interaction | `NON-NEGOTIABLE` | Manual input matrix |
| Complete EN/VI route and state parity | `NON-NEGOTIABLE` | Automated key/route checks plus editorial review |
| Clear commercial CTA | `HIGH PRIORITY` | Visitor test and form analytics after consent review |
| Remembered Proof Mode preference | `ENHANCEMENT` | Only if it reduces friction and does not surprise |

### 8.4 Performance quality

| Requirement | Priority | Acceptance approach |
|---|---|---|
| No avoidable layout shifts | `NON-NEGOTIABLE` | Field/lab CLS plus visual inspection |
| Core targets treated as budgets from first prototype | `NON-NEGOTIABLE` | CI trend and real-device checks |
| Reduced-motion and no-WebGL modes | `NON-NEGOTIABLE` | Explicit test configurations |
| Optional video/3D stays route/section-lazy | `HIGH PRIORITY` | Network trace/bundle analysis |
| Field RUM | `ENHANCEMENT` | Privacy-approved after launch |

### 8.5 Business credibility

| Requirement | Priority | Acceptance approach |
|---|---|---|
| No invented projects, metrics, awards, testimonials, or links | `NON-NEGOTIABLE` | Content/provenance review |
| Client media/names cleared or anonymized | `NON-NEGOTIABLE` | Approval register gate |
| Role and contribution verified | `NON-NEGOTIABLE` | Owner sign-off per project |
| Services tied to project evidence | `HIGH PRIORITY` | Editorial cross-reference |
| CV/testimonials | `OPTIONAL` | Publish only if current and approved |

## 9. Test matrix

### Viewports and environments

- 320, 360/375, 412, 768, 1024, 1280, 1440, 1920 CSS px.
- Portrait/landscape touch, mouse, keyboard, and trackpad.
- Current major Chromium, Firefox, and Safari families plus representative iOS/Android.
- Low/mid Android hardware, Windows laptop, Apple mobile/desktop where available.
- 2G/3G-like throttling, high latency, offline/error recovery.
- JavaScript disabled, WebGL unavailable/context lost, reduced motion, forced colors, 200%/400% zoom.

### Functional flows

- Root/locale entry and language switching on home/project/chapter.
- All navigation and deep links.
- Proof Mode across inputs and route return.
- Workflow Trace static/enhanced behavior.
- Media lazy loading, errors, and captions.
- Contact success, validation, rate limit, provider failure, duplicate submit, and fallback.
- 404/error/recovery and browser history/scroll restoration.

### Content checks

- Exactly three active projects.
- No excluded placeholder names in public work.
- Claim classifications and approvals valid.
- No confidential strings/files in built output.
- EN/VI parity, headings, metadata, alt text, and form states.

## 10. Major implementation risks

| Risk | Likelihood | Impact | Mitigation / kill criterion |
|---|---|---|---|
| Editorial layouts break in Vietnamese | Medium | High | Locale-first prototypes; simplify layout variant if stress tests fail |
| Proof Mode causes duplicated/hydrated content | Medium | Medium | CSS emphasis over conditional rendering; bundle audit |
| Font files dominate LCP | Medium | High | Two families max, subset carefully, preload only critical face, robust fallback |
| GSAP spreads globally | Medium | High | Module-specific import/ownership; remove if native solution meets concept |
| System Atlas harms budgets | Medium | High | Static SVG canonical; kill WebGL if budget/device/a11y gates fail |
| Missing project approvals block visual lock | High | High | Anonymized design system and diagram-first prototype; no fake media |
| Contact endpoint attracts spam | High | Medium | Layered validation/rate limiting/provider controls; mailto fallback |
| Case studies overstate audit claims | Medium | High | Owner validation and provenance gate before copy lock |

## 11. Phase 1 technical spikes

Phase 1 should validate, in order:

1. EN/VI typography, fallback, and editorial grid across target widths.
2. Content schema with claim/media approval gates and one complete project record.
3. Proof Mode semantics, no-JS output, and low-hydration implementation.
4. One Workflow Trace in static + enhanced + reduced-motion modes.
5. Image/font budgets and LCP on a text-first home prototype.
6. Contact architecture decision and threat model (implementation may be deferred).
7. Optional System Atlas static SVG; only then decide whether a WebGL experiment is worth a separate budget.

No 3D, smooth scrolling, or broad motion system should be built before spikes 1–5 pass.

