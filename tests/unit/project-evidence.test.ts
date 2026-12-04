import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EvidenceFrame } from "../../components/projects/evidence-frame";
import {
  getEvidenceAuditSnapshot,
  getPublicProjectEvidence,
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

  it("renders an approved raster from published variants, never through the optimiser", () => {
    const html = renderToStaticMarkup(
      createElement(EvidenceFrame, {
        id: "fixture-representative",
        image: {
          kind: "raster",
          label: "Synthetic test fixture",
          title: "Approved image",
          caption:
            "A synthetic unit-test fixture that never appears on a public route.",
          alt: "Synthetic checkerboard used to test approved media rendering.",
          context: null,
          conceptual: false,
          width: 1600,
          height: 900,
          focus: [0.5, 0.5],
          variants: [
            { url: "/media/p/fixture/768.webp", width: 768 },
            { url: "/media/p/fixture/1600.webp", width: 1600 },
          ],
        },
      }),
    );
    expect(html).toContain("Synthetic checkerboard");
    expect(html).toContain('width="1600"');
    expect(html).toContain('height="900"');
    expect(html).toContain("/media/p/fixture/768.webp 768w");
    expect(html).not.toContain("/_next/image");
    expect(html).toContain('data-evidence-classification="real-project-media"');
    expect(html).not.toContain("provenance");
  });

  it("labels a code-drawn plate as conceptual", () => {
    const html = renderToStaticMarkup(
      createElement(EvidenceFrame, {
        id: "freight-operational-plate",
        image: {
          kind: "illustration",
          key: "freight-operational-plate",
          label: "Conceptual operational plate",
          title: "Action → workflow → record → trust",
          caption: "An editorial model.",
          alt: "Layered conceptual diagram.",
          context: "Explanatory model",
          conceptual: true,
        },
      }),
    );
    expect(html).toContain(
      'data-evidence-classification="conceptual-editorial-illustration"',
    );
    expect(html).toContain('role="img"');
    expect(html).toContain("Explanatory model");
  });
});
