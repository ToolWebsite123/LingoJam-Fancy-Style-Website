import { expect, test } from "@playwright/test";

/**
 * Roblox Username Generator sweep: 132 display styles, fits-20 badge +
 * filter, modes Username/Display/Bio1000/Group, username generator +
 * checker, live profile + chat preview with selected styled text,
 * symbol picker, image fonts, alphabet, regression pages.
 */
test.describe("roblox username generator sweep", () => {
  test("page, styles, budget filter, panel tools, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/roblox-username-generator");
    await expect(page).toHaveTitle(/132 Display Styles That Fit 20/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);

    // Default input Shadow Blox (11 visible): fits 20 badge
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("✓ Fits 20");

    // Long input: too-long badge + fits-only filter narrows
    await page.getByTestId("roblox-shared-input").fill("ShadowBloxLegend123456");
    await expect(page.getByTestId("ff-fits-bold-sans")).toContainText("Too long");
    await page.getByTestId("ff-fits-only-toggle").click();
    const fitsCount = await page.locator('[data-testid^="style-card-"]').count();
    expect(fitsCount).toBeLessThan(132);
    await page.getByTestId("ff-fits-only-toggle").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await page.getByTestId("roblox-shared-input").fill("Shadow Blox");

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

    // Card click copies exact styled + preview uses selected styled (Nick bug fix)
    await page.getByTestId("style-card-bold-sans").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗦𝗵𝗮𝗱𝗼𝘄 𝗕𝗹𝗼𝘅");
    await expect(page.getByTestId("rb-preview-display")).toContainText("𝗦𝗵𝗮𝗱𝗼𝘄 𝗕𝗹𝗼𝘅");
    await expect(page.getByTestId("rb-chat-name")).toContainText("𝗦𝗵𝗮𝗱𝗼𝘄 𝗕𝗹𝗼𝘅");
    await expect(page.getByTestId("rb-mode-counter")).toContainText("11 visible · 21 UTF-16 / 20");

    // Symbol picker prefix/suffix with cost syncs preview
    await page.getByTestId("rb-symbol-prefix-bracket-open").click();
    await page.getByTestId("rb-symbol-suffix-bracket-close").click();
    await expect(page.getByTestId("rb-mode-output")).toContainText("『𝗦𝗵𝗮𝗱𝗼𝘄 𝗕𝗹𝗼𝘅』");
    await expect(page.getByTestId("rb-preview-display")).toContainText("『𝗦𝗵𝗮𝗱𝗼𝘄 𝗕𝗹𝗼𝘅』");
    await page.getByTestId("rb-copy-mode-output").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("『𝗦𝗵𝗮𝗱𝗼𝘄 𝗕𝗹𝗼𝘅』");

    // Modes + counters
    await page.getByTestId("rb-mode-username").click();
    await expect(page.getByTestId("rb-mode-counter")).toContainText("/ 20");
    await page.getByTestId("rb-mode-bio").click();
    await expect(page.getByTestId("rb-mode-counter")).toContainText("/ 1000");
    await page.getByTestId("rb-mode-group").click();
    await expect(page.getByTestId("rb-mode-counter")).toContainText("/ 50");
    await page.getByTestId("rb-mode-display").click();

    // Username checker specific errors + sanitized
    await page.getByTestId("rb-username-input").fill("Shadow Blox!");
    await expect(page.getByTestId("rb-username-check")).toContainText("Spaces are not allowed");
    await expect(page.getByTestId("rb-username-sanitized")).toContainText("@ShadowBlox");
    await page.getByTestId("rb-username-use-sanitized").click();
    await expect(page.getByTestId("rb-username-check")).toContainText("Follows the username rules");
    await expect(page.getByTestId("rb-preview-username")).toContainText("@ShadowBlox");
    await page.getByTestId("rb-username-input").fill("𝗦𝗵𝗮𝗱𝗼𝘄");
    await expect(page.getByTestId("rb-username-check")).toContainText("Only plain letters");

    // Generator: 30 ideas, warnings, copy, check sync, shuffle changes
    await expect(page.getByTestId("rb-availability-note")).toContainText("Availability unchecked");
    await expect(page.getByTestId("rb-password-warning")).toContainText("Never type your Roblox password");
    await expect(page.locator('[data-testid^="rb-idea-"]:not([data-testid^="rb-idea-use"])')).toHaveCount(30);
    const firstIdea = await page.getByTestId("rb-idea-0").textContent();
    await page.getByTestId("rb-copy-idea-0").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(firstIdea!.replace("@", ""));
    await page.getByTestId("rb-idea-use-0").click();
    await expect(page.getByTestId("rb-username-input")).toHaveValue(firstIdea!.replace("@", ""));
    await page.getByTestId("rb-gen-vibe").selectOption("cute");
    await page.getByTestId("rb-gen-length").selectOption("short");
    await expect(page.locator('[data-testid^="rb-idea-"]:not([data-testid^="rb-idea-use"])')).toHaveCount(30);
    await page.getByTestId("rb-gen-shuffle").click();
    await expect(page.locator('[data-testid^="rb-idea-"]:not([data-testid^="rb-idea-use"])')).toHaveCount(30);

    // Bio/group/chat edits sync preview
    await page.getByTestId("rb-bio-input").fill("obby pro since 2020");
    await expect(page.getByTestId("rb-preview-bio")).toContainText("obby pro since 2020");
    await page.getByTestId("rb-group-input").fill("Blox Legends");
    await expect(page.getByTestId("rb-preview-group")).toContainText("Blox Legends");
    await page.getByTestId("rb-chat-input").fill("join my game!");
    await expect(page.getByTestId("rb-chat-text")).toContainText("join my game!");

    // Presets + alphabet code points + recipe
    await expect(page.getByTestId("rb-preset-generated-0")).toContainText("『Shadow Blox』");
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");
    await page.getByTestId("roblox-recipe-cute-avatar").click();
    await expect(page.getByTestId("roblox-shared-input")).toHaveValue("Mochi");
    await page.getByTestId("roblox-shared-input").fill("Shadow Blox");

    // Image tab: 24 cards PNG+SVG, download works
    await page.getByTestId("roblox-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-download-"]')).toHaveCount(24);
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('[data-testid^="image-download-"]').first().click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.png$/);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("roblox-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/roblox-v1-desktop.png", fullPage: false });
      await page.getByTestId("roblox-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/roblox-v1-image.png", fullPage: false });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("roblox-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/roblox-v1-mobile.png", fullPage: false });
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
