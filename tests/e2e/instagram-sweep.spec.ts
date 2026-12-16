import { expect, test } from "@playwright/test";

/**
 * Instagram Font Generator sweep: 132 curated styles, no bio-builder/
 * preview panel (removed per Max), image fonts, alphabet, regression.
 */
test.describe("instagram font generator sweep", () => {
  test("page, styles, categories, no panel, image tab", async ({
    page,
    context,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/instagram-fonts");
    await expect(page).toHaveTitle(/132 Copy & Paste/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4 first 40 of 132
    // No horizontal overflow
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        ),
      )
      .toBeLessThanOrEqual(1);

    // Search filters styles
    await page.getByTestId("style-search-input").fill("camera");
    await expect(page.getByTestId("style-card-ig-camera-script")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Category dropdown: Cute = 25, Safe only = 12
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-cute").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(25);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-all").click();
    await page.getByTestId("category-menu").click();
    await page.getByTestId("safe-styles-toggle").click();
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(12);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("safe-styles-toggle").click();
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4 first 40 of 132

    // Card click copies exact; bio-builder/preview panel removed
    if (await page.getByTestId("show-all-styles-button").count()) await page.getByTestId("show-all-styles-button").evaluate((el) => (el as HTMLElement).click()); // Part4: render beyond first 40
    await page.getByTestId("style-card-bold-sans").click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe("𝗗𝗶𝗴𝗶𝘁𝗮𝗹 𝗖𝗿𝗲𝗮𝘁𝗼𝗿");
    await expect(page.getByTestId("instagram-bio-counter")).toHaveCount(0);
    await expect(page.getByTestId("instagram-preview-name")).toHaveCount(0);
    await expect(page.getByText("Copy Full Bio")).toHaveCount(0);

    // Alphabet tabs with code points
    await expect(page.getByTestId("instagram-alphabet")).toBeVisible();
    await expect(
      page.locator('[data-testid^="alphabet-codepoint-"]').first(),
    ).toContainText("U+");

    // Image fonts tab: 24 cards, PNG + SVG buttons
    await page.getByTestId("instagram-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(
      page.locator('[data-testid^="image-svg-"]'),
    ).toHaveCount(24);
    await expect(
      page.locator('[data-testid^="image-download-"]'),
    ).toHaveCount(24);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("instagram-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/insta-v1-desktop.png",
        fullPage: false,
      });
      await page.getByTestId("instagram-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/insta-v1-image.png",
        fullPage: false,
      });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("instagram-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/insta-v1-mobile.png",
        fullPage: false,
      });
    }

    expect(errors).toEqual([]);
  });

  test("regression: built pages still load with counts", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1626|Fancy/],
      ["/cursive-font-generator", /128/],
      ["/bold-font-generator", /132/],
      ["/italic-font-generator", /126/],
      ["/gothic-font-generator", /126/],
      ["/bubble-text-generator", /126/],
      ["/small-text-generator", /126/],
      ["/small-caps-generator", /128/],
      ["/monospace-font-generator", /130/],
      ["/custom-style-builder", /Custom/],
    ];
    for (const [url, pattern] of pages) {
      const response = await page.goto(url);
      expect(response?.status(), url).toBe(200);
      await expect(page.locator("h1").first()).toContainText(/.+/);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
