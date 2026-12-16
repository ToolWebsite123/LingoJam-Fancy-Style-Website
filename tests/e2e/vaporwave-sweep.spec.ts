import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

/** Vaporwave sweep: 132 styles, spacing/case/katakana/frames, fit verdicts, gradient image, regression. */
test.describe("vaporwave text generator sweep", () => {
  test("page, styles, panel, alphabet, gradient image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/vaporwave-text-generator");
    await expect(page).toHaveTitle(/132 Aesthetic Fullwidth Styles/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);

    await expect(page.getByTestId("vaporwave-shared-input")).toHaveValue("Aesthetic Dream 123");
    await expect(page.getByTestId("vapor-honest-note")).toContainText("reject");
    const customDefault = await page.getByTestId("vapor-custom-output").innerText();
    expect(customDefault).toContain("ネオン");
    expect(customDefault).toContain("░▒▓");

    // Category Japanese 22, Framed 22, Safe only 12, search
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-japanese").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(22);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-framed").click();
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
    await page.getByTestId("style-search-input").fill("japanese neon");
    await expect(page.getByTestId("style-card-vapor-jp-neon")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Card click copies, selected preview syncs, per-card count visible
    await page.getByTestId("style-card-vapor-spaced-1").click();
    const copiedCard = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedCard).toContain("Ａ");
    await expect(page.getByTestId("vapor-selected-output")).toContainText("Ａ");

    // Spacing slider changes custom output and counts; word gaps preserved
    const before = await page.getByTestId("vapor-custom-output").innerText();
    await page.getByTestId("vapor-spacing-slider").fill("4");
    await expect(page.getByTestId("vapor-spacing-value")).toHaveText("4");
    const wide = await page.getByTestId("vapor-custom-output").innerText();
    expect(wide).not.toBe(before);
    expect(wide.length).toBeGreaterThan(before.length);
    expect(wide).toContain("　");
    await page.getByTestId("vapor-spacing-slider").fill("0");
    await expect(page.getByTestId("vapor-spacing-value")).toHaveText("0");
    const compact = await page.getByTestId("vapor-custom-output").innerText();
    expect(compact.length).toBeLessThan(wide.length);
    await page.getByTestId("vapor-spacing-slider").fill("1");

    // Case control
    await page.getByTestId("vapor-case-upper").click();
    await expect(page.getByTestId("vapor-custom-output")).toContainText("Ａ");
    const upperOut = await page.getByTestId("vapor-custom-output").innerText();
    expect(upperOut).not.toContain("ａ");
    await page.getByTestId("vapor-case-original").click();

    // Katakana picker with meaning, frame picker
    await page.getByTestId("vapor-katakana-dream").click();
    await expect(page.getByTestId("vapor-katakana-meaning")).toContainText("ドリーム");
    await expect(page.getByTestId("vapor-katakana-meaning")).toContainText("dream");
    await expect(page.getByTestId("vapor-custom-output")).toContainText("ドリーム");
    await page.getByTestId("vapor-frame-jp-brackets").click();
    await expect(page.getByTestId("vapor-custom-output")).toContainText("【");
    await page.getByTestId("vapor-copy-custom").click();
    const copiedCustom = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedCustom).toContain("ドリーム");

    // Platform fit verdicts
    await expect(page.getByTestId("vapor-counts")).toContainText("X-weighted");
    await expect(page.getByTestId("vapor-platform-x-name")).toContainText("/ 50");
    await expect(page.getByTestId("vapor-platform-ig-bio")).toContainText("/ 150");
    await expect(page.getByTestId("vapor-platform-tiktok-name")).toContainText(/Fits|Too long/);

    // Recipe + preset
    await page.locator('[data-testid^="vaporwave-recipe-japanese-name"]:visible').click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(22);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-all").click();
    await page.locator('[data-testid^="vaporwave-preset-midnight-drive"]:visible').click();
    await expect(page.getByTestId("vaporwave-shared-input")).toHaveValue("Midnight Drive");
    await page.getByTestId("vaporwave-shared-input").fill("Aesthetic Dream 123");

    // Alphabet tabs + codepoints + numbers
    await expect(page.getByTestId("vaporwave-alphabet")).toBeVisible();
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");
    await page.getByTestId("alphabet-tab-numbers").click();
    await expect(page.getByTestId("alphabet-number-fullwidth-2")).toBeVisible();
    await expect(page.getByTestId("alphabet-number-vapor-spaced-2")).toBeVisible();
    await page.getByTestId("alphabet-tab-vapor-spaced").click();
    await expect(page.getByTestId("alphabet-letter-vapor-spaced-a")).toBeVisible();

    // Image tab: 24 retro fonts, gradient bg default, gradient text toggle, PNG+SVG
    await page.getByTestId("vaporwave-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.getByTestId("image-bg-sunset-gradient")).toBeVisible();
    await expect(page.getByTestId("image-bg-neon-gradient")).toBeVisible();
    await expect(page.getByTestId("image-gradient-toggle")).toBeVisible();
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
    const svgPath = await svg.path();
    const svgText = readFileSync(svgPath!, "utf8");
    expect(svgText).toContain("linearGradient");
    expect(svgText).toContain("@font-face");
    // Gradient text off still downloads
    await page.getByTestId("image-gradient-toggle").click();
    const [svg2] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('[data-testid^="image-svg-"]').first().click(),
    ]);
    expect(svg2.suggestedFilename()).toMatch(/\.svg$/);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("vaporwave-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/vapor-v1-desktop.png" });
      await page.getByTestId("vaporwave-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/vapor-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("vaporwave-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/vapor-v1-mobile.png" });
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
      ["/custom-style-builder", /Custom/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
