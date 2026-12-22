import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  MediaPicker,
  type AssetOption,
} from "../../components/admin/media-picker";
import { testPng } from "../../lib/media/test-image";

const css = readFileSync("app/(admin)/admin.css", "utf8");
const labels = [
  "GALLERY_06_ADORA_PLATE_V1_1.webp",
  "Operations dashboard",
  "Ảnh tổng quan triển lãm",
];
const assets: AssetOption[] = labels.map((label, index) => ({
  id: `artwork-${index}`,
  label,
  state: index === 2 ? "quarantined" : "validated",
  classification: "real-project-media",
  width: 2400,
  height: 1280,
}));
const thumbnail = Buffer.from(testPng(2400, 1280));

for (const [name, width, columns] of [
  ["desktop", 720, 3],
  ["phone", 320, 1],
] as const) {
  test(`keeps library labels and thumbnails inside their cards on ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 960 });
    const markup = renderToStaticMarkup(
      createElement(MediaPicker, {
        assets,
        selected: assets[0].id,
        onSelect: () => {},
      }),
    );
    await page.route("http://media-picker.test/**", (route) =>
      route.request().resourceType() === "image"
        ? route.fulfill({ contentType: "image/png", body: thumbnail })
        : route.fulfill({
            contentType: "text/html; charset=utf-8",
            body: `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style><body class="admin-body"><main style="padding: 16px">${markup}</main></body></html>`,
          }),
    );
    await page.goto("http://media-picker.test/");
    const cards = page.getByRole("listbox").getByRole("option");
    await expect(cards).toHaveCount(3);

    const bounds = [];
    for (const [index, label] of labels.entries()) {
      const card = page.getByRole("option", { name: new RegExp(label) });
      await expect(card).toHaveAttribute("aria-selected", String(index === 0));
      await card.scrollIntoViewIfNeeded();
      await expect(card.locator("img")).toHaveJSProperty("naturalWidth", 2400);
      const layout = await card.evaluate((element) => {
        const card = element.getBoundingClientRect();
        const frame = element
          .querySelector(".a-frame")!
          .getBoundingClientRect();
        const image = element.querySelector("img")!.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(element.querySelector("b")!);
        const label = range.getBoundingClientRect();
        return { card, frame, image, label };
      });
      for (const box of [layout.frame, layout.label]) {
        expect(box.left).toBeGreaterThan(layout.card.left);
        expect(box.right).toBeLessThan(layout.card.right);
      }
      expect(layout.image.left).toBeGreaterThanOrEqual(layout.frame.left);
      expect(layout.image.right).toBeLessThanOrEqual(layout.frame.right + 1);
      expect(layout.image.top).toBeGreaterThanOrEqual(layout.frame.top);
      expect(layout.image.bottom).toBeLessThanOrEqual(layout.frame.bottom + 1);
      expect(layout.frame.height).toBeCloseTo((layout.frame.width * 3) / 4, 0);
      bounds.push(layout);
    }

    const [first, ...neighbors] = bounds;
    for (const neighbor of neighbors) {
      expect(neighbor.card.width).toBeCloseTo(first.card.width, 0);
      expect(neighbor.frame.height).toBeCloseTo(first.frame.height, 0);
      if (columns > 1) {
        expect(neighbor.card.top).toBeCloseTo(first.card.top, 0);
        expect(neighbor.card.left).toBeGreaterThan(first.card.right);
      } else {
        expect(neighbor.card.left).toBeCloseTo(first.card.left, 0);
        expect(neighbor.card.top).toBeGreaterThan(first.card.bottom);
      }
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.keyboard.press("Tab");
    await expect(cards.first()).toBeFocused();
    await expect(cards.first()).toHaveCSS("outline-color", "rgb(29, 26, 22)");
  });
}
