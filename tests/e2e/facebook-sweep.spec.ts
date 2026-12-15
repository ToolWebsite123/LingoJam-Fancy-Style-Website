import { expect, test } from "@playwright/test";

/**
 * Facebook Font Generator sweep: 132 styles, big-text background post
 * maker, field counters, presets from text, live post/profile preview,
 * image fonts, alphabet, regression pages (incl. WhatsApp).
 */
test.describe("facebook font generator sweep", () => {
  test("page, styles, categories, panel tools, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/facebook-fonts");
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

    // Card click updates preview + post; copy exact
    await page.getByTestId("facebook-shared-input").fill("Big Announcement");
    await page.getByTestId("style-card-bold-sans").click();
    await expect(page.getByTestId("facebook-preview-name")).toContainText("𝗕𝗶𝗴 𝗔𝗻𝗻𝗼𝘂𝗻𝗰𝗲𝗺𝗲𝗻𝘁");
    await expect(page.getByTestId("facebook-post-text")).toContainText("𝗕𝗶𝗴 𝗔𝗻𝗻𝗼𝘂𝗻𝗰𝗲𝗺𝗲𝗻𝘁");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗕𝗶𝗴 𝗔𝗻𝗻𝗼𝘂𝗻𝗰𝗲𝗺𝗲𝗻𝘁");
    // Name dual counter /50 + fancy-name warning
    await expect(page.getByTestId("facebook-name-counter")).toContainText("16 visible · 31 UTF-16 / 50");
    await expect(page.getByTestId("facebook-name-warning")).toContainText("usually reject");

    // Big-text maker: background switch, size, PNG download
    await expect(page.getByTestId("facebook-bigtext-canvas")).toBeVisible();
    await page.getByTestId("facebook-bg-sunset").click();
    await expect(page.getByTestId("facebook-bg-sunset")).toHaveAttribute("aria-pressed", "true");
    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("facebook-bigtext-download").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("lingojam-facebook-big-text.png");
    const path = await download.path();
    expect(path).toBeTruthy();

    // Field counters + preview sync
    await expect(page.getByTestId("facebook-bio-counter")).toContainText("/ 101");
    await page.getByTestId("facebook-bio-counter-input").fill("Alhamdulillah ✨");
    await expect(page.getByTestId("facebook-preview-bio")).toContainText("Alhamdulillah");
    await expect(page.getByTestId("facebook-page-counter")).toContainText("/ 75");
    await expect(page.getByTestId("facebook-group-counter")).toContainText("/ 75");

    // Presets generated from text + copy
    await expect(page.getByTestId("facebook-preset-question-poll")).toContainText("Big Announcement — Yes or No?");
    await page.getByTestId("facebook-copy-preset-announce-bold").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("📢");

    // Alphabet code points
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");

    // Recipe
    await page.getByTestId("facebook-recipe-birthday-post").click();
    await expect(page.getByTestId("facebook-shared-input")).toHaveValue("Happy Birthday");

    // Image tab
    await page.getByTestId("facebook-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-download-"]')).toHaveCount(24);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("facebook-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/facebook-v1-desktop.png", fullPage: false });
      await page.getByTestId("facebook-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/facebook-v1-image.png", fullPage: false });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("facebook-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/facebook-v1-mobile.png", fullPage: false });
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
