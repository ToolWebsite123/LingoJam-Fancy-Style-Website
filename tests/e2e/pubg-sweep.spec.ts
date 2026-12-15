import { expect, test } from "@playwright/test";

/**
 * PUBG BGMI Stylish Name sweep: 132 styles, per-card 14-char budget
 * badge, fits-only filter, symbol picker, invisible spaces, modes,
 * lobby preview, presets, image fonts, alphabet, regression pages.
 */
test.describe("pubg bgmi stylish name sweep", () => {
  test("page, styles, budget filter, panel tools, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/pubg-stylish-name");
    await expect(page).toHaveTitle(/132 Styles That Fit 14/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await expect(page.getByTestId("pubg-honest-note")).toContainText("14 vs 16");
    await expect(page.getByTestId("name-limit-platform")).toHaveValue("pubg-bgmi");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // Default input Shadow: bold-sans fits, dual count shown
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits 14");
    await expect(page.getByTestId("char-count-bold-sans")).toContainText("9 vis · 17 UTF-16");

    // Long input: too-long badge + fits-only filter narrows
    await page.getByTestId("pubg-shared-input").fill("ShadowFoxLegend12345");
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("Too long");
    await page.getByTestId("ff-fits-only-toggle").click();
    const fitsCount = await page.locator('[data-testid^="style-card-"]').count();
    expect(fitsCount).toBeLessThan(132);
    await expect(page.getByTestId("ff-fits-count")).toContainText("styles shown");
    await page.getByTestId("ff-fits-only-toggle").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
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
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);

    // Search
    await page.getByTestId("style-search-input").fill("fraktur");
    await expect(page.getByTestId("style-card-bold-fraktur")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Card click copies exact + updates lobby preview
    await page.getByTestId("style-card-bold-sans").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗦𝗵𝗮𝗱𝗼𝘄 𝗢𝗣");
    await expect(page.getByTestId("pubg-preview-name")).toContainText("𝗦𝗵𝗮𝗱𝗼𝘄 𝗢𝗣");
    await expect(page.getByTestId("pubg-mode-counter")).toContainText("9 visible · 17 UTF-16 / 14");

    // Symbol picker prefix/suffix with cost
    await page.getByTestId("pubg-symbol-prefix-bracket-open").click();
    await page.getByTestId("pubg-symbol-suffix-bracket-close").click();
    await expect(page.getByTestId("pubg-built-nick")).toContainText("『𝗦𝗵𝗮𝗱𝗼𝘄 𝗢𝗣』");
    await expect(page.getByTestId("pubg-preview-name")).toContainText("『𝗦𝗵𝗮𝗱𝗼𝘄 𝗢𝗣』");
    await page.getByTestId("pubg-copy-built-nick").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("『𝗦𝗵𝗮𝗱𝗼𝘄 𝗢𝗣』");

    // Modes: guild tag /4, bio helper
    await page.getByTestId("pubg-mode-clan-tag").click();
    await expect(page.getByTestId("pubg-mode-counter")).toContainText("/ 6");
    await page.getByTestId("pubg-mode-bio").click();
    await expect(page.getByTestId("pubg-mode-counter")).toContainText("/ 50");
    await page.getByTestId("pubg-mode-nickname").click();

    // Invisible spaces both copy exact code points
    await expect(page.getByTestId("pubg-invisible-note")).toContainText("unverified in-game");
    await page.getByTestId("pubg-copy-invisible-hangul-filler").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("ㅤ");
    await page.getByTestId("pubg-copy-invisible-nbsp").click();
    expect((await page.evaluate(() => navigator.clipboard.readText())).codePointAt(0)).toBe(0x00a0);

    // Guild/bio edits sync to lobby preview
    await page.getByTestId("pubg-clan-input").fill("『TITANS』");
    await expect(page.getByTestId("pubg-preview-clan")).toContainText("『TITANS』");
    await page.getByTestId("pubg-bio-input").fill("Winner Winner");
    await expect(page.getByTestId("pubg-preview-bio")).toContainText("Winner Winner");

    // Presets generated + ready list copy
    await expect(page.getByTestId("pubg-preset-generated-0")).toContainText("『Shadow OP』");
    await page.getByTestId("pubg-copy-preset-generated-0").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("『Shadow OP』");

    // Alphabet code points
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");

    // Recipe
    await page.getByTestId("pubg-recipe-pro-name").click();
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
      ["/fancy-text-generator", /1626|Fancy/],
      ["/cursive-font-generator", /128/],
      ["/bold-font-generator", /132/],
      ["/instagram-fonts", /132/],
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
