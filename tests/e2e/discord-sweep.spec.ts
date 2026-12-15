import { expect, test } from "@playwright/test";

/**
 * Discord Font Generator sweep: 132 curated styles, field tabs with
 * UTF-16 limits, username validator, channel sanitizer, live preview,
 * Markdown + ANSI + timestamp generators, image fonts, alphabet,
 * regression pages.
 */
test.describe("discord font generator sweep", () => {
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

    await page.goto("/discord-fonts");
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

    // Category dropdown: Gaming = 22, Safe only = 12
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-gaming").click();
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

    // Card click updates live preview name; copy exact
    await page.getByTestId("style-card-bold-sans").click();
    await expect(page.getByTestId("discord-preview-name")).toContainText(
      "𝗦𝗵𝗮𝗱𝗼𝘄 𝗙𝗼𝘅",
    );
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe("𝗦𝗵𝗮𝗱𝗼𝘄 𝗙𝗼𝘅");

    // Field tabs + UTF-16 counter
    await expect(page.getByTestId("discord-field-counter")).toContainText(
      "/32",
    );
    await page.getByTestId("discord-field-bio").click();
    await expect(page.getByTestId("discord-field-counter")).toContainText(
      "/190",
    );
    await page.getByTestId("discord-field-channel").click();
    await expect(page.getByTestId("discord-field-hint")).toContainText(
      "lowercases",
    );
    await page.getByTestId("discord-field-display").click();

    // Username validator
    await page.getByTestId("discord-username-input").fill("Shadow Fox!");
    await expect(page.getByTestId("discord-username-result")).toContainText(
      "lowercase",
    );
    await page.getByTestId("discord-username-input").fill("shadow.fox_07");
    await expect(page.getByTestId("discord-username-result")).toContainText(
      "Valid username",
    );

    // Channel sanitizer exact result + copy
    await page.getByTestId("discord-shared-input").fill("General Chat!");
    await expect(page.getByTestId("discord-channel-result")).toContainText(
      "#general-chat",
    );
    await expect(page.getByTestId("discord-preview-channel")).toContainText(
      "general-chat",
    );
    await page.getByTestId("discord-channel-copy").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "general-chat",
    );
    await page.getByTestId("discord-shared-input").fill("Shadow Fox");

    // Markdown generator copy exact
    await expect(page.getByTestId("discord-markdown-spoiler")).toContainText(
      "||Shadow Fox||",
    );
    await page.getByTestId("discord-markdown-bold-copy").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "**Shadow Fox**",
    );

    // ANSI generator: pick red + bold, copy contains escape codes
    await page.getByTestId("discord-ansi-red").click();
    await page.getByTestId("discord-ansi-bold").click();
    await page.getByTestId("discord-ansi-copy").click();
    const ansi = await page.evaluate(() => navigator.clipboard.readText());
    expect(ansi).toContain("```ansi");
    expect(ansi).toContain("\u001b[1;31mShadow Fox\u001b[0m");

    // Timestamp generator copy exact format
    await page
      .getByTestId("discord-timestamp-input")
      .fill("2026-12-25T18:00");
    await page.getByTestId("discord-timestamp-relative-copy").click();
    const ts = await page.evaluate(() => navigator.clipboard.readText());
    expect(ts).toMatch(/^<t:\d+:R>$/);
    await expect(
      page.getByTestId("discord-timestamp-full-preview"),
    ).toContainText("2026");

    // Alphabet code points
    await expect(
      page.locator('[data-testid^="alphabet-codepoint-"]').first(),
    ).toContainText("U+");

    // Recipe sets text + category
    await page.getByTestId("discord-recipe-gaming-name").click();
    await expect(page.getByTestId("discord-shared-input")).toHaveValue(
      "Shadow Fox 07",
    );

    // Image fonts tab: 24 cards, PNG + SVG buttons
    await page.getByTestId("discord-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(
      24,
    );
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-download-"]')).toHaveCount(
      24,
    );

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("discord-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/discord-v1-desktop.png",
        fullPage: false,
      });
      await page.getByTestId("discord-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/discord-v1-image.png",
        fullPage: false,
      });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("discord-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/discord-v1-mobile.png",
        fullPage: false,
      });
    }

    expect(errors).toEqual([]);
  });

  test("regression: built pages still load with counts", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1064|Fancy/],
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
    ];
    for (const [url, pattern] of pages) {
      const response = await page.goto(url);
      expect(response?.status(), url).toBe(200);
      await expect(page.locator("h1").first()).toContainText(/.+/);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
