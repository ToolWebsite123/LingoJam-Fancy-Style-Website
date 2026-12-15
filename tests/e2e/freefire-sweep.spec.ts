import { expect, test } from "@playwright/test";

/**
 * Free Fire Stylish Name sweep: 132 styles, per-card 12-char budget
 * badge, fits-only filter, symbol picker, invisible spaces, modes,
 * lobby preview, presets, image fonts, alphabet, regression pages.
 */
test.describe("free fire stylish name sweep", () => {
  test("page, styles, budget filter, panel tools, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/free-fire-stylish-name");
    await expect(page).toHaveTitle(/132 Styles That Fit 12/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // Default input Shadow: bold-sans fits, dual count shown
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits FF 12");
    await expect(page.getByTestId("char-count-bold-sans")).toContainText("6 vis · 12 UTF-16");

    // Long input: too-long badge + fits-only filter narrows
    await page.getByTestId("freefire-shared-input").fill("ShadowFoxLegend123");
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("Too long");
    await page.getByTestId("ff-fits-only-toggle").click();
    const fitsCount = await page.locator('[data-testid^="style-card-"]').count();
    expect(fitsCount).toBeLessThan(132);
    await expect(page.getByTestId("ff-fits-count")).toContainText("styles shown");
    await page.getByTestId("ff-fits-only-toggle").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await page.getByTestId("freefire-shared-input").fill("Shadow");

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
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗦𝗵𝗮𝗱𝗼𝘄");
    await expect(page.getByTestId("ff-preview-name")).toContainText("𝗦𝗵𝗮𝗱𝗼𝘄");
    await expect(page.getByTestId("ff-mode-counter")).toContainText("6 visible · 12 UTF-16 / 12");

    // Symbol picker prefix/suffix with cost
    await page.getByTestId("ff-symbol-prefix-bracket-open").click();
    await page.getByTestId("ff-symbol-suffix-bracket-close").click();
    await expect(page.getByTestId("ff-built-nick")).toContainText("『𝗦𝗵𝗮𝗱𝗼𝘄』");
    await expect(page.getByTestId("ff-preview-name")).toContainText("『𝗦𝗵𝗮𝗱𝗼𝘄』");
    await page.getByTestId("ff-copy-built-nick").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("『𝗦𝗵𝗮𝗱𝗼𝘄』");

    // Modes: guild tag /4, bio helper
    await page.getByTestId("ff-mode-guild-tag").click();
    await expect(page.getByTestId("ff-mode-counter")).toContainText("/ 4");
    await page.getByTestId("ff-mode-bio").click();
    await expect(page.getByTestId("ff-mode-counter")).toContainText("/ 50");
    await page.getByTestId("ff-mode-nickname").click();

    // Invisible spaces both copy exact code points
    await expect(page.getByTestId("ff-invisible-note")).toContainText("unverified in-game");
    await page.getByTestId("ff-copy-invisible-hangul-filler").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("ㅤ");
    await page.getByTestId("ff-copy-invisible-nbsp").click();
    expect((await page.evaluate(() => navigator.clipboard.readText())).codePointAt(0)).toBe(0x00a0);

    // Guild/bio edits sync to lobby preview
    await page.getByTestId("ff-guild-input").fill("『TITANS』");
    await expect(page.getByTestId("ff-preview-guild")).toContainText("『TITANS』");
    await page.getByTestId("ff-bio-input").fill("Headshot machine");
    await expect(page.getByTestId("ff-preview-bio")).toContainText("Headshot machine");

    // Presets generated + ready list copy
    await expect(page.getByTestId("ff-preset-generated-0")).toContainText("『Shadow』");
    await page.getByTestId("ff-copy-preset-generated-0").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("『Shadow』");

    // Alphabet code points
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");

    // Recipe
    await page.getByTestId("freefire-recipe-pro-name").click();
    await expect(page.getByTestId("freefire-shared-input")).toHaveValue("Shadow");

    // Image tab
    await page.getByTestId("freefire-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-download-"]')).toHaveCount(24);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("freefire-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/ff-v1-desktop.png", fullPage: false });
      await page.getByTestId("freefire-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/ff-v1-image.png", fullPage: false });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("freefire-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/ff-v1-mobile.png", fullPage: false });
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
      ["/pubg-stylish-name", /PUBG/],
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
