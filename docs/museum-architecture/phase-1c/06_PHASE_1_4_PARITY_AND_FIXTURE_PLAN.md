# Phase 1.4 parity and fixture plan

Status PROPOSED fixture specification based on actual repository content/types/components/tests, not generated runtime fixtures or migrated content. Base application sources unchanged since accepted foundation; future fixture capture pins commit and source checksums. Existing content is authoritative for factual copy; descriptive concept images are not sources of project facts.

## Six locale/Work fixture selectors

Each fixture resolves getProjects(locale), getCaseStudy(locale,slug), getPublicProjectEvidence(slug,locale), getContent(locale); resolves VI object spreads before comparing. Fixture IDs are future deterministic import IDs, not invented production database records.

| Selector                   | Exact title / summary assertion                                                       | Interaction and qualifier assertions                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| en/freight-operations      | Freight Operations Platform; index 01; flagship true; evidenceStatus approval-pending | cross-section modes experience/system/evidence, four layers; qualifier includes production metrics are not available for publication |
| vi/freight-operations      | Nền tảng Vận hành Vận tải; same slug/index/flagship                                   | localized constraints/contribution/modes; outcome qualifier says chưa có số liệu từ hệ thống thực tế để công bố                      |
| en/hospitality-platform    | Hospitality Brand & Reservation Platform; index 02                                    | sequence visual hospitality, signals GUEST/STAFF; conversion, booking-volume and efficiency metrics unavailable                      |
| vi/hospitality-platform    | Nền tảng Thương hiệu & Đặt bàn; same slug/index                                       | localized KHÁCH/NHÂN VIÊN signals; all decisions/steps and unavailable-metrics qualifier retained                                    |
| en/logistics-client-portal | Bilingual Logistics Client Portal; index 03                                           | sequence visual portal, EN/VI signals; support, usage, security and performance outcomes not independently measured                  |
| vi/logistics-client-portal | Cổng Khách hàng Logistics Song ngữ; same slug/index                                   | localized steps, REST/200 fictional signal remains inert; no real customer/token/endpoint                                            |

Full fields (not just assertions above) must match resolved source recursively: Project slug/index/title/category/summary/scope/technologies/highlights/evidence/flagship; CaseStudy cover/navigation/context/responsibility/experience/system/outcomes/evidenceId/relatedLabel/relatedAction/interaction and every nested label/annotation/step/layer/disclaimer. Missing flagship normalizes false, sections [] and deepDive null, without changing semantic copy. Do not infer project Museum dependencies from historical technology strings.

Representative valid partial JSON fixture (fragment of normalized WorkSummary, deliberately not a complete DTO):

```json
{
  "locale": "en",
  "slug": "freight-operations",
  "title": "Freight Operations Platform",
  "index": "01",
  "evidenceStatus": "approval-pending",
  "flagship": true
}
```

Complete future fixture must add PublicMeta, stable identity/ref, summary/scope/tags, approved capabilities and eligible media; do not pretend the fragment passes full validator. Registry identifiers remain review inputs, not invented Signature implementations. Invalid variants: locale vi with English draft fallback; freight scopeDigest copied into portal use; pending freight-product-media-pending returned publicly; invented result metric; arbitrary signature component path; T4 inside public gallery; proof URL javascript:; unsupported provider key/iframe source. Expected denial paths mapped in contract 07.

## Evidence fixture mapping

| Work                    | Public conceptual illustration | Private candidate excluded        |
| ----------------------- | ------------------------------ | --------------------------------- |
| freight-operations      | freight-operational-plate      | freight-product-media-pending     |
| hospitality-platform    | hospitality-reservation-study  | hospitality-product-media-pending |
| logistics-client-portal | portal-localization-study      | portal-product-media-pending      |

Exactly one conceptual illustration per Work per locale; public copy label/title/caption/alt/context/transcript preserved including explicit conceptual/fictionalized boundaries. Preserve 16/9 illustration aspect ratio and code-owned illustration treatment. Candidate has no media/rights established and never becomes a public descriptor. Public output excludes raw provenance/source/rights notes. Existing evidence publication conceptual maps to T1 code illustration + reviewed localized copy, not authentic screenshot. Future private asset migration requires rights review, not inherited universal approval.

