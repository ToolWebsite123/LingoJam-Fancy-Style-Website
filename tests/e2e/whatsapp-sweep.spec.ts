import { expect, test } from "@playwright/test";

/**
 * WhatsApp Font Generator sweep: 132 styles, native markup generator,
 * field counters, presets from text, live chat/profile/status preview,
 * image fonts, alphabet, regression pages.
 */
test.describe("whatsapp font generator sweep", () => {
  test("page, styles, categories, panel tools, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/whatsapp-fonts");
    await expect(page).toHaveTitle(/132 Copy & Paste/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // Search
    await page.getByTestId("style-search-input").fill("fraktur");
    await expect(page.getByTestId("style-card-bold-fraktur")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Category: Gothic = 22, Safe only = 12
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

    // Card click updates preview name + chat; copy exact
    await page.getByTestId("whatsapp-shared-input").fill("Good Morning");
    await page.getByTestId("style-card-bold-sans").click();
    await expect(page.getByTestId("whatsapp-preview-name")).toContainText("𝗚𝗼𝗼𝗱 𝗠𝗼𝗿𝗻𝗶𝗻𝗴");
    await expect(page.getByTestId("whatsapp-preview-message")).toContainText("𝗚𝗼𝗼𝗱 𝗠𝗼𝗿𝗻𝗶𝗻𝗴");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗚𝗼𝗼𝗱 𝗠𝗼𝗿𝗻𝗶𝗻𝗴");
    // Name dual counter /25: 12 visible, 23 UTF-16
    await expect(page.getByTestId("whatsapp-name-counter")).toContainText("12 visible · 23 UTF-16 / 25");

    // Native markup generator exact + copy
    await expect(page.getByTestId("whatsapp-markup-bold")).toContainText("*Good Morning*");
    await expect(page.getByTestId("whatsapp-markup-bold-italic")).toContainText("*_Good Morning_*");
    await expect(page.getByTestId("whatsapp-markup-mono")).toContainText("```Good Morning```");
    await page.getByTestId("whatsapp-copy-markup-all").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("*_~Good Morning~_*");

    // Field counters + preview sync
    await expect(page.getByTestId("whatsapp-about-counter")).toContainText("/ 139");
    await page.getByTestId("whatsapp-about-counter-input").fill("Alhamdulillah ✨");
    await expect(page.getByTestId("whatsapp-preview-about")).toContainText("Alhamdulillah");
    await page.getByTestId("whatsapp-status-counter-input").fill("Eid vibes 🌙");
    await expect(page.getByTestId("whatsapp-preview-status-caption")).toContainText("Eid vibes");
    await expect(page.getByTestId("whatsapp-group-name-counter")).toContainText("/ 100");

    // Presets generated from text + copy
    await expect(page.getByTestId("whatsapp-preset-wish-bold")).toContainText("*Good Morning* 🎉");
    await page.getByTestId("whatsapp-copy-preset-group-crown").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("👑");

    // Alphabet code points
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");

    // Recipe
    await page.getByTestId("whatsapp-recipe-group-name").click();
    await expect(page.getByTestId("whatsapp-shared-input")).toHaveValue("Family Group");

    // Image tab
    await page.getByTestId("whatsapp-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-download-"]')).toHaveCount(24);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("whatsapp-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/whatsapp-v1-desktop.png", fullPage: false });
      await page.getByTestId("whatsapp-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/whatsapp-v1-image.png", fullPage: false });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("whatsapp-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/whatsapp-v1-mobile.png", fullPage: false });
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
