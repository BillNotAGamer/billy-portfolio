# Creative vision and visual reference manifest

Status: Creative direction and five concept references **APPROVED**; source package **VERIFIED**; implementation mechanisms **OPEN**; owner portrait repository/publication use **BLOCKED pending explicit owner approval**

Phase: Museum Phase 0R1
Last reviewed: 2026-11-15

## 1. Approved creative target

Billy is a hybrid immersive museum and professional archive expressed as a guided cinematic journey. The approved language is:

- Editorial & Sculptural Hero;
- The Folio Core;
- Abstract Spatial Architecture;
- Monumental Moments;
- The Eclipse;
- The Shadow Gallery;
- Freight Operational Monolith;
- Hospitality Duality Sculpture;
- Client Portal Bilingual Signal;
- Artifact-to-Editorial transitions; and
- The Maker / Commission.

These phrases define experience intent, not a package list, scene graph, geometry specification, factual interface, technical proof, or authorization to replace the current editorial baseline.

## 2. Protected existing baseline

`VERIFIED` — The repository already contains an accepted Margin / Method editorial system with bilingual layouts, semantic HTML, CSS/SVG spatial diagrams, keyboard-operable interactions, reduced-motion behavior, and extensive browser evidence.

`APPROVED` — Preserve and evolve that system. Existing Phase 1.4 evidence is a behavioral and quality baseline, not the visual reference for the new museum direction.

## 3. Approved concept directions

| Direction              | Approved intent                                                               | Required fidelity review                                                         | Source status                                                            |
| ---------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Arrival                | Establish entry, scale, orientation, and the museum threshold.                | Framing, typographic hierarchy, camera/scroll start, light, first interaction.   | `VERIFIED` — approved concept reference present.                         |
| Eclipse                | A transition that uses occlusion, light, and time to move between worlds.     | Choreography, duration, contrast, reduced-motion equivalent, content continuity. | `VERIFIED` — approved concept reference present.                         |
| Shadow Gallery         | A curated, atmospheric sequence of works and evidence.                        | Spatial rhythm, silhouette, legibility, navigation, media treatment.             | `VERIFIED` — approved concept reference present.                         |
| Freight Unfold         | A signature reveal of the freight system as experience, system, and evidence. | Geometry, operational truth, layer order, interaction, data confidentiality.     | `VERIFIED` — approved concept reference present.                         |
| The Maker / Commission | Portrait-led identity and invitation to collaborate.                          | Portrait rights, crop, art direction, tone, CTA hierarchy, EN/VI parity.         | `VERIFIED` — concept reference present; portrait use remains restricted. |

## 4. Source package and repository manifest

The approved source archive remains unchanged at:

```text
F:\Coding\Web development\Personal Portfolio\_billy_museum_refs_v1\BILLY_MUSEUM_VISUAL_REFERENCE_PACKAGE_v1.zip
```

Archive SHA-256: `397042fe0176ac432e034236e62bc0267736d746b17f5a6683f60a2ce654c6c4`.

On 2026-11-15, the package `README.md` and `manifest.json` were read, its exact eight-entry inventory was checked for unexpected/path-traversal names, all six declared PNG byte counts and hashes matched, and the five concept images were visually mapped to their declared scenes. The owner portrait hash was verified from the ZIP stream but the image was not added to or displayed from the repository.

The five approved concept sources were copied without transformation to `docs/museum-foundation/references/visual-v1/concepts/` and remain byte-for-byte identical to the archive.

> Archived (2026-12-04, D58): this reference set is superseded by the Design Master Package (`docs/design/museum-masterplan/`) and is kept, with the hashes below, in the release archive outside Git.

For implementation and fidelity review, each direction still requires:

- source image, video, storyboard, sketch, or motion reference;
- provenance and usage rights;
- the elements to emulate and the elements explicitly not to copy;
- target desktop/mobile framing;
- typography, material, lighting, and palette notes where material;
- camera or scroll choreography;
- expected reduced-motion and non-WebGL equivalent;
- review owner and approval date.

