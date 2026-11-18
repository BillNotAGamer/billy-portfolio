# Media, hosted-video and credential DTOs

Status PROPOSED typed boundaries implementing accepted security direction while retaining pending policies/provider decisions. Logical route examples are proposals, not new routes. No new storage system or domain table is required.

## Media allowlists

```ts
type MediaCopy = {
  locale: Locale;
  label: Text;
  title: Text;
  alt: Text;
  caption: Text;
  context: Text | null;
  transcript: Text | null;
};
type GovernedRaster = {
  kind: "raster";
  id: Id;
  usageRef: string;
  scopeDigest: string; // opaque v1 commitment to safe exact-use scope, not authorization
  cropVersion: number;
  transformVersion: number;
  width: number;
  height: number;
  format: "jpeg" | "png" | "webp";
  copy: MediaCopy;
  classification:
    | "real-project-media"
    | "conceptual-editorial-illustration"
    | "owner-identity";
  eligibility: "published";
  expiresAt: Instant | null;
};
type T1Descriptor = {
  kind: "creative-asset";
  deliveryClass: "T1";
  legacyEvidenceId: string | null; // original evidenceId for legacy illustrations
  useKey: string; // stable editorial slot, not a T1 DB usage permission
  resourceKey: string;
  resourceVersion: number;
  copy: MediaCopy;
  illustrationAspectRatio: string | null;
};
type T2Descriptor = GovernedRaster & {
  deliveryClass: "T2";
  policy: { id: string; version: number; acceptedMaxStaleSeconds: number };
  delivery: {
    reference: SafeHttps | Path;
    version: string;
    optimization: "approved-public";
  };
};
type T3Descriptor = GovernedRaster & {
  deliveryClass: "T3";
  policy: { id: string; version: number };
  delivery: {
    reference: Path;
    version: string;
    optimization: "direct-protected";
    cache: "no-store";
  };
};
type MediaDescriptor = T1Descriptor | T2Descriptor | T3Descriptor;
type T4Descriptor = {
  context: "preview";
  contractVersion: 1;
  deliveryClass: "T4";
  kind: "raster-preview";
  assetRef: string;
  itemId: Id;
  locale: Locale;
  draftVersion: number;
  useKey: string;
  cropVersion: number;
  transformVersion: number;
  copy: MediaCopy;
  width: number;
  height: number;
  delivery: {
    reference: Path;
    optimization: "direct-protected";
    cache: "no-store";
  };
};
```

T1 keys resolve through reviewed code/static registry; never force fonts/geometry/shaders into media_asset or accept CMS-created executable asset keys. Existing conceptual illustration can use T1 code illustration key; caption/disclaimer remains localized eligible editorial copy, not proof of production UI. T4 cannot inhabit MediaDescriptor. Pending/rejected/missing media is omitted/null, no public ID/title/reservation for candidate. Public scopeDigest commits only to exact safe use inputs in contract 04; rights notes/private sources are not inputs to this public digest. Private approval attestation separately gates it and never enters DTO. All descriptors are constructed after live scope/locale/expiry/revocation checks, not based on supplied eligibility string.

deliveryClass in private validated asset policy plus usage policy forms effective class; tighter use may restrict T2 -> T4, never relax T3 without separate owner-approved policy/new usage/version/URL. media_asset.provenance stores versioned private processing/policy descriptor; media_usage.rights_scope stores exact use/policy constraints; release_media.public_description freezes safe approved geometry/copy/version. These fit existing 1A JSON boundaries; final physical field placement is implementation-reviewed, not a migration. T1 bypasses persistence as code resources. No wholesale private metadata export.

T2 issued only if rights and owner/provider accepted stale-cache window actually fit every origin/CDN/browser/optimizer. acceptedMaxStaleSeconds is a recorded accepted value, not default approval of 300s candidate. Missing accepted policy blocks T2 publication; never downgrade T3 for speed. Revoking T2 stops new projections and starts purge/deny, but old public URLs may survive approved window; no G1. T3 reference proposal /media/published/{opaque-use-version}, tied server-side to active item/locale/release/use/scope; no storage locator/signed-origin redirect. T4 proposal /admin/media/preview/{opaque-ref} is distinct, live session/owner gate on every request. Opaque IDs/paths/digests are not bearer permission.

