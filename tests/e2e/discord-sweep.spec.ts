import { expect, test } from "@playwright/test";

/**
 * Discord Font Generator sweep: 132 curated styles, no panel section
 * (removed per Max), image fonts, alphabet, regression pages.
 */
test.describe("discord font generator sweep", () => {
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

    await page.goto("/discord-fonts");
    await expect(page).toHaveTitle(/132 Copy & Paste/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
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
    await page.getByTestId("style-search-input").fill("katana");
    await expect(page.getByTestId("style-card-katana-frame")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Category dropdown: Gaming = 22, Safe only = 12
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-gaming").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(22);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-all").click();
    await page.getByTestId("category-menu").click();
    await page.getByTestId("safe-styles-toggle").click();
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(12);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("safe-styles-toggle").click();
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches

    // Card click copies exact; panel section removed
    if (await page.getByTestId("show-all-styles-button").count()) await page.getByTestId("show-all-styles-button").evaluate((el) => (el as HTMLElement).click()); // Part4: render beyond first 40
    await page.getByTestId("style-card-bold-sans").click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe("𝗦𝗵𝗮𝗱𝗼𝘄 𝗙𝗼𝘅");
    await expect(page.getByTestId("discord-preview-name")).toHaveCount(0);
    await expect(page.getByTestId("discord-username-input")).toHaveCount(0);
    await expect(page.getByTestId("discord-ansi-copy")).toHaveCount(0);

    // Alphabet code points
    await expect(
      page.locator('[data-testid^="alphabet-codepoint-"]').first(),
    ).toContainText("U+");

    // Recipe sets text + category
    await page.locator('[data-testid^="discord-recipe-gaming-name"]:visible').click();
    await expect(page.getByTestId("discord-shared-input")).toHaveValue(
      "Shadow Fox 07",
    );

    // Image fonts tab: 24 cards, PNG + SVG buttons
    await page.getByTestId("discord-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(
      24,
    );
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-download-"]')).toHaveCount(
      24,
    );

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("discord-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/discord-v1-desktop.png",
        fullPage: false,
      });
      await page.getByTestId("discord-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/discord-v1-image.png",
        fullPage: false,
      });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("discord-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/discord-v1-mobile.png",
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
      ["/instagram-fonts", /132/],
    ];
    for (const [url, pattern] of pages) {
      const response = await page.goto(url);
      expect(response?.status(), url).toBe(200);
      await expect(page.locator("h1").first()).toContainText(/.+/);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
