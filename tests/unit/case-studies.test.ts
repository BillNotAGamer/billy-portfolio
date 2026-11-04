import { describe, expect, it } from "vitest";
import { getCaseStudy } from "../../content/case-studies";
import { getProjects, locales } from "../../content/portfolio";
import { getPublicEvidenceById } from "../../content/project-evidence";

describe("Phase 1.2 case-study content contract", () => {
  it.each(locales)(
    "provides a substantive case study for every %s project",
    (locale) => {
      for (const project of getProjects(locale)) {
        const study = getCaseStudy(locale, project.slug);

        expect(study.slug).toBe(project.slug);
        expect(study.navigation).toHaveLength(4);
        expect(study.context.constraints.length).toBeGreaterThanOrEqual(3);
        expect(study.responsibility.points.length).toBeGreaterThanOrEqual(3);
        expect(study.system.decisions.length).toBeGreaterThanOrEqual(3);
        expect(study.outcomes.items.length).toBeGreaterThanOrEqual(3);
        const evidence = getPublicEvidenceById(study.evidenceId, locale);
        expect(evidence?.copy.caption.length).toBeGreaterThan(80);
      }
    },
  );

  it("keeps all public evidence explicitly bounded and publication-safe", () => {
    for (const locale of locales) {
      for (const project of getProjects(locale)) {
        const study = getCaseStudy(locale, project.slug);
        const evidence = getPublicEvidenceById(study.evidenceId, locale);

        expect(evidence?.publication).toBe("conceptual");
        expect(evidence?.classification).toBe(
          "conceptual-editorial-illustration",
        );
        expect(evidence?.copy.caption.toLowerCase()).toMatch(
          /\b(no|not)\b|không/,
        );
      }
    }
  });

  it("uses one signature cross-section and differentiated supporting sequences", () => {
    expect(getCaseStudy("en", "freight-operations").interaction.kind).toBe(
      "cross-section",
    );
    expect(
      getCaseStudy("en", "hospitality-platform").interaction,
    ).toMatchObject({ kind: "sequence", visual: "hospitality" });
    expect(
      getCaseStudy("en", "logistics-client-portal").interaction,
    ).toMatchObject({ kind: "sequence", visual: "portal" });
  });
});
