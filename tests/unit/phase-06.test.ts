import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BRAND } from "../../content/brand";
import {
  FACADE,
  FACADE_SOURCE_SHA256,
} from "../../components/astra/facade-lines";
import { firstFrameFiles, museumAsset } from "../../components/astra/assets";
import { brandProfile, changedPaths } from "../../lib/cms/brand";
import { publishIssues, parsePayload } from "../../lib/cms/payloads";
import { seedProfile } from "../../lib/cms/seed";
import { connectionOptions } from "../../lib/db/client";
import { uploadMaxBytes } from "../../lib/media/inspect";
import { indexable, publicMetadata, siteOrigin } from "../../lib/site";

describe("brand foundations (D49)", () => {
  const seeded = seedProfile();
  const branded = {
    en: brandProfile(seeded.en),
    vi: brandProfile(seeded.vi),
  };
  it("carries the owner's approved English sentences verbatim", () => {
    const t = branded.en.text;
    expect(t.lightCourt.identity).toBe(
      "Independent Developer & Technical Consultant",
    );
    expect(t.lightCourt.title).toBe("Worlds, built with purpose.");
    expect(t.lightCourt.statement).toBe(
      "I design and build digital products where business strategy, engineering and exceptional experiences converge.",
    );
    expect(t.threshold.title).toBe(
      "Business-minded. Design-conscious. Engineering-driven.",
    );
    expect(t.threshold.line).toBe(
      "Good design attracts. Good engineering earns trust.",
    );
    expect(t.maker.statement).toBe(
      "I don't just build interfaces. I build the systems behind them.",
    );
    expect(t.maker.philosophy).toBe("Complexity must earn its place.");
    expect(t.maker.principles).toEqual([
      "Designed with intent.",
      "Engineered with precision.",
      "Built for real value.",
    ]);
    expect(t.maker.contactLabel).toBe("Discuss a project");
    expect(t.maker.capabilityList?.map((c) => c.title)).toEqual([
      "Creative Development",
      "Full-stack Engineering",
      "Software Architecture",
      "Business Process Engineering",
      "Security & Infrastructure",
      "AI-assisted Engineering",
    ]);
  });
  it("is valid and publishable in both languages, and keeps what the owner set", () => {
    expect(publishIssues("profile", branded)).toEqual([]);
    for (const l of ["en", "vi"] as const) {
      expect(parsePayload("profile", branded[l]).success).toBe(true);
      expect(branded[l].shared).toEqual(seeded[l].shared);
      expect(branded[l].text.maker.name).toBe(seeded[l].text.maker.name);
      expect(branded[l].text.maker.portraitAlt).toBe(
        seeded[l].text.maker.portraitAlt,
      );
      expect(branded[l].text.lightCourt.enterLabel).toBe(
        seeded[l].text.lightCourt.enterLabel,
      );
    }
    expect(BRAND.vi.capabilities).toHaveLength(BRAND.en.capabilities.length);
  });
  it("makes no unverifiable claims", () => {
    const text = JSON.stringify(BRAND);
    for (const pattern of [
      /\d+\s*%/,
      /\b(19|20)\d{2}\b/,
      /client[s]? include/i,
      /award/i,
      /certified/i,
    ])
      expect(text).not.toMatch(pattern);
  });
  it("describes its own changes for the owner's review", () => {
    const paths = changedPaths(seeded.en, branded.en);
    expect(paths).toContain("text.maker.capabilityList");
    expect(paths).toContain("text.lightCourt.identity");
    expect(paths).not.toContain("shared");
    expect(changedPaths(seeded.en, seeded.en)).toEqual([]);
  });
  it("refuses optional entries present in only one language", () => {
    const vi = structuredClone(branded.vi);
    delete vi.text.maker.capabilityList;
    const issues = publishIssues("profile", { en: branded.en, vi });
    expect(issues.map((i) => i.path)).toContain("text.maker.capabilityList");
    const short = structuredClone(branded.vi);
    short.text.maker.capabilityList = short.text.maker.capabilityList!.slice(1);
    expect(
      publishIssues("profile", { en: branded.en, vi: short }).map(
        (i) => i.path,
      ),
    ).toContain("text.maker.capabilityList");
    // An empty optional text blocks publication like any other required text.
    const blank = structuredClone(branded.en);
    blank.text.maker.statement = " ";
    expect(
      publishIssues("profile", { en: blank, vi: branded.vi }).length,
    ).toBeGreaterThan(0);
  });
  it("accepts the published Phase 05 profile, which has none of the new fields", () => {
    expect(publishIssues("profile", seeded)).toEqual([]);
  });
});

