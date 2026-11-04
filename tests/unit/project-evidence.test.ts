import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EvidenceFrame } from "../../components/projects/evidence-frame";
import {
  getEvidenceAuditSnapshot,
  getPublicProjectEvidence,
  type PublicEvidenceAsset,
} from "../../content/project-evidence";

describe("Phase 1.3 project evidence gate", () => {
  it("publishes conceptual studies while excluding every pending real asset", () => {
    const audit = getEvidenceAuditSnapshot();
    expect(
      audit.filter(({ publication }) => publication === "pending-review"),
    ).toHaveLength(3);

    for (const projectId of [
      "freight-operations",
      "hospitality-platform",
      "logistics-client-portal",
    ] as const) {
      for (const locale of ["en", "vi"] as const) {
        const publicAssets = getPublicProjectEvidence(projectId, locale);
        expect(publicAssets).toHaveLength(1);
        expect(publicAssets[0].publication).toBe("conceptual");
        expect(publicAssets[0].copy.alt).toBeTruthy();
        expect(JSON.stringify(publicAssets)).not.toMatch(
          /provenance|rights|source|pending-review/,
        );
      }
    }
  });

  it("renders an approved responsive image with intrinsic geometry and caption", () => {
    const imageEvidence = {
      id: "freight-operational-plate",
      projectId: "freight-operations",
      chapter: "evidence",
      classification: "real-project-media",
      publication: "approved",
      copy: {
        label: "Synthetic test fixture",
        title: "Approved image",
        caption:
          "A synthetic unit-test fixture that never appears on a public route.",
        alt: "Synthetic checkerboard used to test approved media rendering.",
      },
      media: {
        kind: "image",
        src: "/media/projects/synthetic-fixture.png",
        width: 1600,
        height: 900,
      },
    } satisfies PublicEvidenceAsset;

    const html = renderToStaticMarkup(
      createElement(EvidenceFrame, {
        evidence: imageEvidence,
        locale: "en",
      }),
    );
    expect(html).toContain("Synthetic checkerboard");
    expect(html).toContain('width="1600"');
    expect(html).toContain('height="900"');
    expect(html).toContain("Synthetic test fixture");
    expect(html).not.toContain("provenance");
  });

  it("renders approved video with controls, captions, and no autoplay", () => {
    const videoEvidence = {
      id: "portal-localization-study",
      projectId: "logistics-client-portal",
      chapter: "evidence",
      classification: "real-project-media",
      publication: "approved",
      copy: {
        label: "Synthetic test fixture",
        title: "Approved video",
        caption:
          "A synthetic unit-test fixture that never appears on a public route.",
        alt: "Synthetic video used to test accessible media rendering.",
        transcript: "Synthetic transcript.",
      },
      media: {
        kind: "video",
        sources: [{ src: "/media/projects/fixture.webm", type: "video/webm" }],
        width: 1280,
        height: 720,
        poster: "/media/projects/fixture-poster.png",
        captions: {
          en: "/media/projects/fixture-en.vtt",
          vi: "/media/projects/fixture-vi.vtt",
        },
      },
    } satisfies PublicEvidenceAsset;

    const html = renderToStaticMarkup(
      createElement(EvidenceFrame, {
        evidence: videoEvidence,
        locale: "vi",
      }),
    );
    expect(html).toContain("<video");
    expect(html).toContain("controls");
    expect(html).toContain('preload="metadata"');
    expect(html).toContain('srcLang="vi"');
    expect(html).toContain("Synthetic transcript");
    expect(html).not.toContain("autoplay");
  });
});
