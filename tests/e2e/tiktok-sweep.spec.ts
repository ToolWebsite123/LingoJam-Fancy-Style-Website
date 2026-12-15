import { expect, test } from "@playwright/test";

/**
 * TikTok Font Generator sweep: 132 curated styles, bio builder with dual
 * counting, username sanitizer, live profile + video caption previews,
 * caption templates, comment/LIVE helpers, image fonts, alphabet,
 * regression pages.
 */
test.describe("tiktok font generator sweep", () => {
  test("page, styles, categories, panel tools, image tab", async ({
    page,
    context,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/tiktok-fonts");
    await expect(page).toHaveTitle(/132 Copy & Paste/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        ),
      )
      .toBeLessThanOrEqual(1);

    // Search filters styles
    await page.getByTestId("style-search-input").fill("katana");
    await expect(page.getByTestId("style-card-katana-frame")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Category dropdown: Cute = 22, Safe only = 12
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

    // Card click updates live profile name; copy exact
    await page.getByTestId("tiktok-shared-input").fill("TikTok Bio");
    await page.getByTestId("style-card-bold-sans").click();
    await expect(page.getByTestId("tiktok-preview-name")).toContainText(
      "𝗧𝗶𝗸𝗧𝗼𝗸 𝗕𝗶𝗼",
    );
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "𝗧𝗶𝗸𝗧𝗼𝗸 𝗕𝗶𝗼",
    );
    // Name dual counter: 10 visible, 19 UTF-16 (space counts once)
    await expect(page.getByTestId("tiktok-name-counter")).toContainText(
      "10 visible · 19 UTF-16 / 30",
    );

    // Bio builder: dual counter /80, template applies, copy full bio
    await expect(page.getByTestId("tiktok-bio-counter")).toContainText(
      "UTF-16 / 80",
    );
    await expect(page.getByTestId("tiktok-bio-counter")).toContainText(
      "Fits either way",
    );
    await page.getByTestId("tiktok-template-cute").click();
    await expect(page.getByTestId("tiktok-preview-bio")).toContainText("ⓗ");
    await page.getByTestId("tiktok-copy-bio").click();
    const bio = await page.evaluate(() => navigator.clipboard.readText());
    expect(bio).toContain("ⓗ");
    expect(bio.length).toBeLessThanOrEqual(80);

    // Edited bio + template = confirm, never silent overwrite
    await page.getByTestId("tiktok-bio-text-0").fill("my own line");
    await page.getByTestId("tiktok-template-gamer").click();
    await expect(page.getByTestId("tiktok-template-confirm")).toBeVisible();
    await page.getByTestId("tiktok-template-keep").click();
    await expect(page.getByTestId("tiktok-bio-text-0")).toHaveValue(
      "my own line",
    );

    // Username sanitizer exact result + copy + preview sync
    await page.getByTestId("tiktok-username-input").fill("@My Cool.Name!");
    await expect(page.getByTestId("tiktok-username-sanitized")).toContainText(
      "@my_cool.name",
    );
    await expect(page.getByTestId("tiktok-preview-username")).toContainText(
      "@my_cool.name",
    );
    await expect(page.getByTestId("tiktok-video-username")).toContainText(
      "@my_cool.name",
    );
    await page.getByTestId("tiktok-copy-username").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "my_cool.name",
    );

    // Caption template uses shared input; video preview updates; copy exact
    await page.getByTestId("tiktok-caption-template-pov").click();
    await expect(page.getByTestId("tiktok-preview-caption")).toContainText(
      "POV: TikTok Bio",
    );
    await page.getByTestId("tiktok-copy-caption").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "POV: TikTok Bio",
    );
    await expect(page.getByTestId("tiktok-caption-counter")).toContainText(
      "/ 4000",
    );

    // Comment + LIVE helpers: counters and video comment bubble
    await page.getByTestId("tiktok-comment-input").fill("underrated creator");
    await expect(page.getByTestId("tiktok-preview-comment")).toContainText(
      "underrated creator",
    );
    await expect(page.getByTestId("tiktok-comment-counter")).toContainText(
      "/ 150",
    );
    await page.getByTestId("tiktok-live-input").fill("ranked grind tonight");
    await expect(page.getByTestId("tiktok-live-counter")).toContainText(
      "20 visible",
    );

    // Alphabet code points
    await expect(
      page.locator('[data-testid^="alphabet-codepoint-"]').first(),
    ).toContainText("U+");

    // Recipe sets text + category
    await page.getByTestId("tiktok-recipe-gaming-name").click();
    await expect(page.getByTestId("tiktok-shared-input")).toHaveValue(
      "Shadow Fox 07",
    );

    // Image fonts tab: 24 cards, PNG + SVG buttons
    await page.getByTestId("tiktok-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(
      24,
    );
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-download-"]')).toHaveCount(
      24,
    );

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("tiktok-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/tiktok-v1-desktop.png",
        fullPage: false,
      });
      await page.getByTestId("tiktok-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/tiktok-v1-image.png",
        fullPage: false,
      });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("tiktok-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/tiktok-v1-mobile.png",
        fullPage: false,
      });
    }

    expect(errors).toEqual([]);
  });

  test("regression: built pages still load with counts", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1626|Fancy/],
      ["/cursive-font-generator", /128/],
      ["/bold-font-generator", /132/],
      ["/italic-font-generator", /126/],
      ["/gothic-font-generator", /126/],
      ["/bubble-text-generator", /126/],
      ["/small-text-generator", /126/],
      ["/small-caps-generator", /128/],
      ["/monospace-font-generator", /130/],
      ["/custom-style-builder", /Custom/],
      ["/instagram-fonts", /132/],
      ["/discord-fonts", /132/],
    ];
    for (const [url, pattern] of pages) {
      const response = await page.goto(url);
      expect(response?.status(), url).toBe(200);
      await expect(page.locator("h1").first()).toContainText(/.+/);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
