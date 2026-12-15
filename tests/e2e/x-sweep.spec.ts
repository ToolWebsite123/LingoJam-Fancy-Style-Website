import { expect, test } from "@playwright/test";

/**
 * X Font Generator sweep: 132 styles, per-card weighted counts,
 * break warnings, weighted counters, username validator, live
 * post/profile preview, thread splitter, presets, image fonts,
 * alphabet, regression pages (incl. WhatsApp + Facebook).
 */
test.describe("x font generator sweep", () => {
  test("page, styles, categories, panel tools, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/x-fonts");
    await expect(page).toHaveTitle(/132 Copy & Paste/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(132);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // Per-card weighted count: "Building in Public" bold-sans = 16 math letters x2 + 2 spaces
    await expect(page.getByTestId("char-count-bold-sans")).toContainText("34 / 280 weighted");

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
    await page.getByTestId("x-shared-input").fill("Building in Public");
    await page.getByTestId("style-card-bold-sans").click();
    await expect(page.getByTestId("x-preview-name")).toContainText("𝗕𝘂𝗶𝗹𝗱𝗶𝗻𝗴 𝗶𝗻 𝗣𝘂𝗯𝗹𝗶𝗰");
    await expect(page.getByTestId("x-post-text")).toContainText("𝗕𝘂𝗶𝗹𝗱𝗶𝗻𝗴 𝗶𝗻 𝗣𝘂𝗯𝗹𝗶𝗰");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("𝗕𝘂𝗶𝗹𝗱𝗶𝗻𝗴 𝗶𝗻 𝗣𝘂𝗯𝗹𝗶𝗰");
    // Weighted counters: post /280, name /50, bio /160
    await expect(page.getByTestId("x-post-counter")).toContainText("34 weighted / 280");
    await expect(page.getByTestId("x-name-counter")).toContainText("34 weighted / 50");
    await expect(page.getByTestId("x-bio-counter")).toContainText("/ 160");

    // Break warnings for hashtag/mention/URL
    await page.getByTestId("x-shared-input").fill("Launch #BuildInPublic thanks @lingojam see example.com");
    await expect(page.getByTestId("x-break-warnings")).toBeVisible();
    await expect(page.getByTestId("x-warning-hashtag")).toContainText("breaks the clickable hashtag");
    await expect(page.getByTestId("x-warning-mention")).toContainText("breaks the mention");
    await expect(page.getByTestId("x-warning-url")).toContainText("stops counting as 23");
    await page.getByTestId("x-shared-input").fill("Building in Public");
    await expect(page.getByTestId("x-break-warnings")).toHaveCount(0);

    // Username validator + sanitized sync into preview
    await page.getByTestId("x-username-input").fill("My Cool.Name!");
    await expect(page.getByTestId("x-username-status")).toContainText("Not valid");
    await expect(page.getByTestId("x-username-sanitized")).toContainText("@My_Cool_Name");
    await expect(page.getByTestId("x-preview-username")).toContainText("@My_Cool_Name");
    await page.getByTestId("x-username-input").fill("lingojam");
    await expect(page.getByTestId("x-username-status")).toContainText("Valid username");

    // Bio edit syncs to profile preview
    await page.getByTestId("x-bio-counter-input").fill("Alhamdulillah ✨ building daily");
    await expect(page.getByTestId("x-preview-bio")).toContainText("Alhamdulillah");

    // Thread splitter: default text splits, each post within limit, copy works
    await expect(page.getByTestId("x-thread-summary")).toContainText("posts");
    const threadPosts = page.locator('[data-testid^="x-thread-post-"]');
    expect(await threadPosts.count()).toBeGreaterThan(1);
    await expect(page.getByTestId("x-thread-count-0")).toContainText("/ 280 weighted");
    await page.getByTestId("x-copy-thread-0").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("(1/");
    await page.getByTestId("x-copy-thread-all").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("(2/");

    // Presets generated from text + copy
    await expect(page.getByTestId("x-preset-post-question")).toContainText("Building in Public — agree or disagree?");
    await page.getByTestId("x-copy-preset-thread-bold").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("🧵");

    // Alphabet code points
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");

    // Recipe
    await page.getByTestId("x-recipe-thread-hook").click();
    await expect(page.getByTestId("x-shared-input")).toHaveValue("5 lessons from building in public");

    // Image tab
    await page.getByTestId("x-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-download-"]')).toHaveCount(24);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("x-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/x-v1-desktop.png", fullPage: false });
      await page.getByTestId("x-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/x-v1-image.png", fullPage: false });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("x-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/x-v1-mobile.png", fullPage: false });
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
