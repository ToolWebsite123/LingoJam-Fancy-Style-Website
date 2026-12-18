import { expect, test } from "@playwright/test";

/**
 * pubg sweep: 144 styles, budget badge + fits filter, no panel
 * section (removed per Max), image fonts, alphabet, regression.
 */
test.describe("pubg bgmi stylish name sweep", () => {
  test("page, styles, budget filter, no panel, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/pubg-stylish-name");
    await expect(page).toHaveTitle(/PUBG\ Name\ Generator:\ Nickname\ Style,\ Symbols,\ BGMI\ Name/);
    await expect(page.getByTestId("hero-band")).toContainText("144");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await expect(page.getByTestId("pubg-honest-note")).toHaveCount(0);
    await expect(page.getByTestId("name-limit-platform")).toHaveValue("pubg-bgmi");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // Default input Shadow: bold-sans fits, dual count shown
    if (await page.getByTestId("show-all-styles-button").count()) await page.getByTestId("show-all-styles-button").evaluate((el) => (el as HTMLElement).click()); // Part4: render beyond first 40
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits 14");
    await expect(page.getByTestId("char-count-bold-sans")).toContainText("9 vis · 17 UTF-16");

    // Long input: too-long badge + fits-only filter narrows
    await page.getByTestId("pubg-shared-input").fill("ShadowFoxLegend12345");
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("Too long");
    await page.getByTestId("ff-fits-only-toggle").click();
    const fitsCount = await page.locator('[data-testid^="style-card-"]').count();
    expect(fitsCount).toBeLessThan(144);
    await expect(page.getByTestId("ff-fits-count")).toContainText("styles shown");
    await page.getByTestId("ff-fits-only-toggle").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await page.getByTestId("pubg-shared-input").fill("Shadow OP");

    // Category Pro = 22, Safe only = 12
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-pro").click();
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

    // Search
    await page.getByTestId("style-search-input").fill("fraktur");
    await expect(page.getByTestId("style-card-bold-fraktur")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Card click copies exact; panel section removed
    if (await page.getByTestId("show-all-styles-button").count()) await page.getByTestId("show-all-styles-button").evaluate((el) => (el as HTMLElement).click()); // Part4: render beyond first 40
    await page.getByTestId("style-card-bold-sans").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗦𝗵𝗮𝗱𝗼𝘄 𝗢𝗣");
    await expect(page.getByTestId("pubg-preview-name")).toHaveCount(0);
    await expect(page.getByTestId("pubg-mode-counter")).toHaveCount(0);

    // No alphabet section (removed per Max)
    await expect(page.locator('[data-testid^="alphabet-"]')).toHaveCount(0);

    // Recipe
    await page.locator('[data-testid^="pubg-recipe-pro-name"]:visible').click();
    await expect(page.getByTestId("pubg-shared-input")).toHaveValue("Shadow OP");

    // Image tab
    await page.getByTestId("pubg-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-download-"]')).toHaveCount(24);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("pubg-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/pubg-v1-desktop.png", fullPage: false });
      await page.getByTestId("pubg-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/pubg-v1-image.png", fullPage: false });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("pubg-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/pubg-v1-mobile.png", fullPage: false });
    }
    expect(errors).toEqual([]);
  });

  test("regression: built pages still load with counts", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1795|Fancy/],
      ["/cursive-font-generator", /128/],
      ["/bold-font-generator", /132/],
      ["/instagram-fonts", /144/],
      ["/discord-fonts", /132/],
      ["/tiktok-fonts", /132/],
      ["/whatsapp-fonts", /132/],
      ["/facebook-fonts", /132/],
      ["/x-fonts", /132/],
      ["/free-fire-stylish-name", /132/],
      ["/pubg-stylish-name", /132/],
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
