import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const projectSlugs = [
  "freight-operations",
  "hospitality-platform",
  "logistics-client-portal",
] as const;

async function expectNoOverflow(page: Page) {
  const dimensions = await page.evaluate(() => {
    const clientWidth = document.documentElement.clientWidth;
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth,
      offenders: Array.from(document.querySelectorAll("body *"))
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            element: `${element.tagName.toLowerCase()}.${Array.from(element.classList).join(".")}`,
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            width: Math.round(rect.width),
            text: element.textContent?.trim().slice(0, 60),
          };
        })
        .filter(({ left, right }) => left < -1 || right > clientWidth + 1)
        .slice(0, 12),
    };
  });
  expect(
    dimensions.scrollWidth,
    JSON.stringify(dimensions.offenders, null, 2),
  ).toBeLessThanOrEqual(dimensions.clientWidth + 1);
}

async function expectNoSeriousAxeViolations(page: Page, context: string) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    result.violations.filter(
      ({ impact }) => impact === "critical" || impact === "serious",
    ),
    `${context}: ${result.violations.map(({ id }) => id).join(", ")}`,
  ).toEqual([]);
}

test("homepage positioning and contact journey are polished in both locales", async ({
  page,
}) => {
  const routes = [
    {
      locale: "en",
      statement: "Distinctive interfaces. Dependable systems.",
      contact: "Email Billy",
    },
    {
      locale: "vi",
      statement: "Giao diện có bản sắc. Hệ thống đáng tin cậy.",
      contact: "Gửi email cho Billy",
    },
  ];

  for (const item of routes) {
    await page.goto(`/${item.locale}`);
    await expect(page.getByText(item.statement, { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: item.contact }),
    ).toHaveAttribute("href", /^mailto:/);
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(
      /supplied (content )?audit|according to the content audit|editorial proposal/i,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  }
});

test("all case studies publish only localized conceptual evidence", async ({
  page,
}) => {
  for (const locale of ["en", "vi"] as const) {
    for (const slug of projectSlugs) {
      await page.goto(`/${locale}/work/${slug}`);
      const evidence = page.locator(".evidence-frame");
      await expect(evidence).toHaveCount(1);
      await expect(evidence).toHaveAttribute(
        "data-publication-state",
        "conceptual",
      );
      await expect(evidence).toHaveAttribute(
        "data-evidence-classification",
        "conceptual-editorial-illustration",
      );
      await expect(evidence.locator("figcaption")).toBeVisible();
      await expect(evidence.locator('[role="img"]')).toHaveAttribute(
        "aria-label",
        /.+/,
      );
      await expect(page.locator(".evidence-frame--image")).toHaveCount(0);
      await expect(page.locator(".evidence-frame--video")).toHaveCount(0);

      const publicHtml = await page.content();
      expect(publicHtml).not.toMatch(
        /Owner-supplied project media required|Not yet established|pending-review/,
      );
      expect(publicHtml).not.toContain("Content audit §§");
    }
  }
});

test("chapter navigation, focus, and interactive systems remain coherent", async ({
  page,
}) => {
  await page.goto("/en/work/freight-operations");
  const evidenceLink = page.locator('.case12-nav a[href="#evidence"]');
  await evidenceLink.focus();
  await expect(evidenceLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#evidence$/);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  expect(
    await page
      .locator("#evidence")
      .evaluate((element) => getComputedStyle(element).scrollMarginTop),
  ).not.toBe("0px");

  await page.getByRole("radio", { name: "System" }).check();
  await expect(page.locator(".cross-section")).toHaveAttribute(
    "data-lens",
    "system",
  );
  await page.getByRole("button", { name: /Reporting readiness/ }).click();
  await expect(page.locator(".workflow-trace")).toHaveAttribute(
    "data-step",
    "5",
  );

  await page.goto("/en/work/hospitality-platform");
  await page.getByRole("button", { name: /Operational outcome/ }).click();
  await expect(page.locator(".decision-sequence__stage article")).toContainText(
    "clear result",
  );

  await page.goto("/en/work/logistics-client-portal");
  await page.getByRole("button", { name: /Localized output/ }).click();
  await expect(page.locator(".decision-sequence__stage article")).toContainText(
    "visitor's language",
  );
});

test("editorial routes remain accessible and free of serious Axe findings", async ({
  page,
}) => {
  for (const route of [
    "/en",
    "/vi",
    "/en/work",
    "/vi/work",
    ...projectSlugs.flatMap((slug) => [`/en/work/${slug}`, `/vi/work/${slug}`]),
  ]) {
    await page.goto(route);
    await expectNoSeriousAxeViolations(page, route);
  }
});

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`Phase 1.3 bilingual routes reflow without overflow at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width < 768 ? 900 : 1000 });
    for (const route of [
      "/en",
      "/vi",
      "/en/work/freight-operations",
      "/vi/work/hospitality-platform",
      "/en/work/logistics-client-portal",
    ]) {
      await page.goto(route);
      await expectNoOverflow(page);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });
}

test("200 percent zoom-equivalent reflow preserves media, copy, and controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 900 });
  for (const locale of ["en", "vi"] as const) {
    for (const slug of projectSlugs) {
      await page.goto(`/${locale}/work/${slug}`);
      await expect(page.locator(".case12-interaction")).toBeVisible();
      await expect(page.locator(".evidence-frame figcaption")).toBeVisible();
      await expectNoOverflow(page);
    }
  }
});

test("essential editorial and evidence content remains without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const locale of ["en", "vi"] as const) {
    for (const slug of projectSlugs) {
      await page.goto(`/${locale}/work/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator(".case12-responsibility")).toBeVisible();
      await expect(page.locator(".evidence-frame figcaption")).toBeVisible();
      await expect(
        page.locator(".case12-contact a[href^='mailto:']"),
      ).toBeVisible();
    }
  }
  await context.close();
});

test("reduced motion keeps final content and control semantics intact", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/work/freight-operations");
  await page.getByRole("radio", { name: "Evidence" }).check();
  await expect(page.getByRole("radio", { name: "Evidence" })).toBeChecked();
  await expect(
    page.locator('.cross-section__arguments article[data-active="true"]'),
  ).toContainText("source limits");
  expect(
    await page
      .locator(".cross-plane")
      .first()
      .evaluate((element) => getComputedStyle(element).transitionDuration),
  ).toMatch(/0\.00001s|1e-05s/);
});
