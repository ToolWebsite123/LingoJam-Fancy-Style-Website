import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

/** Decorated sweep: 132 styles, custom builder, frame library, fit, framed image, regression. */
test.describe("decorated text generator sweep", () => {
  test("page, styles, builder, alphabet, framed image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    const res = await page.goto("/decorated-text-generator");
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/132 Frames/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);
    await expect(page.getByTestId("decorated-shared-input")).toHaveValue("Decorated Text");

    // Categories: Royal 22, Gaming 22, Safe only 12, search
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-royal").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(22);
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
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await page.getByTestId("style-search-input").fill("royal wings");
    await expect(page.getByTestId("style-card-decor-royal-wings")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Card click copies exact, selected preview syncs
    await page.getByTestId("style-card-decor-royal-wings").click();
    const copiedCard = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedCard).toBe("꧁༺ Decorated Text ༻꧂");
    await expect(page.getByTestId("decorated-selected-output")).toHaveText("꧁༺ Decorated Text ༻꧂");

    // Custom builder: default royal frame, counts + fit
    await expect(page.getByTestId("decorated-builder-output")).toHaveText("꧁༺ Decorated Text ༻꧂");
    await expect(page.getByTestId("decorated-builder-counts")).toContainText("frame cost +6");
    await expect(page.getByTestId("decorated-fit-ig-bio")).toContainText("✓ Fits");
    await expect(page.getByTestId("decorated-fit-ff-name")).toContainText("✗ Too long");

    // Custom prefix/suffix free text + symbol palette insert
    await page.getByTestId("decorated-prefix").fill("★彡 ");
    await page.getByTestId("decorated-suffix").fill(" 彡★");
    await expect(page.getByTestId("decorated-builder-output")).toHaveText("★彡 Decorated Text 彡★");
    await page.getByTestId("decorated-target-suffix").click();
    await page.getByTestId("decorated-symbol-0").click(); // ★ into suffix front
    await expect(page.getByTestId("decorated-suffix")).toHaveValue("★ 彡★");
    await page.getByTestId("decorated-clear-frame").click();
    await expect(page.getByTestId("decorated-builder-output")).toHaveText("Decorated Text");

    // Frame library + category filter
    await page.getByTestId("decorated-frame-cat-gaming").click();
    await page.getByTestId("decorated-frame-warrior").click();
    await expect(page.getByTestId("decorated-builder-output")).toHaveText("꧁☬ Decorated Text ☬꧂");
    await page.getByTestId("decorated-frame-cat-all").click();

    // Between letters + inner style
    await page.getByTestId("decorated-sep-star").click();
    await expect(page.getByTestId("decorated-builder-output")).toContainText("D★e★c★o★r★a★t★e★d");
    await page.getByTestId("decorated-sep-none").click();
    await page.getByTestId("decorated-inner-style").selectOption("bold-sans");
    await expect(page.getByTestId("decorated-builder-output")).toContainText("𝗗𝗲𝗰𝗼𝗿𝗮𝘁𝗲𝗱");
    await page.getByTestId("decorated-inner-style").selectOption("plain");

    // Builder copy exact
    await page.getByTestId("decorated-copy-builder").click();
    const copiedBuilder = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedBuilder).toBe("꧁☬ Decorated Text ☬꧂");

    // Recipe + preset
    await page.locator('[data-testid^="decorated-recipe-gaming-name"]:visible').click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(22);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-all").click();
    await page.locator('[data-testid^="decorated-preset-welcome"]:visible').click();
    await expect(page.getByTestId("decorated-shared-input")).toHaveValue("Welcome");
    await page.getByTestId("decorated-shared-input").fill("Decorated Text");

    // Alphabet tabs + codepoints
    await expect(page.getByTestId("decorated-alphabet")).toBeVisible();
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");
    await page.getByTestId("alphabet-tab-numbers").click();

    // Image tab: 24 fonts, frame picker, PNG+SVG framed
    await page.getByTestId("decorated-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.getByTestId("image-frame-select")).toHaveValue("royal-wings");
    await page.getByTestId("image-frame-select").selectOption("star-wave");
    const [dl] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('[data-testid^="image-download-"]').first().click(),
    ]);
    expect(dl.suggestedFilename()).toMatch(/\.png$/);
    const [svg] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('[data-testid^="image-svg-"]').first().click(),
    ]);
    expect(svg.suggestedFilename()).toMatch(/\.svg$/);
    const svgText = readFileSync((await svg.path())!, "utf8");
    expect(svgText).toContain("★彡");
    expect(svgText).toContain("@font-face");

    await page.getByTestId("decorated-tab-copy").click();
    if (testInfo.project.name === "desktop-chromium") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/decorated-v1-desktop.png" });
      await page.getByTestId("decorated-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/decorated-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/decorated-v1-mobile.png" });
    }
    expect(errors).toEqual([]);
  });

  test("regression built pages", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1626|Fancy/],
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
      ["/fancy-symbols", /1722|Symbols/],
      ["/zalgo-text-generator", /132/],
      ["/vaporwave-text-generator", /132/],
      ["/mirror-text-generator", /132/],
      ["/custom-style-builder", /Custom/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
