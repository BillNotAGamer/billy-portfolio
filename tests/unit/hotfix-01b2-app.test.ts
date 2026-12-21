// @vitest-environment node
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { getCaseStudy } from "@/content/case-studies";
import { SessionEndTime } from "@/components/admin/shell";
import { DecisionSequence } from "@/components/experience/decision-sequence";
import {
  OperationalCrossSection,
  normalizeCrossSection,
} from "@/components/experience/operational-cross-section";
import {
  formatLocalTime,
  formatUtcDate,
  formatUtcDateTime,
  formatUtcTime,
} from "@/lib/admin/time";
import { reportContentDiagnostic } from "@/lib/cms/diagnostics";
import {
  CROSS_SECTION_LENS_IDS,
  CROSS_SECTION_MAX_LAYERS,
  CROSS_SECTION_MIN_LAYERS,
  parsePayload,
  publishIssues,
  type WorkPayload,
} from "@/lib/cms/payloads";
import { seedWorks } from "@/lib/cms/seed";
import { projectItemSummary } from "@/lib/cms/service";
import { scopedRoutes, scopedWorkHref } from "@/lib/preview/routes";

function freightWorkPair(): { en: WorkPayload; vi: WorkPayload } {
  const freight = seedWorks().find((w) => w.slug === "freight-operations");
  if (!freight) throw new Error("freight-operations seed missing");
  return {
    en: structuredClone(freight.payloads.en),
    vi: structuredClone(freight.payloads.vi),
  };
}