describe("serverless database connection", () => {
  it("keeps prepared statements except behind a transaction pooler", () => {
    expect(
      connectionOptions(
        "postgres://u:p@db.example.supabase.co:5432/postgres",
        {},
      ).prepare,
    ).toBe(true);
    expect(
      connectionOptions("postgres://u:p@pooler.example.com:5432/postgres", {})
        .prepare,
    ).toBe(true);
    expect(
      connectionOptions("postgres://u:p@pooler.example.com:6543/postgres", {})
        .prepare,
    ).toBe(false);
  });
  it("takes pool size and idle time from the environment, within bounds", () => {
    const url = "postgres://u:p@h:5432/d";
    expect(connectionOptions(url, {})).toMatchObject({
      max: 5,
      idle_timeout: 20,
    });
    expect(
      connectionOptions(url, {
        BILLY_DB_POOL: "2",
        BILLY_DB_IDLE_SECONDS: "5",
      }),
    ).toMatchObject({ max: 2, idle_timeout: 5 });
    expect(
      connectionOptions(url, {
        BILLY_DB_POOL: "0",
        BILLY_DB_IDLE_SECONDS: "x",
      }),
    ).toMatchObject({ max: 5, idle_timeout: 20 });
  });
});

describe("upload size per deployment", () => {
  it("is the 10 MiB contract unless a smaller whole number of MiB is set", () => {
    expect(uploadMaxBytes(undefined)).toBe(10 * 1024 * 1024);
    expect(uploadMaxBytes("4")).toBe(4 * 1024 * 1024);
    for (const bad of ["0", "11", "4.5", "lots"])
      expect(() => uploadMaxBytes(bad)).toThrow();
  });
});

describe("addressing and indexing", () => {
  it("uses the configured https origin, then Netlify's URL, then localhost", () => {
    expect(siteOrigin({ BILLY_SITE_URL: "https://billy.netlify.app/en" })).toBe(
      "https://billy.netlify.app",
    );
    expect(siteOrigin({ URL: "https://example.netlify.app" })).toBe(
      "https://example.netlify.app",
    );
    expect(siteOrigin({ BILLY_SITE_URL: "http://insecure.example" })).toBe(
      "http://localhost:3000",
    );
    expect(siteOrigin({})).toBe("http://localhost:3000");
  });
  it("is indexable only when production says so", () => {
    expect(indexable({})).toBe(false);
    expect(indexable({ BILLY_INDEXING: "on" })).toBe(true);
    expect(indexable({ BILLY_INDEXING: "yes" })).toBe(false);
  });
  it("names both languages and a default, and the branded artwork", () => {
    const m = publicMetadata({
      locale: "vi",
      path: "/work/x",
      title: "T",
      description: "D",
    });
    expect(m.alternates?.canonical).toBe("/vi/work/x");
    expect(m.alternates?.languages).toEqual({
      en: "/en/work/x",
      vi: "/vi/work/x",
      "x-default": "/en/work/x",
    });
    expect(JSON.stringify(m.openGraph)).toContain("/og/billy-vi.jpg");
    expect(m.robots).toEqual({ index: false, follow: false });
    const single = publicMetadata({
      locale: "vi",
      path: "/work/x",
      title: "T",
      description: "D",
      languages: ["vi"],
    });
    expect(single.alternates?.languages).toEqual({ vi: "/vi/work/x" });
  });
});

describe("The Museum Awakens (D46)", () => {
  it("draws the facade of the current building", () => {
    const glb = readFileSync("public/museum/architecture/museum.glb");
    expect(createHash("sha256").update(glb).digest("hex")).toBe(
      FACADE_SOURCE_SHA256,
    );
    for (const v of [FACADE.desktop, FACADE.portrait])
      for (const d of [v.structure, v.bronze, v.glass]) {
        expect(d).toMatch(/^M-?\d+ -?\d+L/);
        expect(d.length).toBeGreaterThan(500);
      }
    expect(Buffer.byteLength(JSON.stringify(FACADE))).toBeLessThan(32 * 1024);
  });
  it("asks for exactly the first frame's files, versioned", () => {
    const files = firstFrameFiles();
    expect(files[0].href).toMatch(/^\/museum\/architecture\/museum\.glb/);
    expect(files.filter((f) => f.as === "image")).toHaveLength(3);
    expect(files).toHaveLength(1 + 3 + 1 + 16 + 3);
    expect(new Set(files.map((f) => f.href)).size).toBe(files.length);
    expect(museumAsset("x.webp")).toMatch(/^\/museum\/architecture\/x\.webp/);
  });
});