| Direction              | Repository-relative path under `references/visual-v1/` |     Bytes | SHA-256                                                            |
| ---------------------- | ------------------------------------------------------ | --------: | ------------------------------------------------------------------ |
| Arrival                | `concepts/01_arrival_editorial_sculptural.png`         | 2,767,854 | `e33e354b4bb91a1abfff95a38ba8dcbb5ddd4acc1a79f13243919a119bb7a1d7` |
| Eclipse                | `concepts/02_eclipse_architectural_transition.png`     | 1,941,365 | `b4464ba67f38b697ba204effab5517fb2ad88fc8232ecc1c38cc062508ceb355` |
| Shadow Gallery         | `concepts/03_shadow_gallery.png`                       | 2,220,577 | `2ec229bb446b364be4e9974482bfc732df14c30556b30430646178f93ce67717` |
| Freight Unfold         | `concepts/04_freight_unfold.png`                       | 2,026,638 | `06396954d6d06fd1b58612ccb5488ee3502a196ad061c52f0bcc3754c715ad22` |
| The Maker / Commission | `concepts/05_the_maker_commission.png`                 | 2,526,591 | `02e2352359ae60677b416d83a505537fccfb08e2503125d74ceaac7f273dab96` |

The Shadow Gallery visually maps Freight Operational Monolith, Hospitality Duality Sculpture, and Client Portal Bilingual Signal as three distinct exhibit metaphors. Freight Unfold maps the monolith into Interface, Workflow, Data, and Trust layers. These forms, labels, diagrams, logos, security symbols, and interface details are illustrative and not verified production data.

### Owner portrait boundary

| Archive-only path                                     |     Bytes | SHA-256                                                            | Status                                                                                                                                                                                                                            |
| ----------------------------------------------------- | --------: | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `identity/billy_portrait_owner_supplied_original.png` | 1,587,837 | `c54099cfef6017b198d217e95fafdf0810cd50e0352800724ae7f2f8e625b98b` | Owner-supplied personally identifiable media. Preserved only in the unchanged external archive; excluded from Git, review archives, public assets, deployment, and publication pending explicit owner approval for a defined use. |

The AI-rendered person and signature in concept frame 05 must not substitute for the owner photograph or be treated as verified identity material. Any later portrait use requires an explicit repository/publication decision, derivative policy, alt text, optimization plan, and revocation process.

## 5. Creative/technical separation

| Creative requirement             | Candidate implementation questions (not decisions)                                             |
| -------------------------------- | ---------------------------------------------------------------------------------------------- |
| Monumental spatial scale         | Can CSS/SVG/DOM deliver it, or is WebGL materially necessary?                                  |
| Eclipse transition               | What remains readable with motion reduced or scripting disabled?                               |
| Shadow and light                 | Can lighting be precomposed or progressively enhanced within the budget?                       |
| Freight Unfold                   | Which system relationships are factual, sanitized, and safe to reveal?                         |
| Hospitality Duality              | How are guest and staff perspectives separated without implying unverified production screens? |
| Client Portal Signal             | How is bilingual equivalence preserved without adopting concept copy as factual content?       |
| Artifact-to-editorial transition | How does focus, reading order, and URL state remain stable?                                    |
| Maker portrait                   | Is the original portrait approved for the specific repository and publication use?             |

`OPEN` — Three.js, React Three Fiber, GSAP, shaders, video, and WebGPU/WebGL are possible mechanisms only. Phase 0R1 approves none of them.

## 6. Exhibit modes

- `APPROVED` — Signature Exhibits use custom art direction when the work warrants it.
- `APPROVED` — Standard Exhibits use a constrained family of presentation presets.
- `APPROVED` — Dynamic content management does not require a full 3D editor.
- `PROPOSED` — Store a small typed presentation configuration separately from factual content and localized copy.

## 7. Creative acceptance evidence

A prototype cannot pass the creative gate without side-by-side review against approved references for:

- geometry and composition;
- light, shadow, material, and color;
- camera, scroll, transition timing, and choreography;
- type scale, line length, hierarchy, and EN/VI reflow;
- desktop/mobile framing and interaction;
- reduced-motion and non-WebGL equivalence; and
- placeholder/authentic-media labeling.

Placeholder-quality output, generic particle fields, stock 3D rooms, and technically functional scenes that miss the approved target are not final art direction.

## 8. Remaining conditions

1. Scene-level performance budgets and representative devices/browsers remain unapproved.
2. Rendering and animation dependencies remain open pending the Phase 1 creative prototype contract and later prototype evidence.
3. The original owner portrait remains archive-only until an explicit repository/publication decision.
4. Existing real-project media remains approval-pending in the application evidence registry.
5. Concept text, diagrams, logos, interface details, security symbols, signatures, and claims remain non-authoritative.

The visual-reference availability blocker is closed. These conditions do not prevent Phase 1 specification work.
