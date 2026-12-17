import { expect, test } from "@playwright/test";

/** Fancy Symbols sweep: 1722 unique, crown search, composer, fav/recent, downloads, image tab, regression. */
test.describe("fancy symbols sweep", () => {
  test("library, search, composer, favorites, downloads, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/fancy-symbols");
    await expect(page).toHaveTitle(/1722/);
    await expect(page.getByTestId("hero-band")).toContainText("1722 Unique Symbols");
    await expect(page.getByTestId("symbols-count")).toContainText("1722 total");
    await expect(page.getByTestId("symbol-tile")).toHaveCount(40); // Part4 first batch
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);

    // Show more paginates
    await page.getByTestId("symbols-show-more").evaluate((el) => (el as HTMLElement).click()); // IO moves button on scroll
    await expect.poll(async () => page.getByTestId("symbol-tile").count()).toBeGreaterThanOrEqual(80); // IO + Show more batches

    // Crown search finds chess crown + emoji crown (audit litmus)
    await page.getByTestId("symbols-search").fill("crown");
    await expect(page.locator('[data-testid="symbol-tile"][data-glyph="♛"]')).toBeVisible();
    await expect(page.locator('[data-testid="symbol-tile"][data-glyph="👑"]')).toBeVisible();
    await expect(page.getByTestId("symbols-count")).not.toContainText("of 0 ");

    // Tile click copies exact glyph + appends to composer + recent
    const before = await page.getByTestId("symbols-composer").inputValue();
    await page.locator('[data-testid="symbol-tile"][data-glyph="♛"]').click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("♛");
    await expect(page.getByTestId("symbols-composer")).toHaveValue(`${before}♛`);
    await expect(page.getByTestId("symbols-selected")).toContainText("Crown");
    await expect(page.getByTestId("symbols-selected")).toContainText("U+265B");
    await expect(page.getByTestId("symbols-recent-toggle")).toContainText("Recent (1)");

    // Favorite persists across reload
    await page.locator('[data-testid="symbol-tile"][data-glyph="👑"]').locator("..").getByTestId("symbol-fav").click();
    await expect(page.getByTestId("symbols-favorites-toggle")).toContainText("Favorites (1)");
    await page.reload();
    await expect(page.getByTestId("symbols-favorites-toggle")).toContainText("Favorites (1)");
    await expect(page.getByTestId("symbols-recent-toggle")).toContainText("Recent (1)");
    await page.getByTestId("symbols-favorites-toggle").click();
    await expect(page.getByTestId("symbol-tile")).toHaveCount(1);
    await page.getByTestId("symbols-favorites-toggle").click();
    await page.getByTestId("symbols-recent-toggle").click();
    await expect(page.locator('[data-testid="symbol-tile"][data-glyph="♛"]')).toBeVisible();
    await page.getByTestId("symbols-recent-toggle").click();

    // Category + safe filter + codepoint search
    await page.getByTestId("symbols-category").selectOption("kaomoji");
    await expect(page.getByTestId("symbols-count")).toContainText("unique symbols");
    // Part4: only first 40 tiles render; total is in the count line
    await expect(page.getByTestId("symbol-tile")).toHaveCount(40);
    const kaomojiTotal = Number((await page.getByTestId("symbols-count").textContent())?.match(/of (\d+)/)?.[1] ?? 0);
    expect(kaomojiTotal).toBeGreaterThan(50);
    await page.getByTestId("symbols-category").selectOption("all");
    await page.getByTestId("symbols-search").fill("2605");
    await expect(page.locator('[data-testid="symbol-tile"][data-glyph="★"]')).toBeVisible();
    await page.getByTestId("symbols-search").fill("");
    await page.getByTestId("symbols-safe-toggle").check();
    await expect(page.getByTestId("symbols-count")).not.toContainText("of 1722");
    await page.getByTestId("symbols-safe-toggle").uncheck();

    // Composer copy/clear/random/downloads
    await page.getByTestId("symbols-composer").fill("★♥♛ Nova ♛♥★");
    await page.getByTestId("symbols-copy-composer").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("★♥♛ Nova ♛♥★");
    const [png] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("symbols-download-png").click(),
    ]);
    expect(png.suggestedFilename()).toMatch(/\.png$/);
    const [svg] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("symbols-download-svg").click(),
    ]);
    expect(svg.suggestedFilename()).toMatch(/\.svg$/);
    const [selPng] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("symbols-selected-png").click(),
    ]);
    expect(selPng.suggestedFilename()).toMatch(/\.png$/);
    await page.getByTestId("symbols-random-combo").click();
    await expect(page.getByTestId("symbols-toast")).toContainText("combo");
    await page.getByTestId("symbols-random").click();
    await expect(page.getByTestId("symbols-toast")).toContainText("Random");
    await page.getByTestId("symbols-clear").click();
    await expect(page.getByTestId("symbols-composer")).toHaveValue("");
    await page.getByTestId("symbols-composer").fill("✧˖° Nova °˖✧");

    // Image tab 24 fonts PNG+SVG
    await page.getByTestId("symbols-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    const [imgPng] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('[data-testid^="image-download-"]').first().click(),
    ]);
    expect(imgPng.suggestedFilename()).toMatch(/\.png$/);
    const [imgSvg] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('[data-testid^="image-svg-"]').first().click(),
    ]);
    expect(imgSvg.suggestedFilename()).toMatch(/\.svg$/);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("symbols-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "../your_files/symbols-v1-desktop.png" });
      await page.getByTestId("symbols-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "../your_files/symbols-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("symbols-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "../your_files/symbols-v1-mobile.png" });
    }
    expect(errors).toEqual([]);
  });

  test("regression built pages", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1795|Fancy/],
      ["/cursive-font-generator", /128/],
      ["/instagram-fonts", /132/],
      ["/discord-fonts", /132/],
      ["/tiktok-fonts", /132/],
      ["/whatsapp-fonts", /132/],
      ["/facebook-fonts", /132/],
      ["/x-fonts", /132/],
      ["/free-fire-stylish-name", /132/],
      ["/pubg-stylish-name", /PUBG/],
      ["/roblox-username-generator", /132/],
      ["/gaming-name-generator", /132/],
      ["/clan-name-generator", /132/],
      ["/morse-code-translator", /Morse/],
      ["/pig-latin-translator", /Pig Latin/],
      ["/binary-text-converter", /Binary/],
      ["/text-repeater", /Repeater/],
      ["/upside-down-text", /132/],
      ["/custom-style-builder", /Custom/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