Synthetic unit image/video fixtures are test-only and remain test-only. Existing EvidenceFrame uses Next Image and video controls/playsInline/preload metadata/caption track/transcript, no autoplay. Future T3/T4 adapter must use direct-protected convention while preserving geometry/caption/accessibility; T1/T2 optimization can remain where valid. Hosted-video path is new typed content proposal, not reclassification of synthetic fixtures as real demonstrations. No owner portrait/source ZIP imported.

## Component and route parity

CaseStudyExperience consumes Project/CaseStudyRecord, renders context/experience/system/evidence anchor sections, role points, operational cross-section or decision sequence, freight WorkflowTrace, outcomes qualifier, publication note and cyclic related card. Preserve exact editorial content, keyboard roles/input labels/focus, sticky-anchor clearance, reduced motion and semantic reading order. HomePage/SelectedWork/ProofExperience retain localized editorial copy and meaningful fallbacks; no CMS scene engine replaces them in specification phase. Archive adapter maps new DTO to existing props before any switch; renderer never imports private editor DTO.

Routes: / -> /en, /en and /vi, work indexes and six case-study pairs unchanged; localized metadata title/summary and noindex retained. Both current locales available => same-slug locale switch. Related cycle freight -> hospitality -> portal -> freight preserved when eligible; missing target removes complete related card/action instead of showing wrong CTA. Dynamic content must remove hardcoded total 03 only in a separately approved implementation with regression/visual evidence, not a silent content rewrite now.

## Future capture/compare procedure

1. In isolated authorized implementation, capture resolved static objects for all six selectors and global copy; hash source files and record HEAD/locale. No evidence-writing suite in protected main.
2. Build file-backed adapter to these DTOs with deterministic fixture identity mapping, null/default rules and safe media mapping. Compare complete recursive values and array order, separately listing authorized transformations (names/defaults/generated hrefs; no lost source fields).
3. Build persistence adapter from reviewed private import/draft approvals; compare same DTO snapshots, not DB rows. Pending real media still absent; no claim/private notes in HTML/RSC/meta.
4. Prove visual/behavioral parity using tests/unit/content.test.ts, case-studies.test.ts, project-evidence.test.ts and tests/e2e/phase-1-3.spec.ts, phase-1-4-showcase.spec.ts. Include desktop/mobile EN/VI, no-JavaScript essential prose, keyboard/focus, reduced motion, captions/transcript, 200% zoom/reflow and no serious Axe findings. Existing baseline focus flake remains documented, not resolved here.
5. Backend vertical slice and creative prototype consume SAME reviewed DTO fixture set; compare release/projection tokens when publications change. No read-source switch, migration or render implementation authorized by this plan.

## Deterministic legacy evidence mapping (C-F04)

For each en/vi source evidence record preserve legacy ID as public descriptor id and stable useKey = evidence:<legacyId>; no localized identity suffix. Bind same Work ID + locale separately. Approved conceptual mapping:

- freight-operational-plate -> freight-operations, T1 resourceKey legacy-freight-operational-plate.
- hospitality-reservation-study -> hospitality-platform, T1 resourceKey legacy-hospitality-reservation-study.
- portal-localization-study -> logistics-client-portal, T1 resourceKey legacy-portal-localization-study.

These resource keys are proposed code adapter aliases for existing illustration treatments, not new geometry. T1Descriptor gains legacyEvidenceId and useKey; CaseStudy.evidence ordered list is resolved deterministically from original evidenceId using this mapping. Copy all localized label/title/alt/caption/context/transcript and 16/9 aspect unchanged. T1 is code-owned and does not fabricate media_usage persistence; stable useKey is editorial binding, not permission or DB FK. Missing/unknown ID fails parity validation, never substitutes another illustration. Other pending IDs map to private candidate import identity only, no public descriptor/use approval. Verify six resolved evidence descriptors (three IDs times two locales), with exact identity/copy and source chapter retained privately for adapter placement. Existing generic raster descriptors use actual usageRef/scopeDigest; never pretend T1 conceptual art is a production screenshot.
