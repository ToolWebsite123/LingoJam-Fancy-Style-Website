import { expect, test } from "@playwright/test";

/**
 * Gaming Nickname sweep: 144 styles, game selector badges + fits
 * filter, no panel section (removed per Max), image fonts, alphabet,
 * regression pages.
 */
test.describe("gaming nickname generator sweep", () => {
  test("page, styles, game badges, no panel, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/gaming-name-generator");
    await expect(page).toHaveTitle(/Gaming\ Name\ Generator:\ Cool\ Gamertag\ and\ Fancy\ Names/);
    await expect(page.getByTestId("hero-band")).toContainText("144");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);

    // Default game Free Fire /12, input Shadow Wolf (11 visible): fits badge
    await expect(page.getByTestId("gn-game-selector")).toBeVisible();
    if (await page.getByTestId("show-all-styles-button").count()) await page.getByTestId("show-all-styles-button").evaluate((el) => (el as HTMLElement).click()); // Part4: render beyond first 40
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits FF 12");

    // Switch game: badge follows budget (Discord 32, Xbox 12)
    await page.getByTestId("gn-game-discord").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits Discord 32");
    await expect(page.getByTestId("gn-game-note")).toContainText("Discord /32");
    await page.getByTestId("gn-game-xbox").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits Xbox 12");
    await page.getByTestId("gn-game-steam").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits Steam 32");
    await page.getByTestId("gn-game-roblox").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits Roblox 20");
    await page.getByTestId("gn-game-pubg-bgmi").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits PUBG 14");
    await page.getByTestId("gn-game-free-fire").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits FF 12");

    // Long input: too-long badge + fits-only filter narrows, Discord rescues
    await page.getByTestId("gamingnick-shared-input").fill("ShadowWolfLegend123");
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("Too long");
    await page.getByTestId("ff-fits-only-toggle").click();
    const fitsCount = await page.locator('[data-testid^="style-card-"]').count();
    expect(fitsCount).toBeLessThan(144);
    await page.getByTestId("ff-fits-only-toggle").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await page.getByTestId("gn-game-discord").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits Discord 32");
    await page.getByTestId("gn-game-free-fire").click();
    await page.getByTestId("gamingnick-shared-input").fill("Shadow Wolf");

    // Category Cute = 22, Safe only = 12
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-cute").click();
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

    // Card click copies exact; panel section removed (game selector stays)
    if (await page.getByTestId("show-all-styles-button").count()) await page.getByTestId("show-all-styles-button").evaluate((el) => (el as HTMLElement).click()); // Part4: render beyond first 40
    await page.getByTestId("style-card-bold-sans").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝗳");
    await expect(page.getByTestId("gn-preview-name")).toHaveCount(0);
    await expect(page.getByTestId("gn-clan-tag-input")).toHaveCount(0);
    await expect(page.locator('[data-testid^="gn-idea-"]')).toHaveCount(0);

    // No alphabet section (removed per Max) + recipe
    await expect(page.locator('[data-testid^="alphabet-"]')).toHaveCount(0);
    await page.locator('[data-testid^="gamingnick-recipe-cute-name"]:visible').click();
    await expect(page.getByTestId("gamingnick-shared-input")).toHaveValue("Mochi");
    await page.getByTestId("gamingnick-shared-input").fill("Shadow Wolf");

    // Image tab: 24 cards PNG+SVG, download works
    await page.getByTestId("gamingnick-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-download-"]')).toHaveCount(24);
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('[data-testid^="image-download-"]').first().click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.png$/);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("gamingnick-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/gamingnick-v1-desktop.png", fullPage: false });
      await page.getByTestId("gamingnick-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/gamingnick-v1-image.png", fullPage: false });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("gamingnick-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/gamingnick-v1-mobile.png", fullPage: false });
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
      ["/pubg-stylish-name", /PUBG/],
      ["/roblox-username-generator", /132/],
      ["/clan-name-generator", /Clan/],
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
