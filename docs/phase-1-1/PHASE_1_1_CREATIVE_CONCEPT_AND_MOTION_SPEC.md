# Phase 1.1 Creative Concept and Motion Specification

## Status and boundary

Phase 1.1 develops the approved **Margin / Method Enhanced** direction into one signature experience. It does not replace the application architecture, change the content evidence policy, or begin Phase 1.2.

## Concepts explored

### Treatment A — System Folio (selected)

Proof Mode behaves as a live technical dossier. Experience, System, and Evidence remain one argument, while the selected reading changes the foreground sheet, relationship index, spatial-field depth, and annotation emphasis. The interaction is editorial rather than cinematic: rules, folio indices, connected records, and layered planes reveal how a visible decision connects to workflow, data, and trust.

Why selected:

- It is specific to Billy's positioning: interface craft and operational logic remain visibly connected.
- It extends the existing Proof Mode semantics instead of introducing a second interaction model.
- It works with server-rendered HTML, CSS, SVG, and the current small React client island.
- It has a direct keyboard, touch, reduced-motion, and no-JavaScript continuity story.
- It does not require a new dependency, continuous render loop, or global lifecycle owner.

### Treatment B — Evidence Relay (not selected)

Each mode would send a visual signal through Surface, Rule, Record, and Proof checkpoints. This created an energetic causal sequence and clear motion opportunity, but the signal-line language duplicated Workflow Trace. It also made Proof Mode read as a second timeline instead of a lens applied to the same work.

Decision: retain the relay idea only as a subtle relationship rule inside System Folio. Do not build it as a separate signature interaction.

## Signature behavior

The native radio group remains the primary controller. A mode change coordinates four bounded effects:

1. the selected folio sheet becomes the foreground argument;
2. the active mode and index update in the running head;
3. the spatial field shifts depth and color emphasis;
4. the selected layer remains independently operable through four buttons.

All three arguments remain rendered and readable. State is not stored globally, does not delay navigation, and does not depend on hover. Rapid input replaces the current CSS target immediately; no sequence is queued.

## Motion tiers and tokens

| Tier               | Token                | Duration | Easing                           | Use                                                           | Interruption                                                    | Reduced-motion equivalent |
| ------------------ | -------------------- | -------: | -------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------- |
| Tier 1 / signature | `--motion-narrative` |   820 ms | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Hero field assembly and spatial-folio depth                   | New state retargets the transition; navigation wins immediately | Final state at 0.01 ms    |
| Tier 2 / narrative | `--motion-editorial` |   520 ms | same                             | Folio sheet sizing, project-artifact rules, trace progression | Direct selection replaces the target                            | Final state at 0.01 ms    |
| Tier 3 / interface | `--motion-interface` |   180 ms | `ease`                           | Color, state ledger, and small control response               | Immediate retarget                                              | Final state at 0.01 ms    |

The hero semantic text is never hidden. Only the decorative field, connector rules, and two finite pulses animate on first paint. There is no continuous animation.

## Art-direction system

- **Hero:** an annotated operational field assembles as a finite plate; identity and CTA remain present in server HTML.
- **Proof Mode:** the System Folio provides the signature dossier interaction.
- **Spatial field:** CSS/SVG planes retain explicit Interface, Workflow, Data, and Trust controls plus prose equivalents.
- **Freight:** a ruled record ledger connects job, shipping, charge, and role states.
- **Hospitality:** a warm guest/staff diptych joins brand, menu, reservation, and operations.
- **Bilingual portal:** an EN/VI request-response composition emphasizes localization and API flow.
- **Workflow Trace:** the five-stage rail gains an indexed state ledger and arrow/Home/End keyboard movement.

Every project artifact is conceptual and remains labeled as an illustration, not a product screen or production architecture.

## Responsive and localization policy

Desktop uses the full dossier spread. At tablet widths the argument and field stack. Mobile uses an inline folio: active argument first, two supporting readings next, then the spatial field. The system does not shrink into unreadable marginalia. English and Vietnamese use the same state model but are allowed different line breaks and height.

## Technical rationale

CSS transitions and keyframes are sufficient. React owns only two small enum states in Proof Mode and one numeric state in Workflow Trace. No effect hook, observer, global listener, animation timeline, smooth-scroll runtime, WebGL context, or cleanup registry is introduced. This is the smallest maintainable implementation that meets the creative goal.
