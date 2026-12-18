import { expect, test } from "@playwright/test";

/** Clan sweep: 144 styles, game badges, no panel section (removed per Max), image, regression. */
test.describe("clan name generator sweep", () => {
  test("page, styles, badges, no panel, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", e => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/clan-name-generator");
    await expect(page).toHaveTitle(/Clan\ Name\ Generator:\ Cool\ Gaming\ and\ Fantasy\ Clan\ Names/);
    await expect(page.getByTestId("hero-band")).toContainText("144");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // Default FF Guild /12: "Shadow Wolves" 13 visible = too long; PUBG clan rescues
    await expect(page.getByTestId("clan-game-selector")).toBeVisible();
    if (await page.getByTestId("show-all-styles-button").count()) await page.getByTestId("show-all-styles-button").evaluate((el) => (el as HTMLElement).click()); // Part4: render beyond first 40
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("Too long");
    await page.getByTestId("clan-game-pubg-clan").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits PUBG Clan 20");
    await page.getByTestId("clan-game-discord-server").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits Discord 100");
    await page.getByTestId("clan-game-generic").click();
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits Clan 32");
    await page.getByTestId("clan-game-free-fire-guild").click();
    await expect(page.getByTestId("clan-game-note")).toContainText("Free Fire Guild /12");

    // Fits-only filter narrows at FF12, restore
    await page.getByTestId("ff-fits-only-toggle").click();
    expect(await page.locator('[data-testid^="style-card-"]').count()).toBeLessThan(132);
    await page.getByTestId("ff-fits-only-toggle").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches

    // Category Gothic 22, Safe 12, search
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-gothic").click();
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
    await page.getByTestId("style-search-input").fill("fraktur");
    await expect(page.getByTestId("style-card-bold-fraktur")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Card click copies exact; panel section removed (game selector stays)
    if (await page.getByTestId("show-all-styles-button").count()) await page.getByTestId("show-all-styles-button").evaluate((el) => (el as HTMLElement).click()); // Part4: render beyond first 40
    await page.getByTestId("style-card-bold-sans").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝘃𝗲𝘀");
    await expect(page.getByTestId("clan-preview-name")).toHaveCount(0);
    await expect(page.getByTestId("clan-tag-input")).toHaveCount(0);
    await expect(page.locator('[data-testid^="clan-idea-"]')).toHaveCount(0);

    // No alphabet section (removed per Max) + recipe
    await expect(page.locator('[data-testid^="alphabet-"]')).toHaveCount(0);
    await page.locator('[data-testid^="clan-recipe-cute-clan"]:visible').click();
    await expect(page.getByTestId("clan-shared-input")).toHaveValue("Mochi Club");
    await page.getByTestId("clan-shared-input").fill("Shadow Wolves");

    // Image tab 24 PNG+SVG download
    await page.getByTestId("clan-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    const [dl] = await Promise.all([page.waitForEvent("download"), page.locator('[data-testid^="image-download-"]').first().click()]);
    expect(dl.suggestedFilename()).toMatch(/\.png$/);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("clan-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/clan-v1-desktop.png" });
      await page.getByTestId("clan-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/clan-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("clan-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/clan-v1-mobile.png" });
    }
    expect(errors).toEqual([]);
  });

  test("regression built pages", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1795|Fancy/], ["/cursive-font-generator", /128/],
      ["/instagram-fonts", /144/], ["/discord-fonts", /144/], ["/tiktok-fonts", /144/],
      ["/whatsapp-fonts", /132/], ["/facebook-fonts", /132/], ["/x-fonts", /132/],
      ["/free-fire-stylish-name", /132/], ["/pubg-stylish-name", /PUBG/],
      ["/roblox-username-generator", /132/], ["/gaming-name-generator", /132/],
      ["/custom-style-builder", /Custom/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
