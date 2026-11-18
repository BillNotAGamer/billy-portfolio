# Public, administrator and preview data contracts

Task MUSEUM-P1C-DATA-CONTRACT-001; 2026-11-16 Asia/Bangkok. Status: PROPOSED typed specification, not executable schemas. Accepted 1A/1B invariants bind every projection; provider/resource/product policy statuses remain unchanged. TypeScript below is illustrative documentation. All objects are exact allowlists: reject unknown fields at input; construct output explicitly, never spread DB rows.

## Common version-1 vocabulary

```ts
type Locale = "en" | "vi";
type Id = string; // opaque public content identity; UUID-compatible validator
type Slug = string; // canonical lower-case ASCII kebab, 1..120
type Text = string; // bounded plain NFC text, never HTML
type Instant = string; // canonical UTC YYYY-MM-DDTHH:mm:ss.sssZ
type Path = string; // generated same-origin route, not arbitrary input
type PublicMeta = {
  contractVersion: 1;
  context: "public";
  locale: Locale;
  projectionToken: ProjectionToken; // scoped version marker, never authorization
  availableLocales: Locale[]; // current eligible variants only
};
type WorkRef = { id: Id; slug: Slug; locale: Locale; href: Path };
type PublicRecord = PublicMeta & { id: Id; publication: "published" };
type CopySection = { eyebrow: Text; title: Text; body: Text };
type EvidenceStatus =
  "documented" | "editorial" | "illustration" | "approval-pending";
type Outcome = { statement: Text; qualifier: Text | null };
```

PublicRecord means eligible at projection time, not a promise of future access. No draft/rejected status appears as a public object; absence is not a placeholder containing private title. evidenceStatus describes historical evidence limitations, not whether Work itself is published. projectionToken is generated from current participating pointer/generation/policy versions server-side; no historical release endpoint is exposed. ID is stable across locale, slug rename and exhibit mode; no second identity for case study/deep dive.

## Work allowlist

```ts
type WorkSummary = PublicRecord & {
  ref: WorkRef;
  index: Text;
  title: Text;
  category: Text; // current industry/type display copy
  summary: Text;
  scope: Text;
  technologies: Text[];
  highlights: Text[];
  evidenceStatus: EvidenceStatus;
  flagship: boolean;
  hero: MediaDescriptor | null; // defined in contract 03; eligible only
  presentation: WorkCapabilities; // contract 02
};
type CaseStudy = {
  schemaVersion: 1;
  cover: { runningLabel: Text; proposition: Text; introduction: Text };
  navigation: {
    id: "context" | "experience" | "system" | "evidence";
    label: Text;
  }[];
  context: CopySection & { constraints: Text[] };
  responsibility: CopySection & { points: Text[] };
  experience: CopySection;
  system: CopySection & {
    decisions: { index: Text; title: Text; body: Text }[];
  };
  outcomes: { eyebrow: Text; title: Text; qualifier: Text; items: Text[] };
  interaction: EditorialInteraction;
  evidence: MediaDescriptor[];
  relatedLabel: Text;
  relatedAction: Text;
  sections: ContentBlock[]; // optional additional sections; [] for baseline
};
type TechnicalDeepDive = {
  schemaVersion: 1;
  title: Text;
  intro: Text;
  blocks: ContentBlock[];
};
type WorkDetail = WorkSummary & {
  caseStudy: CaseStudy;
  technicalDeepDive: TechnicalDeepDive | null;
  relatedWorks: WorkSummary[]; // eligible same-locale only, bounded to 3
  outcomes: Outcome[]; // approved wording only, no unsupported measurements
};
```

CaseStudy.context is business problem; responsibility supplies actual role/contribution without embellishment; system/interaction describe workflow and engineering choices. Formal additional industry filtering/taxonomy is deferred; category remains editorial text. Publish requires summary and case study, not deep dive. Missing deep dive is null, no broken route/link. Material factual wording can be present only after exact approval and immutable private source checks; public DTO never carries provenance/approval metadata. Related action must be bound to its actual target; if baseline cyclic target is missing, omit its whole card/action rather than attach its wording to another Work.

EditorialInteraction exact union: cross-section has kind,title,intro,controlLabel,disclaimer,modes[{id:experience|system|evidence,label,kicker,title,body,annotation}],layers[{label,detail}]; sequence has kind,title,intro,controlLabel,disclaimer,visual:hospitality|portal,signalLabels:[Text,Text],steps[{label,title,body,signal}]. This is inert localized editorial content, not renderer code. Existing mode IDs and sequence order preserved.

## Other public models

All record objects below include PublicRecord; arrays contain eligible members only. ArchiveIndex root uses PublicMeta without synthetic DB identity.

- ArchiveIndex: kind archive-index; title; intro; works WorkSummary[]; collections Collection[]; exhibitions Exhibition[]; experiences ProfessionalExperience[]; credentials Credential[]; profile nullable PublicProfile; nextCursor nullable string. <=24 Works/page, optional domain lists requested explicitly, no recursive WorkDetail.
- Collection: kind collection; title; intro; sections ContentBlock[]; members WorkSummary[]; emptyState nullable Text. Empty allowed; omit complete unavailable cards.
- Exhibition: kind exhibition; title; intro; sections ContentBlock[]; placements ExhibitPlacement[]; composition {minEligibleWorks:number,layoutPolicy:compact}. Emit eligible composition only.
- ProfessionalExperience: kind experience; organizationAlias; role; startDate YYYY-MM-DD; nullable endDate; contribution Text[]; qualifier; relatedWorks WorkSummary[]. Independent prose survives optional Work loss.
- PublicProfile: kind profile; displayName; headline; biography ContentBlock[]; contact {email nullable string,github nullable SafeHttps,linkedin nullable SafeHttps}; portrait nullable MediaDescriptor; editorialCopy EditorialCopyV1. Public contact does not identify admin account.
- Credential exact category union in contract 03; MuseumManifest root PublicMeta in 02.