describe("HOTFIX-01B2 APP-01: OperationalCrossSection renderer", () => {
  it("renders 3-layer Freight Operations EN and VI without throwing or inventing a 4th layer", () => {
    for (const locale of ["en", "vi"] as const) {
      const study = getCaseStudy(locale, "freight-operations");
      expect(study?.interaction.kind).toBe("cross-section");
      if (!study || study.interaction.kind !== "cross-section") continue;

      const threeLayer = {
        ...study.interaction,
        layers: study.interaction.layers.slice(0, 3),
      };
      const html = renderToStaticMarkup(
        React.createElement(OperationalCrossSection, { content: threeLayer }),
      );

      expect(html).toContain('data-layer-count="3"');
      expect(html).toContain('data-lens="experience"');
      expect((html.match(/class="cross-plane /g) ?? []).length).toBe(3);
      expect(html).toContain("cross-plane--interface");
      expect(html).toContain("cross-plane--workflow");
      expect(html).toContain("cross-plane--records");
      expect(html).not.toContain("cross-plane--trust");
      expect(html).not.toContain("cross-path--secondary");
      for (const layer of threeLayer.layers) {
        expect(html).toContain(layer.label);
      }
    }
  });

  it("preserves the existing 4-layer Freight Operations experience identically", () => {
    const study = getCaseStudy("en", "freight-operations");
    if (!study || study.interaction.kind !== "cross-section") {
      throw new Error("freight cross-section missing");
    }
    const html = renderToStaticMarkup(
      React.createElement(OperationalCrossSection, {
        content: study.interaction,
      }),
    );
    expect(html).toContain('data-layer-count="4"');
    expect((html.match(/class="cross-plane /g) ?? []).length).toBe(4);
    expect(html).toContain("cross-plane--trust");
    expect(html).toContain("cross-path--secondary");
  });

  it("renders 1–2 and 5–8 legacy layer payloads safely without dropping authored layers", () => {
    const study = getCaseStudy("en", "freight-operations");
    if (!study || study.interaction.kind !== "cross-section") {
      throw new Error("freight cross-section missing");
    }
    const twoLayer = {
      ...study.interaction,
      layers: study.interaction.layers.slice(0, 2),
    };
    const twoHtml = renderToStaticMarkup(
      React.createElement(OperationalCrossSection, { content: twoLayer }),
    );
    expect(twoHtml).toContain('data-layer-count="2"');
    expect((twoHtml.match(/class="cross-plane /g) ?? []).length).toBe(2);

    const sixLayer = {
      ...study.interaction,
      layers: [
        ...study.interaction.layers,
        { label: "Telemetry", detail: "Operational audit trail" },
        { label: "Archive", detail: "Cold-storage retention" },
      ],
    };
    const sixHtml = renderToStaticMarkup(
      React.createElement(OperationalCrossSection, { content: sixLayer }),
    );
    expect(sixHtml).toContain('data-layer-count="4"');
    expect(sixHtml).toContain("cross-section__extra-layers");
    expect(sixHtml).toContain("Telemetry");
    expect(sixHtml).toContain("Archive");
  });

  it("degrades malformed legacy payloads (0 layers, missing default lens, duplicate lens IDs) with sanitized diagnostics", () => {
    const study = getCaseStudy("en", "freight-operations");
    if (!study || study.interaction.kind !== "cross-section") {
      throw new Error("freight cross-section missing");
    }
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const zeroLayer = { ...study.interaction, layers: [] };
      const zeroHtml = renderToStaticMarkup(
        React.createElement(OperationalCrossSection, { content: zeroLayer }),
      );
      expect(zeroHtml).toContain("cross-section__degraded");
      expect(warn).toHaveBeenCalled();
      const logLine = String(warn.mock.calls.at(-1)?.[0] ?? "");
      expect(logLine).toContain('"boundary":"renderer.crossSection"');
      expect(logLine).toContain('"code":"missing_layers"');

      const missingExperience = {
        ...study.interaction,
        modes: [
          { ...study.interaction.modes[1], id: "system" as const },
          { ...study.interaction.modes[2], id: "evidence" as const },
          { ...study.interaction.modes[2], id: "evidence" as const },
        ],
      };
      const norm = normalizeCrossSection(missingExperience);
      expect(norm.defaultLens).toBe("system");
      expect(norm.modes.map((m) => m.id)).toEqual(["system", "evidence"]);
      const html = renderToStaticMarkup(
        React.createElement(OperationalCrossSection, {
          content: missingExperience,
        }),
      );
      expect(html).toContain('data-lens="system"');
    } finally {
      warn.mockRestore();
    }
  });

  it("degrades DecisionSequence safely if steps array is empty (APP-06)", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const html = renderToStaticMarkup(
        React.createElement(DecisionSequence, {
          content: {
            kind: "sequence",
            visual: "portal",
            title: "Portal",
            intro: "Intro",
            controlLabel: "Step",
            signalLabels: ["A", "B"],
            steps: [],
            disclaimer: "Representative only.",
          },
        }),
      );
      expect(html).toContain("Representative only.");
      expect(warn).toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });
});

describe("HOTFIX-01B2 APP-02: CMS cross-section data contract and validation", () => {
  it("exports explicit contract constants and allows both 3-layer and 4-layer publications", () => {
    expect(CROSS_SECTION_LENS_IDS).toEqual([
      "experience",
      "system",
      "evidence",
    ]);
    expect(CROSS_SECTION_MIN_LAYERS).toBe(3);
    expect(CROSS_SECTION_MAX_LAYERS).toBe(4);

    const fourLayer = freightWorkPair();
    expect(publishIssues("work", fourLayer)).toEqual([]);

    const threeLayer = freightWorkPair();
    if (threeLayer.en.text.caseStudy?.interaction.kind === "cross-section") {
      threeLayer.en.text.caseStudy.interaction.layers =
        threeLayer.en.text.caseStudy.interaction.layers.slice(0, 3);
    }
    if (threeLayer.vi.text.caseStudy?.interaction.kind === "cross-section") {
      threeLayer.vi.text.caseStudy.interaction.layers =
        threeLayer.vi.text.caseStudy.interaction.layers.slice(0, 3);
    }
    expect(publishIssues("work", threeLayer)).toEqual([]);
  });

  it("rejects out-of-range layer counts for new publication while keeping parsePayload backward-compatible for legacy releases", () => {
    for (const count of [0, 1, 2, 5]) {
      const pair = freightWorkPair();
      for (const locale of ["en", "vi"] as const) {
        const cs = pair[locale].text.caseStudy;
        if (cs?.interaction.kind === "cross-section") {
          const base = cs.interaction.layers;
          cs.interaction.layers = Array.from({ length: count }, (_, i) => ({
            label: base[i % base.length].label,
            detail: base[i % base.length].detail,
          }));
        }
      }
      // Legacy stored releases remain readable via parsePayload without silent mutation
      expect(parsePayload("work", pair.en).success).toBe(true);
      expect(parsePayload("work", pair.vi).success).toBe(true);

      // New publications outside 3..4 layers are rejected with actionable issues
      const issues = publishIssues("work", pair);
      expect(
        issues.some(
          (i) =>
            i.path === "text.caseStudy.interaction.layers" &&
            i.message.includes("3 or 4"),
        ),
      ).toBe(true);
    }
  });

  it("rejects duplicate lens IDs, missing required default lens references, and EN/VI layer mismatch", () => {
    const dupPair = freightWorkPair();
    if (dupPair.en.text.caseStudy?.interaction.kind === "cross-section") {
      dupPair.en.text.caseStudy.interaction.modes[0].id = "system";
    }
    const dupIssues = publishIssues("work", dupPair);
    expect(
      dupIssues.some(
        (i) =>
          i.locale === "en" &&
          i.path === "text.caseStudy.interaction.modes" &&
          i.message.includes('Duplicate lens id "system"'),
      ),
    ).toBe(true);
    expect(
      dupIssues.some(
        (i) =>
          i.locale === "en" &&
          i.path === "text.caseStudy.interaction.modes" &&
          i.message.includes("experience"),
      ),
    ).toBe(true);

    const mismatch = freightWorkPair();
    if (mismatch.en.text.caseStudy?.interaction.kind === "cross-section") {
      mismatch.en.text.caseStudy.interaction.layers =
        mismatch.en.text.caseStudy.interaction.layers.slice(0, 3);
    }
    const mismatchIssues = publishIssues("work", mismatch);
    expect(
      mismatchIssues.some(
        (i) =>
          i.locale === "both" && i.path === "text.caseStudy.interaction.layers",
      ),
    ).toBe(true);
  });
});

describe("HOTFIX-01B2 APP-03: Safe CMS JSONB summary projection", () => {
  const baseDate = new Date("2026-12-10T08:00:00.000Z");

  it("projects valid active works with zero dataIssue and numeric latest updatedAt", () => {
    const pair = freightWorkPair();
    const summary = projectItemSummary({
      item: {
        id: "11111111-1111-4111-8111-111111111111",
        kind: "work",
        internalKey: "work:freight-operations",
        archivedAt: null,
        createdAt: baseDate,
      },
      drafts: {
        en: {
          version: 2,
          payload: pair.en,
          digest: "en-digest",
          updatedAt: new Date("2026-12-15T10:00:00.000Z"),
        },
        vi: {
          version: 2,
          payload: pair.vi,
          digest: "vi-digest",
          updatedAt: new Date("2026-12-16T10:00:00.000Z"),
        },
      },
      pubs: {
        en: {
          releaseId: "rel-en",
          digest: "en-digest",
          changedAt: baseDate,
          releaseNumber: 1,
        },
        vi: {
          releaseId: "rel-vi",
          digest: "vi-digest",
          changedAt: baseDate,
          releaseNumber: 1,
        },
      },
      slug: "freight-operations",
      draftSlots: [],
    });

    expect(summary.dataIssue).toBeNull();
    expect(summary.title).toBe(pair.en.text.title);
    expect(summary.order).toBe(pair.en.shared.order);
    expect(summary.status).toBe("published");
    expect(summary.updatedAt.toISOString()).toBe("2026-12-16T10:00:00.000Z");
  });

  it("isolates malformed archived and active JSONB drafts without throwing", () => {
    const malformedArchived = projectItemSummary({
      item: {
        id: "22222222-2222-4222-8222-222222222222",
        kind: "work",
        internalKey: "archived-corrupt-work",
        archivedAt: new Date("2026-12-12T00:00:00.000Z"),
        createdAt: baseDate,
      },
      drafts: {
        en: {
          version: 1,
          payload: { kind: "work", shared: { order: 99 } },
          digest: "bad-en",
          updatedAt: baseDate,
        },
        vi: {
          version: 1,
          payload: { kind: "work", shared: { order: 99 } },
          digest: "bad-vi",
          updatedAt: baseDate,
        },
      },
      pubs: {},
      slug: "archived-corrupt-work",
      draftSlots: [],
    });

    expect(malformedArchived.title).toBe("archived-corrupt-work");
    expect(malformedArchived.order).toBe(99);
    expect(malformedArchived.archivedAt).not.toBeNull();
    expect(malformedArchived.dataIssue?.code).toBe("malformed_draft");
    expect(malformedArchived.dataIssue?.invalidLocales).toEqual(["en", "vi"]);

    const missingEn = projectItemSummary({
      item: {
        id: "33333333-3333-4333-8333-333333333333",
        kind: "work",
        internalKey: "missing-en-work",
        archivedAt: null,
        createdAt: baseDate,
      },
      drafts: {
        vi: {
          version: 1,
          payload: null,
          digest: "null-vi",
          updatedAt: baseDate,
        },
      },
      pubs: {},
      slug: null,
      draftSlots: [],
    });
    expect(missingEn.title).toBe("missing-en-work");
    expect(missingEn.order).toBe(999);
    expect(missingEn.dataIssue?.code).toBe("missing_en_draft");
  });
});

describe("HOTFIX-01B2 APP-04: Deterministic Admin timestamp formatting", () => {
  it("formats UTC session timestamps identically across locales and handles local display separately", () => {
    const iso = "2026-12-17T16:45:00.000Z";
    expect(formatUtcTime(iso)).toBe("16:45 UTC");
    expect(formatUtcDate(iso)).toBe("17 Dec 2026");
    expect(formatUtcDateTime(iso)).toContain("17 Dec 2026");
    expect(formatUtcDateTime(iso)).toContain("16:45 UTC");
    expect(formatUtcTime("not-a-date")).toBe("—");

    const bangkok = formatLocalTime(iso, {
      locale: "en-GB",
      timeZone: "Asia/Bangkok",
    });
    expect(bangkok).toBe("23:45");

    const ssrHtml = renderToStaticMarkup(
      React.createElement(SessionEndTime, { expiresAt: iso }),
    );
    expect(ssrHtml).toBe(`<time dateTime="${iso}">16:45 UTC</time>`);
  });
});

describe("HOTFIX-01B2 APP-05: Private preview vs public route scoping", () => {
  it("keeps EN/VI navigation inside /admin/preview/[locale] for Museum, Studio Editorial, and Studio Immersive", () => {
    const enPreview = scopedRoutes("en", "preview");
    expect(enPreview.museumHome).toBe("/admin/preview/en");
    expect(enPreview.museumAlternateLocale).toBe("/admin/preview/vi");
    expect(enPreview.museumArchiveAnchor).toBe("/admin/preview/en#collection");
    expect(enPreview.studioEditorial).toBe("/admin/preview/en/work-with-me");
    expect(enPreview.studioEditorialAlternateLocale).toBe(
      "/admin/preview/vi/work-with-me",
    );
    expect(enPreview.studioImmersive).toBe("/admin/preview/en/studio");
    expect(enPreview.studioImmersiveAlternateLocale).toBe(
      "/admin/preview/vi/studio",
    );

    const viPreview = scopedRoutes("vi", "preview");
    expect(viPreview.museumAlternateLocale).toBe("/admin/preview/en");
    expect(viPreview.studioEditorialAlternateLocale).toBe(
      "/admin/preview/en/work-with-me",
    );
    expect(viPreview.studioImmersiveAlternateLocale).toBe(
      "/admin/preview/en/studio",
    );

    expect(
      scopedWorkHref("en", "freight-operations", "preview", {
        "freight-operations": "abc-123",
      }),
    ).toBe("/admin/preview/en/work/abc-123");
  });

  it("leaves public routes completely unchanged", () => {
    const enPublic = scopedRoutes("en", "public");
    expect(enPublic.museumHome).toBe("/en");
    expect(enPublic.museumAlternateLocale).toBe("/vi");
    expect(enPublic.studioEditorial).toBe("/en/work-with-me");
    expect(enPublic.studioEditorialAlternateLocale).toBe("/vi/work-with-me");
    expect(enPublic.studioImmersive).toBe("/en/studio");
    expect(enPublic.studioImmersiveAlternateLocale).toBe("/vi/studio");
    expect(scopedWorkHref("en", "freight-operations", "public")).toBe(
      "/en/work/freight-operations",
    );
  });
});

describe("HOTFIX-01B2 APP-06: Sanitized content diagnostics", () => {
  it("emits bounded JSON with structural metadata only", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      reportContentDiagnostic({
        boundary: "cms.listItems",
        code: "malformed_draft",
        itemId: "44444444-4444-4444-8444-444444444444",
        kind: "work",
      });
      expect(warn).toHaveBeenCalledTimes(1);
      const parsed = JSON.parse(String(warn.mock.calls[0][0]));
      expect(parsed).toEqual({
        event: "billy.content.diagnostic",
        boundary: "cms.listItems",
        code: "malformed_draft",
        itemId: "44444444-4444-4444-8444-444444444444",
        kind: "work",
      });
    } finally {
      warn.mockRestore();
    }
  });
});
