# Proposed logical ERD

Status: PROPOSED. See the catalog for exact composite FKs, checks and nullable edges. A release is for one identity and one locale. Cardinality zero means a new/private/unpublished identity can exist without that child.

```mermaid
erDiagram
    administrator ||--o{ content_item : creates
    administrator ||--o{ audit_event : performs
    administrator ||--o{ operation_receipt : owns
    content_item ||--o{ work_slug : reserves_for_work
    content_item ||--o{ content_draft : authors_per_locale
    content_item ||--o{ content_release : snapshots_per_locale
    content_item ||--o{ publication : exposes_per_locale
    content_draft ||--o{ media_usage : scopes
    content_release o|--o{ content_draft : base_for
    content_release o|--o| publication : active_pointer
    content_release ||--o{ release_relation : freezes_order
    content_item ||--o{ release_relation : target_work
    media_asset ||--o{ media_usage : permits_specific_use
    content_release ||--o{ release_media : freezes_description
    media_usage ||--o{ release_media : authorizes
    content_item o|--o{ audit_event : target
    content_release o|--o{ audit_event : release_target
    media_asset o|--o{ audit_event : asset_target
    content_release o|--o{ operation_receipt : result
    content_item o|--o{ operation_receipt : target
```

`content_item.kind` supplies the domain specializations: Work, Collection, Exhibition, Professional Experience, Credential, Profile. This is a fixed union, not arbitrary polymorphic foreign keys: all relations have real target FKs; source/target kind combinations are checked transactionally. Credentials share one category discriminator. Profile is singleton. For each item there are at most two draft rows and two publication rows; releases are append-only. One release is active at most once because its item/locale is fixed and publication has a composite PK.

No standalone section, claim, approval or derivative entity appears: editorial blocks and material-claim attestations belong to the exact snapshot; usage permission is media_usage; delivery derivatives are deferred. Draft relations are private validated input; public relationships exist only as release_relation rows written during publication.

## R1 integrity annotations

Table count remains twelve. content_release additionally owns private_claim_manifest (immutable, never public). Source revocations are retained audit_event records; bounded active-manifest scans locate exact dependent releases without current drafts. No new provenance table or sentence-level claim entity.

media_usage requires UNIQUE(id,item_id,locale,use_key,scope_digest). release_media carries those matching non-null item/locale/use/scope fields and has FK(release_id,item_id,locale) -> content_release(id,item_id,locale) AND FK(usage_id,item_id,locale,use_key,scope_digest) -> media_usage(id,item_id,locale,use_key,scope_digest). PK(release_id,use_key) and UNIQUE(release_id,usage_id) remain. Existing cardinalities do not change. Permission status/expiry/rights are live transaction/read checks, not FK guarantees.

release_relation has dependency required/optional, restricted to optional for collection_member/experience_work. Exhibition payload owns minimum eligible count and compact-layout policy. Required placement/minimum failure withdraws only that Exhibition locale; optional omissions preserve independently valid containers. Placement presentation selects only capabilities supported by current Work release and code registry.