EditorialCopyV1 retains exactly the localized PortfolioContent tree in content/portfolio.ts: meta/nav/hero/work/proof/perspective/contact/footer/workIndex/caseStudy and their current nested keys/arrays. This is a frozen baseline UI-copy schema, not arbitrary JSON. A field-by-field parity adapter must preserve it; no CMS-defined template/component names. All Text/URL fields validated. Museum/Archive public indexability is a product capability; existing robots noindex remains until owner authorizes indexing policy change.

## Structured content blocks

Every ContentBlock has {id,type,version:1}; unique stable IDs per document. Exact fields:

- richText: nodes of restricted paragraph text runs, level-2/3 headings, ordered/unordered Text lists. Run {text,marks emphasis/strong,nullable SafeLink}; no HTML/style.
- imageGallery: ordered nonempty items {media:MediaDescriptor,caption:Text}, maximum 100.
- video: reference HostedVideoReference, never iframe HTML.
- technicalDiagram: exactly one reviewed diagramKey or inert graph {nodes:{id,label}[],edges:{from,to,label}[]}; required equivalent description.
- engineeringDecision: index,title,context,choice,alternatives Text[],consequences Text[].
- evidenceCallout: tone neutral/limitation/evidence, statement, nullable qualifier and MediaDescriptor; resolve private claim key into approved wording only.

SafeLink union: generated internal route, reviewed HTTPS URL, or explicitly typed public mailto contact. No javascript/data/file/custom executable schemes. Gallery T4 impossible publicly. v2 schema requires tested upcaster/decoder for v1; published bytes stay immutable, authoring conversion creates new draft approval. Unsupported versions block publishing/return generic unavailable; do not silently drop narrative.

## Admin allowlists

These DTOs require live enabled-owner authorization, are no-store and MUST NOT be reused as public props. They still exclude private manifests, confidential source IDs/documents, storage keys, raw rights notes, admin subject/session/recovery data. Sensitive server review uses opaque review handles with minimal safe attestation summaries; private evidence storage/proofing is not a client row export.

```ts
type ValidationWarning = {
  code: string;
  path: string;
  severity: "error" | "warning";
  message: Text;
};
type PublicationStatus = {
  context: "admin";
  contractVersion: 1;
  itemId: Id;
  locales: {
    locale: Locale;
    draftVersion: number | null;
    state: "draft-only" | "published" | "unpublished";
    generation: number;
    activeReleaseLabel: Text | null;
    approval: "missing" | "stale" | "approved";
    blockers: ValidationWarning[];
  }[];
};
type ContentDraft = {
  context: "admin";
  contractVersion: 1;
  schemaVersion: 1;
  itemId: Id;
  kind:
    | "work"
    | "collection"
    | "exhibition"
    | "experience"
    | "credential"
    | "profile";
  locale: Locale;
  version: number;
  updatedAt: Instant;
  editable: DraftEditorialV1; // kind-discriminated fields listed below
  publication: PublicationStatus;
  warnings: ValidationWarning[];
  review: {
    handle: string;
    category: "claim" | "rights";
    state: "pending" | "approved" | "revoked";
    summary: Text;
  }[];
};
```

DraftEditorialV1 is the fixed body schema from 1A with draft references (IDs/use keys) replacing resolved public media/relations, plus exact fields in this document. WorkDraftEditor adds kind:work, summary/caseStudy/deepDive, capabilities selection, related candidates; ExhibitionEditor adds ordered slots/required flags/minimum/layout; ExperienceEditor role/alias/dates/contribution/related IDs; CredentialEditor category/issuer/dates/proof URL/claimed level and review state; ProfileEditor public identity/contact/editorial copy/portrait usage. Collection uses ContentDraft with ordered Work IDs and narrative. No arbitrary user-defined fields. Unknown kind/extra properties rejected.

MediaAssetEditor exact fields: context/admin/version,assetId,kind:image|video|diagram|illustration,classification,state:candidate|quarantined|validated|rejected|revoked,deliveryPolicyProposal,geometry|null,processingStatus,validationProfile,preview:T4Descriptor|null,reviewHandle,warnings. MediaUsageApproval: context/admin/version,usageId,itemId,locale,useKey,scopeDigest,cropVersion,transformVersion,deliveryClass:T2|T3|T4,status:pending|approved|rejected|revoked,expiresAt|null,redaction:pending|verified|not-required,rightsAttestation:pending|approved|rejected,reviewHandle,warnings. Review handle is short-lived authorized lookup reference, never authority to approve. No arbitrary original-storage download URL.

## Authenticated preview

PreviewProjection = {contractVersion:1,context:"preview",itemId,locale,draftVersion,editorial:PreviewEditorialV1,warnings:ValidationWarning[],media:T4Descriptor[],seo:null,watermark:Text}. PreviewEditorialV1 uses same kind-specific narrative schema but preview references ONLY and no public publication/href claims. Build separately, never cast WorkDetail/public manifest. Every media request rechecks session even if URL copied. Draft errors are owner-visible safe warnings; a preview may display incomplete fields marked visibly, never through public route/metadata. Context discriminators prohibit accidental interchange. Public constructor accepts eligible release projection only, never editor/preview object.

ProjectionToken is defined in contract 05; WorkSummary and WorkDetail use the SAME work-scoped token rules, not the enclosing manifest token. These clarifications do not change publication authorization.
