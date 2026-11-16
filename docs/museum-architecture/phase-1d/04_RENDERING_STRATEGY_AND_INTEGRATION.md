# Rendering strategy and shared-data integration

Status PROPOSED; no package installed/selected. React 19.3.1 and Next 16.4.3 are repository baseline, not evidence that every candidate library version works. Verify exact peer versions/runtime build before future installation authorization.

| Approach                        | Fidelity/motion/weight                                                                                                  | Compatibility/maintenance/accessibility                                                                                      | Prototype judgment                                                      |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| DOM/CSS/SVG only                | Strong live type, layers and simple occlusion; limited convincing sculptural perspective/glass/light; no new 3D runtime | Existing baseline proven historically; simplest agent maintenance, native semantics                                          | Keep as fallback/control and measure where target cannot be matched     |
| Direct Three.js island          | Full mesh/material/camera/light control; rendering chunk/asset cost must be measured                                    | Imperative lifecycle/disposal/resize and scroll bridge need deliberate ownership; React wrapper remains small                | Viable primary 3D candidate, no React reconciler dependency             |
| React Three Fiber island        | Three scene graph declaratively integrated with React; not inherently cheaper/faster or higher fidelity                 | Exact React/Three/R3F peer compatibility and StrictMode lifecycle tested; more renderer abstraction/agent familiarity burden | Viable alternative, avoid helper-package sprawl                         |
| Hybrid DOM + one 3D canvas      | Sculptural fidelity with live DOM type/controls, one lighting environment and progressive assets                        | Clear data/lifecycle boundary; accessibility remains DOM; complexity bounded by one slice                                    | PROPOSED strategy, choose direct Three or R3F only after spike evidence |
| Pre-rendered/static enhancement | Excellent controlled lighting for key frame, limited responsive depth/interaction                                       | Low runtime GPU, asset bandwidth/alternate crops, rights/source creation needed                                              | Valid low-power fallback; cannot alone prove camera/unfold capability   |

Recommendation: semantic DOM shell plus one client rendering island with deterministic scroll-state input and Freight artifact. Compare CSS baseline against one 3D implementation first; if exact React wrapper choice blocks progress, a second small equivalent scene comparison is allowed within fixed slice only. Do not build two complete museums. No GSAP/scroll package required by specification; native scroll/progress mapping first. Three/R3F/shader/WebGPU dependency decisions remain OPEN until bounded Phase 2A evidence and explicit package authorization. Baked/static lighting acceptable if target shadow behavior remains convincing; no expensive path tracing/volumetric effects assumed.

Evidence consulted 2026-11-16: [R3F installation](https://r3f.docs.pmnd.rs/getting-started/installation) documents React-major pairing; [migration guide](https://r3f.docs.pmnd.rs/next/migration/v10) discusses changing renderer surfaces/React ceilings, so version-specific verification is mandatory rather than asserting generic React 19 support. [Three responsive guidance](https://threejs.org/manual/pages/responsive.html) supports deliberate drawing-buffer sizing. These sources establish candidate concerns, not tested Billy compatibility or bundle estimates.

## Renderer boundary (illustrative, not implementation)

```ts
type ExhibitInput = {
  placement: ExhibitPlacement; // sole capabilities: placement.work.presentation
  detail: WorkDetail | null; // only after selected intent; same work-scoped token
  locale: "en" | "vi";
  mode: "enhanced" | "reduced-motion" | "semantic";
};
type AdapterLifecycle = "prepare" | "ready" | "seek" | "suspend" | "dispose";
```

Code registry resolves Work mode/key/version -> adapter, supported variant/defaults/fallback and T1 resources. Placement selection/effectiveLayout bounded by those capabilities; no duplicate capability authority. Local prepare/seek/suspend/dispose are implementation lifecycle, never CMS fields. Public payload contains no React component path, shader, camera matrix, private resource URL or user-defined geometry. No adapter can access database/auth/storage credentials. Future public fixtures identical between 2A and backend 2B.

DOM server prose/headings/links live outside decorative canvas. Canvas pointer interactions delegate to equivalent DOM controls; no duplicate screen-reader paragraphs or hidden focus traps. Registry unknown/removed => same eligible Work semantic fallback; unsupported required immersive placement follows accepted Exhibition composition. Fail safe rather than inventing Signature identity. Enhanced loads only after semantic render, one active canvas, selected/adjacent chunk preparation, dispose old buffers/materials/textures/listeners at state boundary, reuse immutable reviewed T1 resources with bounded residency.

Scoped token behavior: Museum and Exhibition aggregate tokens control their own pagination/curation refresh. WorkSummary/Detail comparison only same Work+locale work-scoped token; aggregate changes alone do not invalidate unchanged detail. Work release/dependency change => cancel selection, refetch or semantic unavailable; stale locale/selection result discarded. Missing optional Work omits complete label/artifact/card; required/minimum failure => eligible Archive fallback, no leaked title. T3 texture must never be copied into permanent T1 or persistent local cache; revoke removes future delivery, already drawn/downloaded pixels cannot be remotely recalled. No sensitive screenshot is needed for prototype.

2A owns creative island/prototype fixture adapters in its own branch/worktree; 2B owns backend/admin/publishing in separate worktree. Shared contract/registry changes require written review and compatibility fixture update before either integration; no concurrent edits of same worktree. Phase 3 integrator verifies DTO version, locale, media policy, token and registry semantics, secure negative tests, fallback and visual gates before any public read-source change. Existing homepage/routes remain baseline until separately accepted integration.
