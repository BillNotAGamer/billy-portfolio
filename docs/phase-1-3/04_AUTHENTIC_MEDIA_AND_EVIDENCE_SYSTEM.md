# Authentic media and evidence system

## Implemented model

`content/project-evidence.ts` is the single typed registry for project media. It supports `approved`, `conceptual`, `pending-review`, and `rejected` publication states plus image, video, and illustration media. Every record carries localized public copy and internal provenance, rights, content-review, and redaction fields.

The public selectors return only approved or conceptual records. They omit internal provenance and rights fields. Pending and rejected records cannot reach the rendering component. Current public output contains three conceptual records and zero approved real-media records.

`EvidenceFrame` supports:

- Responsive intrinsic images rendered through `next/image`.
- Video with controls, metadata preload, inline playback, poster support, captions, and transcript support.
- No autoplay.
- Localized alt text, caption, classification, and explanatory copy.
- Conceptual plates that remain available when no real media is approved.

Unit tests prove pending exclusion, public-payload privacy, intrinsic image markup, video controls, captions, transcript support, and absence of autoplay.

## Real-media intake workflow

1. Place candidate media outside the public directory while review is incomplete.
2. Record source, capture date, owner, rights basis, expiration, and project association in the private registry record.
3. Review every frame for names, emails, identifiers, URLs, access tokens, customer or shipment data, financial values, timestamps, browser chrome, and background applications.
4. Redact at the source, then have a second reviewer verify the exported file. Blurring alone is not accepted when underlying pixels or metadata remain recoverable.
5. Prepare localized caption, alt text, classification, and transcript/captions where applicable.
6. Export images as AVIF or WebP where suitable, with PNG/JPEG only where needed; retain intrinsic dimensions and target a useful source width of at least 1600 px for desktop evidence.
7. Export video as WebM and/or MP4 with a poster and WebVTT captions. Keep clips short, muted by default, controllable, and free of essential audio-only information.
8. Name files `<project>-<chapter>-<view>-vNN.ext`.
9. After rights, content, and redaction reviews all pass, move the final file to `public/media/projects/<slug>/`, set the media fields, and change the registry state to `approved`.
10. Run unit, accessibility, responsive, no-JavaScript fallback, performance, and visual-evidence checks before publication.

## Revocation workflow

Set the record to `rejected` or `pending-review`, remove its public media path, remove the public file in a separate reviewed change, and rebuild. The public selector then excludes the record, and the case-study layout retains the conceptual fallback without an empty slot. Re-run the evidence privacy tests and verify that generated output contains neither the asset nor its internal provenance.

## Current limitation

No owner-approved real screenshot or video was available. Phase 1.3 therefore improves evidence architecture and conceptual presentation without pretending that a conceptual illustration is product evidence.
