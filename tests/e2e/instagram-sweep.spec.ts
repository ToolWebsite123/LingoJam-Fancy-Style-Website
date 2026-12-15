import { expect, test } from "@playwright/test";

/**
 * Instagram Font Generator sweep: 132 curated styles, bio builder with
 * true styled counting, template no-silent-overwrite, live profile
 * preview, line-break fixer, image fonts, alphabet, regression pages.
 */
test.describe("instagram font generator sweep", () => {
  test("page, styles, categories, bio builder, preview, image tab", async ({
    page,
    context,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/instagram-fonts");
    await expect(page).toHaveTitle(/132 Copy & Paste/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(
      132,
    );
    // No horizontal overflow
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
    await page.getByTestId("style-search-input").fill("camera");
    await expect(page.getByTestId("style-card-ig-camera-script")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Category dropdown: Cute = 25, Safe only = 12
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-cute").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(25);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-all").click();
    await page.getByTestId("category-menu").click();
    await page.getByTestId("safe-styles-toggle").click();
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(12);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("safe-styles-toggle").click();
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(
      132,
    );

    // Card click updates profile Name preview; copy exact
    await page.getByTestId("style-card-bold-sans").click();
    await expect(page.getByTestId("instagram-preview-name")).toContainText(
      "𝗗𝗶𝗴𝗶𝘁𝗮𝗹 𝗖𝗿𝗲𝗮𝘁𝗼𝗿",
    );
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe("𝗗𝗶𝗴𝗶𝘁𝗮𝗹 𝗖𝗿𝗲𝗮𝘁𝗼𝗿");

    // Bio builder: counter, add/delete line, per-line style warning
    await expect(page.getByTestId("instagram-bio-counter")).toContainText(
      "/ 150 characters · 3 lines",
    );
    await page.getByTestId("instagram-bio-add-line").click();
    await expect(page.getByTestId("instagram-bio-counter")).toContainText(
      "4 lines",
    );
    await page.getByTestId("instagram-bio-delete-3").click();
    await expect(page.getByTestId("instagram-bio-counter")).toContainText(
      "3 lines",
    );
    await page
      .getByTestId("instagram-bio-style-0")
      .selectOption("squared");
    await expect(page.getByTestId("instagram-bio-line-0")).toContainText(
      "May show □ boxes",
    );
    await page
      .getByTestId("instagram-bio-style-0")
      .selectOption("bold-script");

    // Template never silently overwrites edited text
    await page.getByTestId("instagram-bio-text-0").fill("My Own Bio");
    await page.getByTestId("instagram-template-travel").click();
    await expect(
      page.getByTestId("instagram-template-confirm"),
    ).toBeVisible();
    await page.getByTestId("instagram-template-keep").click();
    await expect(page.getByTestId("instagram-bio-text-0")).toHaveValue(
      "My Own Bio",
    );
    await expect(page.getByTestId("instagram-preview-bio")).toContainText(
      "✈️",
    );

    // Separators + Copy Full Bio
    await page.getByTestId("instagram-separator-✦").click();
    await page.getByTestId("instagram-copy-bio").click();
    const bio = await page.evaluate(() => navigator.clipboard.readText());
    expect(bio).toContain("✦");
    expect(bio.split("\n").length).toBeGreaterThanOrEqual(4);

    // Username guidance
    await page.getByTestId("instagram-username-input").fill("𝓂𝓎.𝓃𝒶𝓂𝑒");
    await expect(
      page.getByTestId("instagram-username-warning"),
    ).toContainText("plain letters");
    await page.getByTestId("instagram-username-input").fill("my.name_07");
    await expect(
      page.getByTestId("instagram-username-warning"),
    ).toHaveCount(0);
    await expect(page.getByTestId("instagram-preview-username")).toHaveText(
      "my.name_07",
    );

    // Line-break fixer
    await page
      .getByTestId("instagram-caption-input")
      .fill("hello\n\nworld");
    await page.getByTestId("instagram-copy-caption").click();
    const caption = await page.evaluate(() => navigator.clipboard.readText());
    expect(caption).toBe("hello\nㅤ\nworld");

    // Alphabet tabs with code points
    await expect(page.getByTestId("instagram-alphabet")).toBeVisible();
    await expect(
      page.locator('[data-testid^="alphabet-codepoint-"]').first(),
    ).toContainText("U+");

    // Image fonts tab: 24 cards, PNG + SVG buttons
    await page.getByTestId("instagram-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(
      page.locator('[data-testid^="image-svg-"]'),
    ).toHaveCount(24);
    await expect(
      page.locator('[data-testid^="image-download-"]'),
    ).toHaveCount(24);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("instagram-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/insta-v1-desktop.png",
        fullPage: false,
      });
      await page.getByTestId("instagram-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/insta-v1-image.png",
        fullPage: false,
      });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("instagram-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: "test-results/insta-v1-mobile.png",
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
    ];
    for (const [url, pattern] of pages) {
      const response = await page.goto(url);
      expect(response?.status(), url).toBe(200);
      await expect(page.locator("h1").first()).toContainText(/.+/);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
