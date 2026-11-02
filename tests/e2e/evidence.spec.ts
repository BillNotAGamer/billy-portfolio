import path from "node:path";
import { expect, test } from "@playwright/test";

const evidenceDir = path.resolve(process.cwd(), "docs/phase-1/evidence");

test.describe.configure({ mode: "serial" });

test.skip("capture Phase 1.0 visual evidence", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");
  await expect(page.getByRole("radio", { name: /Experience/ })).toBeChecked();
  await page.screenshot({
    path: path.join(evidenceDir, "01-en-desktop-hero-1440.png"),
  });

  await page.goto("/vi");
  await expect(page.getByRole("radio", { name: /Trải nghiệm/ })).toBeChecked();
  await page.screenshot({
    path: path.join(evidenceDir, "02-vi-desktop-hero-1440.png"),
  });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/en");
  await expect(page.getByRole("radio", { name: /Experience/ })).toBeChecked();
  await page.screenshot({
    path: path.join(evidenceDir, "03-en-mobile-hero-375.png"),
  });

  await page.goto("/vi");
  await expect(page.getByRole("radio", { name: /Trải nghiệm/ })).toBeChecked();
  await page.screenshot({
    path: path.join(evidenceDir, "04-vi-mobile-hero-375.png"),
  });

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");
  await expect(page.getByRole("radio", { name: /Experience/ })).toBeChecked();
  await page.locator(".selected-work").screenshot({
    path: path.join(evidenceDir, "05-selected-work-desktop.png"),
  });

  const proof = page.locator(".proof-section");
  await proof.scrollIntoViewIfNeeded();
  await proof.screenshot({
    path: path.join(evidenceDir, "06-proof-experience.png"),
  });
  await page.getByRole("radio", { name: /System/ }).check();
  await proof.screenshot({
    path: path.join(evidenceDir, "07-proof-system.png"),
  });
  await page.getByRole("radio", { name: /Evidence/ }).check();
  await proof.screenshot({
    path: path.join(evidenceDir, "08-proof-evidence.png"),
  });
  await page.getByRole("button", { name: /Trust/ }).click();
  await page
    .locator(".spatial-panel")
    .screenshot({ path: path.join(evidenceDir, "09-spatial-proof-field.png") });

  await page.goto("/en/work/freight-operations");
  await page
    .locator(".workflow-section")
    .screenshot({ path: path.join(evidenceDir, "10-workflow-trace.png") });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.locator(".proof-section").screenshot({
    path: path.join(evidenceDir, "11-reduced-motion-proof.png"),
  });

  await expect(
    page.getByRole("heading", { level: 1, name: "Billy Tran" }),
  ).toBeAttached();
});
