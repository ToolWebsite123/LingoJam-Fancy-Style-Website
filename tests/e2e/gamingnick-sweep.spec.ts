import { expect, test } from "@playwright/test";

/**
 * Gaming Nickname Generator sweep: 132 styles, game selector badges
 * FF12/PUBG14/Roblox20/Discord32/Xbox12/Steam32 + fits filter, keyword
 * ideas generator, clan-tag builder, symbol picker, live profile preview,
 * image fonts, alphabet, regression pages.
 */
test.describe("gaming nickname generator sweep", () => {
  test("page, styles, game badges, panel tools, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/gaming-name-generator");
    await expect(page).toHaveTitle(/132 Styles With Per-Game Fit Badges/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);

    // Default game Free Fire /12, input Shadow Wolf (11 visible): fits badge
    await expect(page.getByTestId("gn-game-selector")).toBeVisible();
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
    expect(fitsCount).toBeLessThan(132);
    await page.getByTestId("ff-fits-only-toggle").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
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
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);

    // Search
    await page.getByTestId("style-search-input").fill("fraktur");
    await expect(page.getByTestId("style-card-bold-fraktur")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Card click copies exact styled + preview uses selected styled + clan tag
    await page.getByTestId("style-card-bold-sans").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝗳");
    await expect(page.getByTestId("gn-full-output")).toContainText("『OP』𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝗳");
    await expect(page.getByTestId("gn-preview-name")).toContainText("『OP』𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝗳");
    await expect(page.getByTestId("gn-chat-name")).toContainText("『OP』𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝗳");
    // Full name 15 visible: fits PUBG? no (14) — strip honesty
    await expect(page.getByTestId("gn-fits-free-fire")).toContainText("✗ FF 12");
    await expect(page.getByTestId("gn-fits-roblox")).toContainText("✓ Roblox 20");
    await expect(page.getByTestId("gn-fits-discord")).toContainText("✓ Discord 32");
    await expect(page.getByTestId("gn-full-counter")).toContainText("15 visible");

    // Symbol picker prefix/suffix syncs output
    await page.getByTestId("gn-symbol-prefix-star").click();
    await page.getByTestId("gn-symbol-suffix-star").click();
    await expect(page.getByTestId("gn-full-output")).toContainText("『OP』★𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝗳★");
    await page.getByTestId("gn-copy-full-output").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("『OP』★𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝗳★");
    await page.getByTestId("gn-prefix-input").fill("");
    await page.getByTestId("gn-suffix-input").fill("");

    // Clan tag builder: change tag + frame, copy exact
    await page.getByTestId("gn-clan-tag-input").fill("GG");
    await page.getByTestId("gn-clan-tag-emblem").click();
    await expect(page.getByTestId("gn-full-output")).toContainText("亗GG𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝗳");
    await page.getByTestId("gn-copy-clan-tag-emblem").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("亗GG");
    await page.getByTestId("gn-clan-tag-input").fill("OP");
    await page.getByTestId("gn-clan-tag-lenticular").click();

    // Panel game tabs sync selector badges
    await page.getByTestId("gn-panel-game-discord").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits Discord 32");
    await expect(page.getByTestId("gn-preview-game")).toContainText("Discord");
    await page.getByTestId("gn-panel-game-free-fire").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits FF 12");

    // Ideas generator: 30, keyword always present, copy, vibe, shuffle
    await expect(page.getByTestId("gn-availability-note")).toContainText("Availability unchecked");
    await expect(page.locator('[data-testid^="gn-idea-"]:not([data-testid^="gn-idea-fits"])')).toHaveCount(30);
    const firstIdea = await page.getByTestId("gn-idea-0").textContent();
    expect(firstIdea!.toLowerCase()).toContain("shadow");
    await page.getByTestId("gn-copy-idea-0").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(firstIdea);
    await page.getByTestId("gn-gen-keyword").fill("Viper");
    await expect(page.getByTestId("gn-idea-0")).toContainText(/viper/i);
    await page.getByTestId("gn-gen-vibe").selectOption("dark");
    await expect(page.locator('[data-testid^="gn-idea-"]:not([data-testid^="gn-idea-fits"])')).toHaveCount(30);
    await page.getByTestId("gn-gen-shuffle").click();
    await expect(page.locator('[data-testid^="gn-idea-"]:not([data-testid^="gn-idea-fits"])')).toHaveCount(30);
    await page.getByTestId("gn-gen-keyword").fill("Shadow");

    // Chat edit syncs preview; presets + alphabet + recipe
    await page.getByTestId("gn-chat-input").fill("rush B now!");
    await expect(page.getByTestId("gn-chat-text")).toContainText("rush B now!");
    await expect(page.getByTestId("gn-preset-generated-0")).toContainText("『Shadow Wolf』");
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");
    await page.getByTestId("gamingnick-recipe-cute-name").click();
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
