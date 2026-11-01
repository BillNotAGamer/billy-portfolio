import { describe, expect, it } from "vitest";
import {
  getContent,
  getProject,
  getProjects,
  locales,
  publicContact,
} from "../../content/portfolio";

describe("portfolio content contract", () => {
  it.each(locales)("provides complete core content for %s", (locale) => {
    const content = getContent(locale);
    const projects = getProjects(locale);

    expect(content.hero.title).toBe("Billy Tran");
    expect(content.hero.statement.length).toBeGreaterThan(20);
    expect(content.proof.modes.experience.label).toBeTruthy();
    expect(content.proof.modes.system.label).toBeTruthy();
    expect(content.proof.modes.evidence.label).toBeTruthy();
    expect(content.caseStudy.steps).toHaveLength(5);
    expect(projects).toHaveLength(3);
    expect(new Set(projects.map(({ slug }) => slug)).size).toBe(3);
  });

  it("uses publication-safe aliases in runtime project content", () => {
    const runtimeContent = JSON.stringify(
      locales.flatMap((locale) => getProjects(locale)),
    );

    expect(runtimeContent).not.toContain("UniWave");
    expect(runtimeContent).not.toContain("Champong");
  });

  it.each(locales)("resolves all %s project slugs", (locale) => {
    for (const project of getProjects(locale)) {
      expect(getProject(locale, project.slug)).toEqual(project);
    }
  });

  it("keeps direct contact destinations explicit", () => {
    expect(publicContact.email).toMatch(/@/);
    expect(publicContact.github).toMatch(/^https:\/\//);
    expect(publicContact.linkedin).toMatch(/^https:\/\//);
  });
});