T3/T4 use per-image Image unoptimized or proven direct loader; manually requesting /_next/image with protected source must be rejected by optimizer route configuration/allowlists. Never expose storage key or accept transform/query parameters. HEAD performs same gate; Range ignored with full 200 after gate, Accept-Ranges none; conditional headers ignored after gate, no ETag/Last-Modified/304. Protected responses no-store/nosniff/CORP same-origin and typed raster per 1B. T1/T2 may use optimization only under correct policy. G1/G2 only T3, server cutoff not external-buffer/download recall. Missing required evidence withdraws direct release per 1A; no original/private-media substitution. Cosmetic optional hero may be null only if publication schema explicitly allowed absence; referenced approved evidence cannot be silently dropped to bypass revocation.

## HostedVideoReference

```ts
type HostedVideoReference = {
  kind: "hosted-video";
  schemaVersion: 1;
  id: Id;
  work: WorkRef;
  locale: Locale;
  providerKey: string;
  videoId: string; // registry grammar, not URL
  title: Text;
  description: Text;
  poster: MediaDescriptor;
  captions: { language: Locale; availability: "available" | "unavailable" }[];
  transcript: Text; // required published-locale accessible equivalent
  consent: "click-to-load-third-party";
  publication: "published";
  externalRecall: "provider-controlled";
};
```

ProviderKey must be registered code allowlist entry; provider-specific ID grammar/length/canonical form, permitted embedding origins and restricted permissions are reviewed registry data. No provider selected now; unknown key fails validation. Never accept iframe HTML, arbitrary oEmbed/import URL or script. Public reference emitted only while exact Work/locale/use permission remains eligible; captions records must truthfully represent both en/vi availability with no fabricated tracks. New video IDs for supported provider are Admin content changes and require no source edit/redeploy; adding a provider requires reviewed integration/CSP. Before consent serve approved first-party poster/transcript only, no DNS/preconnect/thumbnail/widget to provider. Code builds embed from key/ID after click using registry origin template. Removed reference stops issuing data; external URLs/loaded iframe cannot offer T3 immediate revocation. Sensitive evidence requiring G1 cannot be published through this public external path. Product path remains PROPOSED pending final owner acceptance; direct upload/transcoding deferred, existing code-owned video fixture behavior retained for parity.

## Unified Credential

```ts
type CredentialBase = PublicRecord & {
  kind: "credential";
  title: Text;
  issuedAt: string | null;
  expiresAt: string | null;
  wording: Text;
  qualifier: Text;
  preview: MediaDescriptor | null;
};
type Credential = CredentialBase &
  (
    | {
        category: "certification";
        issuer: Text;
        verification: Verification;
        certificationName: Text;
      }
    | {
        category: "language";
        issuer: Text | null;
        language: Text;
        scheme: Text | null;
        level: Text;
        basis: "evidence-backed" | "self-described";
        verification: Verification;
      }
    | {
        category: "capability";
        issuer: null;
        capability: Text;
        verification: { state: "self-described"; proofHref: null };
      }
  );
type Verification =
  | { state: "verified"; proofHref: SafeHttps | null }
  | { state: "unverified"; proofHref: null }
  | { state: "expired" | "revoked"; proofHref: null };
```

Verified state requires current evidence review + epoch + expiry eligibility, not just URL presence. If no public verification URL exists a verified record needs other actual reviewed evidence; never invent a URL. Expired/revoked record emitted only with independently reviewed neutral wording/preview that does not imply current verification; otherwise omit entire Credential. Remove verified badge AND proof link. Language self-described never uses verified state; formal certification requires issuer/name/source review. Safe HTTPS issuer URL parser rejects credentials/control chars, unsafe schemes, localhost/private hosts and token-bearing links; exact host allowlist and reviewed issuer destination, no remote import/fetch. Do not follow arbitrary redirects server-side. Public new-tab link uses rel=noopener noreferrer, escaped text. Optional certificate raster requires separate rights/redaction/use review and T2/T3 policy; embedded outdated badge cannot bypass expiry. No V1 arbitrary PDF upload/serving. No actual credentials seeded by this document.
