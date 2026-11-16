# Museum manifest and presentation boundary

Status PROPOSED. Shared factual identity, fixed typed content and code-owned creativity are APPROVED requirements. SceneId below is a PROPOSED journey-label taxonomy pending explicit Phase 1D reconciliation, not seven approved independent cinematic scenes. Arrival, Awakening, Eclipse, Shadow Gallery, Signature Exhibits, Artifact-to-Editorial and Maker/Commission are current proposed labels; Awakening has no newly fabricated visual source. Five approved concept directions remain targets, not screenshots/production geometry.

```ts
type SceneId =
  | "arrival"
  | "awakening"
  | "eclipse"
  | "shadow-gallery"
  | "signature-exhibits"
  | "artifact-to-editorial"
  | "maker-commission";
type SignatureKey = string; // finite code registry of accepted keys, not arbitrary string at runtime
type StandardKey = string; // finite reviewed preset registry
type WorkCapabilities =
  | {
      mode: "signature";
      key: SignatureKey;
      version: number;
      supportedVariants: string[];
      fallbackPreset: StandardKey;
      defaults: LayoutChoice;
    }
  | {
      mode: "standard";
      key: StandardKey;
      version: number;
      supportedVariants: string[];
      fallbackPreset: StandardKey;
      defaults: LayoutChoice;
    };
type LayoutChoice = {
  variant: string;
  density: "spacious" | "compact";
  frame: "portrait" | "landscape" | "square";
  emphasis: "primary" | "supporting";
};
type ExhibitPlacement = {
  slotKey: string;
  order: number;
  dependency: "required" | "optional";
  work: WorkSummary;
  selection: {
    variant: string;
    density: LayoutChoice["density"];
    frame: LayoutChoice["frame"];
    emphasis: LayoutChoice["emphasis"];
  };
  effectiveLayout: LayoutChoice;
  fallback: {
    title: Text;
    summary: Text;
    href: Path;
    media: MediaDescriptor | null;
  };
};
type MuseumManifest = PublicMeta & {
  kind: "museum-manifest";
  scenes: {
    id: SceneId;
    label: Text;
    heading: Text;
    intro: Text;
    fallback: { heading: Text; body: Text; archiveHref: Path };
  }[];
  featuredExhibition: {
    id: Id;
    title: Text;
    intro: Text;
    placements: ExhibitPlacement[];
    nextCursor: string | null;
  } | null;
  maker: {
    displayName: Text;
    headline: Text;
    portrait: MediaDescriptor | null;
    commissionLabel: Text;
    contactHref: Path;
  } | null;
};
```

Root and members carry one locale and their OWN scoped projection token (contract 05); no eligibility boolean accepted from CMS. An emitted placement is eligible at projection time; ineligible optional slot is absent, not {eligible:false,title:private}. All Work refs match locale and canonical identity. Data model does not insert a DB record for each journey scene: scene IDs/ordering/fallback structure are code-owned; localized narrative comes from approved profile/exhibition copy. Fields in this manifest are all public. No shader/camera/React component paths, execution source, storage keys, numeric Three.js settings or private asset metadata.

## Three authorities

1. Work release declares supported mode/key/version/variants/defaults and reviewed fallback from finite code registry. CMS selects supported capabilities but cannot create them. Proposed registry key names and actual registered set remain Phase 1D approval work; strings above represent registry-validated tokens, not open text.
2. Exhibition slot may select a supported variant and bounded density/frame/emphasis. It cannot change mode/key/version/facts/locale/rights. Compute effectiveLayout on server as validated override of defaults; reject conflicting or unknown override during publish.
3. Renderer implementation owns geometry, lighting, materials, camera, choreography, load strategy and input mapping. A key maps to reviewed code internally, never a dynamic import path from CMS. Code-owned T1 resources may be referenced by registry key, not arbitrary URL in manifest.

Standard Work cannot be promoted to Signature by a placement. Future Work release capability changes revalidate active placements: omit optional incompatible slot or withdraw Exhibition if required/minimum fails. Unknown key on authoring blocks publish. Removed key/version after publication uses reviewed compatible semantic fallback if available; incompatible immersive slot follows composition policy, never executes unregistered code. Registry deployment includes backward decoder or acceptance evidence; no silent new visual identity. Essential narrative and Work link remain server-rendered HTML without WebGL; reduced motion never removes content.

## Curation and payload limits

Initial manifest contains at most 12 Work summaries, one hero descriptor per summary and scene/maker copy only. Proposed structural caps: scenes exactly seven code IDs; <=12 initial placements; title<=200 and summary<=1200 Unicode scalars; no caseStudy/deepDive/outcome arrays/claim provenance/interaction payload in Gallery summaries. These are proposed payload bounds, not measured performance budgets. Follow-up fetches next eligible placement page (cursor binds Exhibition projection token/locale), selected WorkDetail and selected deep dive only after intent. No hidden eager preload of all case studies. Registry/T1 creative chunks load by code-owned scene need; semantic Archive links work without those chunks. Phase 1D sets measured byte/frame/device budgets.

Collection/Experience optional links omit full card when Work disappears; Exhibition requires every required slot and minEligibleWorks>=1 after eligibility filtering. Empty/under-minimum Exhibition yields featuredExhibition:null or query not-found, no filler geometry or unpublished fallback. An empty Collection has approved localized empty state; an Experience retains independent prose. Republish may restore optional links in active containers; withdrawn Exhibition needs new reviewed publication. Semantic fallback media obeys exact same T2/T3 eligibility. Opaque pagination cursor is validated server-side and not authority; stale token returns projection_changed and client restarts, no mixed order.

Museum and Archive render same WorkSummary fields and scoped WorkDetail; no separate creative factual record or metrics. Artifact-to-Editorial follows generated Work href preserving locale and browser focus/reading order; final transition behavior is 1D. Portrait may be null; owner original remains private/unapproved and AI Maker concept does not supply identity photo.

C-F03: work.presentation is the sole WorkCapabilities authority. Placement selection/effectiveLayout is bounded derived data validated against that exact Work projection; no independent capability object. Renderer reads placement.work.presentation, never a duplicate. C-F04: Encounter (selected artifact), Anatomy/Method (interactive analysis), Folio Core and Artifact-to-Editorial remain required creative concepts even if not separate SceneId values. Phase 1D must record proposed taxonomy changes explicitly; no accepted enum silently edited afterward.
