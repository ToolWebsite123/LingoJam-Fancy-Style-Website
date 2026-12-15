import { expect, test } from "@playwright/test";

/** Clan sweep: 132 styles, game badges, tag initials, motto, roster, CSV, preview, image, regression. */
test.describe("clan name generator sweep", () => {
  test("page, styles, badges, panel tools, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", e => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/clan-name-generator");
    await expect(page).toHaveTitle(/132 Styled Clan Names/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // Default FF Guild /12: "Shadow Wolves" 13 visible = too long; PUBG clan rescues
    await expect(page.getByTestId("clan-game-selector")).toBeVisible();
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
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);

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
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await page.getByTestId("style-search-input").fill("fraktur");
    await expect(page.getByTestId("style-card-bold-fraktur")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Card click copies exact, preview styled, fits strip honesty
    await page.getByTestId("style-card-bold-sans").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝘃𝗲𝘀");
    await expect(page.getByTestId("clan-full-output")).toContainText("𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝘃𝗲𝘀");
    await expect(page.getByTestId("clan-preview-name")).toContainText("𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝘃𝗲𝘀");
    await expect(page.getByTestId("clan-fits-free-fire-guild")).toContainText("✗ FF Guild 12");
    await expect(page.getByTestId("clan-fits-pubg-clan")).toContainText("✓ PUBG Clan 20");

    // Initials suggestions SW, pick SHDW, roster updates tag counted
    await expect(page.getByTestId("clan-tag-suggestion-SW")).toBeVisible();
    await page.getByTestId("clan-tag-suggestion-SHDW").click();
    await expect(page.getByTestId("clan-tag-input")).toHaveValue("SHDW");
    await expect(page.getByTestId("clan-roster-bracket")).toContainText("[SHDW] Shadow");
    await page.getByTestId("clan-member-input").fill("Viper");
    await expect(page.getByTestId("clan-roster-lenticular")).toContainText("『SHDW』Viper");
    await page.getByTestId("clan-copy-roster-bracket").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("[SHDW] Viper");
    await page.getByTestId("clan-tag-suggestion-SW").click();
    await page.getByTestId("clan-member-input").fill("Shadow");

    // Symbol picker + tag frame copy exact
    await page.getByTestId("clan-symbol-prefix-star").click();
    await page.getByTestId("clan-symbol-suffix-star").click();
    await expect(page.getByTestId("clan-full-output")).toContainText("★𝗦𝗵𝗮𝗱𝗼𝘄 𝗪𝗼𝗹𝘃𝗲𝘀★");
    await page.getByTestId("clan-prefix-input").fill("");
    await page.getByTestId("clan-suffix-input").fill("");
    await page.getByTestId("clan-copy-tag-lenticular").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("『SW』");

    // Motto 6 + shuffle + copy
    await expect(page.locator('[data-testid^="clan-motto-"]:not([data-testid="clan-motto-shuffle"])')).toHaveCount(6);
    const motto = await page.getByTestId("clan-motto-0").textContent();
    await page.getByTestId("clan-copy-motto-0").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(motto);
    await page.getByTestId("clan-motto-shuffle").click();
    await expect(page.locator('[data-testid^="clan-motto-"]:not([data-testid="clan-motto-shuffle"])')).toHaveCount(6);

    // Ideas 30 keyword, vibe, CSV download
    await expect(page.getByTestId("clan-availability-note")).toContainText("Availability unchecked");
    await expect(page.locator('[data-testid^="clan-idea-"]:not([data-testid^="clan-idea-fits"])')).toHaveCount(30);
    expect((await page.getByTestId("clan-idea-0").textContent())!.toLowerCase()).toContain("shadow");
    await page.getByTestId("clan-gen-keyword").fill("Viper");
    await expect(page.getByTestId("clan-idea-0")).toContainText(/viper/i);
    await page.getByTestId("clan-gen-vibe").selectOption("royal");
    await page.getByTestId("clan-gen-shuffle").click();
    await expect(page.locator('[data-testid^="clan-idea-"]:not([data-testid^="clan-idea-fits"])')).toHaveCount(30);
    const [csv] = await Promise.all([page.waitForEvent("download"), page.getByTestId("clan-csv-download").click()]);
    expect(csv.suggestedFilename()).toBe("lingojam-clan-names.csv");

    // Presets, alphabet codepoints, recipe
    await expect(page.getByTestId("clan-preset-generated-0")).toContainText("『Shadow Wolves』");
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");
    await page.getByTestId("clan-recipe-cute-clan").click();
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
      ["/fancy-text-generator", /1626|Fancy/], ["/cursive-font-generator", /128/],
      ["/instagram-fonts", /132/], ["/discord-fonts", /132/], ["/tiktok-fonts", /132/],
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
