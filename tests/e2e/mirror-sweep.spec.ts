import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

/** Mirror sweep: 132 styles, decoder, modes, palindrome, virtual mirror, flip image, regression. */
test.describe("mirror & reverse text generator sweep", () => {
  test("page, styles, panel, alphabet, flip image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    const redirect = await page.goto("/text-reverser");
    expect(redirect?.status()).toBe(200);
    expect(page.url()).toContain("/mirror-text-generator");
    await expect(page).toHaveTitle(/132 Mirror/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);

    await expect(page.getByTestId("mirror-shared-input")).toHaveValue("Mirror Text 123");
    await expect(page.getByTestId("mirror-honest-note")).toContainText("🇵🇰");
    await expect(page.getByTestId("mirror-output")).toHaveText("ƐƧƖ ƚxɘT ɿoɿɿiM");
    await expect(page.getByTestId("mirror-decode-output")).toHaveText("Mirror Text 123");

    // Categories: Sentence 22, Decorated 22, Safe only 12, search
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-sentence").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(22);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-decorated").click();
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
    await page.getByTestId("style-search-input").fill("sentence order");
    await expect(page.getByTestId("style-card-backwards-sentence-order")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Card click copies exact mirror, selected preview syncs
    await page.getByTestId("style-card-mirror-text").click();
    const copiedCard = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedCard).toBe("ƐƧƖ ƚxɘT ɿoɿɿiM");
    await expect(page.getByTestId("mirror-selected-output")).toHaveText("ƐƧƖ ƚxɘT ɿoɿɿiM");

    // Decoder modes + use as input
    await page.getByTestId("mirror-decode-mode-reverse").click();
    await page.getByTestId("mirror-decode-input").fill("321 txeT rorriM");
    await expect(page.getByTestId("mirror-decode-output")).toHaveText("Mirror Text 123");
    await page.getByTestId("mirror-decode-use-mirror").click();
    await expect(page.getByTestId("mirror-decode-output")).toHaveText("Mirror Text 123");

    // Palindrome
    await expect(page.getByTestId("mirror-palindrome-result")).toContainText("Yes");
    await page.getByTestId("mirror-palindrome-input").fill("Hello World");
    await expect(page.getByTestId("mirror-palindrome-result")).toContainText("No");

    // Virtual mirror exact flip toggle
    const transform = await page.getByTestId("mirror-virtual-preview").evaluate((el) => getComputedStyle(el).transform);
    expect(transform).not.toBe("none");
    await page.getByTestId("mirror-virtual-toggle").click();
    const transformOff = await page.getByTestId("mirror-virtual-preview").evaluate((el) => getComputedStyle(el).transform);
    expect(transformOff).toBe("none");
    await page.getByTestId("mirror-virtual-toggle").click();

    // Reverse modes incl sentence-order (nobody else), grapheme-safe
    await expect(page.getByTestId("mirror-mode-sentence-order")).toContainText("Third sentence wins?");
    await expect(page.getByTestId("mirror-mode-line-order")).toContainText("Third sentence wins?");
    await page.getByTestId("mirror-modes-input").fill("👨‍👩‍👧 🇵🇰 👍🏽");
    const charMode = await page.getByTestId("mirror-mode-char").innerText();
    expect(charMode).toContain("🇵🇰");
    expect(charMode).not.toContain("🇰🇵");
    expect(charMode).toContain("👨‍👩‍👧");

    // Recipe + preset
    await page.locator('[data-testid^="mirror-recipe-story-flip"]:visible').click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(22);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-all").click();
    await page.locator('[data-testid^="mirror-preset-ambulance"]:visible').click();
    await expect(page.getByTestId("mirror-shared-input")).toHaveValue("AMBULANCE");
    await page.getByTestId("mirror-shared-input").fill("Mirror Text 123");

    // Alphabet tabs + codepoints + mirror digits honest
    await expect(page.getByTestId("mirror-alphabet")).toBeVisible();
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");
    await page.getByTestId("alphabet-tab-numbers").click();
    await expect(page.getByTestId("alphabet-number-mirror-3")).toBeVisible();
    await expect(page.getByTestId("mirror-alphabet")).toContainText("stay plain");

    // Image tab: 24 fonts, flip toggle on, PNG+SVG exact flip
    await page.getByTestId("mirror-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.getByTestId("image-flip-toggle")).toContainText("On");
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
    expect(svgText).toContain("scale(-1 1)");
    expect(svgText).toContain("@font-face");
    await page.getByTestId("image-flip-toggle").click();
    await expect(page.getByTestId("image-flip-toggle")).toContainText("Off");

    await page.getByTestId("mirror-tab-copy").click();
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-all").click();
    if (testInfo.project.name === "desktop-chromium") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/mirror-v1-desktop.png" });
      await page.getByTestId("mirror-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/mirror-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/mirror-v1-mobile.png" });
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
      ["/custom-style-builder", /Custom/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
