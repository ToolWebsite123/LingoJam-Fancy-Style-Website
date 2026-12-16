import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

/** Zalgo sweep: 132 styles, sliders/seed/share, unzalgo, GIF, alphabet, image, regression. */
test.describe("zalgo & glitch text generator sweep", () => {
  test("page, styles, builder, unzalgo, gif, alphabet, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/zalgo-text-generator");
    await expect(page).toHaveTitle(/132 Cursed Styles/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);

    await expect(page.getByTestId("zalgo-shared-input")).toHaveValue("Glitch Text 123");
    await expect(page.getByTestId("zalgo-honest-note")).toContainText("lightest 12");
    const customDefault = await page.getByTestId("zalgo-custom-output").innerText();
    expect(customDefault).toContain("G");
    expect(customDefault.length).toBeGreaterThan("Glitch Text 123".length);

    // Category Creeping 22, Safe/lightest 12, search
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-creeping").click();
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
    await page.getByTestId("style-search-input").fill("creeping chaos");
    await expect(page.getByTestId("style-card-zalgo-creep-chaos")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Card click copies, selected preview syncs
    await page.getByTestId("style-card-zalgo-light-pair").click();
    const copiedCard = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedCard.length).toBeGreaterThan(15);
    await expect(page.getByTestId("zalgo-selected-output")).toContainText("G");

    // Presets + sliders + seed determinism
    await page.locator('[data-testid^="zalgo-preset-chaos"]:visible').click();
    await expect(page.getByTestId("zalgo-above-value")).toHaveText("12");
    await expect(page.getByTestId("zalgo-active-preset")).toHaveText("chaos");
    const chaosOut = await page.getByTestId("zalgo-custom-output").innerText();
    await page.getByTestId("zalgo-seed-input").fill("void-7");
    const seeded1 = await page.getByTestId("zalgo-custom-output").innerText();
    expect(seeded1).not.toBe(chaosOut);
    await page.getByTestId("zalgo-seed-input").fill("void-8");
    const seeded2 = await page.getByTestId("zalgo-custom-output").innerText();
    expect(seeded2).not.toBe(seeded1);
    await page.getByTestId("zalgo-seed-input").fill("void-7");
    await expect
      .poll(() => page.getByTestId("zalgo-custom-output").innerText())
      .toBe(seeded1);
    // Slider to zero above changes counts; platform rows visible
    await page.getByTestId("zalgo-slider-above").fill("0");
    await expect(page.getByTestId("zalgo-above-value")).toHaveText("0");
    await expect(page.getByTestId("zalgo-platform-x")).toContainText("/ 280");
    await expect(page.getByTestId("zalgo-platform-discord")).toContainText("/ 2000");
    await page.locator('[data-testid^="zalgo-preset-normal"]:visible').click();

    // Share link restores seed + sliders after reload
    await page.getByTestId("zalgo-share-link").click();
    const shareUrl = await page.evaluate(() => navigator.clipboard.readText());
    expect(shareUrl).toContain("seed=void-7");
    await page.goto(shareUrl);
    await expect(page.getByTestId("zalgo-seed-input")).toHaveValue("void-7");
    await expect(page.getByTestId("zalgo-above-value")).toHaveText("3");

    // Unzalgo default cleans back, keep-accents café
    await expect(page.getByTestId("zalgo-unzalgo-output")).toContainText("Glitch Text 123");
    await page.getByTestId("zalgo-unzalgo-input").fill("cafe\u0301 void");
    await expect(page.getByTestId("zalgo-unzalgo-output")).toContainText("café void");
    await page.getByTestId("zalgo-unzalgo-use-custom").click();
    await expect(page.getByTestId("zalgo-unzalgo-output")).toContainText("Glitch Text 123");
    await expect(page.getByTestId("zalgo-unzalgo-removed")).toContainText("marks removed");

    // Animated GIF download is a real GIF89a; PNG + SVG too
    await expect(page.getByTestId("zalgo-gif-canvas")).toBeVisible();
    const [gifDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("zalgo-download-gif").click(),
    ]);
    expect(gifDownload.suggestedFilename()).toMatch(/\.gif$/);
    const gifPath = await gifDownload.path();
    const gifBytes = readFileSync(gifPath!);
    expect(gifBytes.subarray(0, 6).toString("ascii")).toBe("GIF89a");
    expect(gifBytes[gifBytes.length - 1]).toBe(0x3b);
    expect(gifBytes.length).toBeGreaterThan(10_000);
    const [pngDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("zalgo-download-png").click(),
    ]);
    expect(pngDownload.suggestedFilename()).toMatch(/\.png$/);
    const [svgDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("zalgo-download-svg").click(),
    ]);
    expect(svgDownload.suggestedFilename()).toMatch(/\.svg$/);

    // Alphabet tabs + codepoints
    await expect(page.getByTestId("zalgo-alphabet")).toBeVisible();
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");
    await page.getByTestId("alphabet-tab-numbers").click();
    await expect(page.getByTestId("alphabet-number-zalgo-2")).toBeVisible();
    await page.getByTestId("alphabet-tab-zalgo-heavy").click();
    await expect(page.getByTestId("alphabet-letter-zalgo-heavy-a")).toBeVisible();

    // Recipe + preset
    await page.locator('[data-testid^="zalgo-recipe-creeping-caption"]:visible').click();
    await expect(page.getByTestId("zalgo-shared-input")).toHaveValue("it is getting closer");
    await page.getByTestId("zalgo-shared-input").fill("Glitch Text 123");

    // Image tab 24 horror fonts, PNG+SVG download
    await page.getByTestId("zalgo-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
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

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("zalgo-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/zalgo-v1-desktop.png" });
      await page.getByTestId("zalgo-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/zalgo-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("zalgo-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/zalgo-v1-mobile.png" });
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
      ["/custom-style-builder", /Custom/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
    // Glitch slug redirects to zalgo
    await page.goto("/glitch-text-generator");
    await expect(page).toHaveURL(/\/zalgo-text-generator$/);
  });
});
