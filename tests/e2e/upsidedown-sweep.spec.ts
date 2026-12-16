import { expect, test } from "@playwright/test";

/** Upside Down sweep: 132 styles, safe/closest, decoder, alphabet, image rotate, regression. */
test.describe("upside down text generator sweep", () => {
  test("page, styles, decoder, alphabet, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/upside-down-text");
    await expect(page).toHaveTitle(/132 Flip/);
    await expect(page.getByTestId("hero-band")).toContainText("132");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4: first 40 of 132, IO batches
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);

    // Default input flips correctly, safe vs closest differ
    await expect(page.getByTestId("upsidedown-shared-input")).toHaveValue("Hello World 123");
    await expect(page.getByTestId("upside-safe-flip")).toContainText("ƐᄅƖ plɹoM ollǝH");
    await expect(page.getByTestId("upside-closest-flip")).toContainText("↋↊Ɩ pꞁɹoM oꞁꞁǝH");
    await expect(page.getByTestId("upside-honest-note")).toContainText("Safe vs Closest");

    // Category Mirror 22, Safe 12, search
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-mirror").click();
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
    await page.getByTestId("style-search-input").fill("mirror vowels");
    await expect(page.getByTestId("style-card-mirror-first-word")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Card click copies exact safe flip, preview syncs
    await page.getByTestId("style-card-flip-safe").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("ƐᄅƖ plɹoM ollǝH");
    await expect(page.getByTestId("upside-preview-plain")).toContainText("ƐᄅƖ plɹoM ollǝH");

    // Decoder: default flipped decodes, modes, use-my buttons, copy, use as input
    await expect(page.getByTestId("upside-decode-output")).toContainText("Hello World 123");
    await page.getByTestId("upside-decode-use-mirror").click();
    await expect(page.getByTestId("upside-decode-output")).toContainText("Hello World 123");
    await page.getByTestId("upside-decode-use-backwards").click();
    await expect(page.getByTestId("upside-decode-output")).toContainText("Hello World 123");
    await page.getByTestId("upside-decode-input").fill("¿¡ᴉH");
    await page.getByTestId("upside-decode-mode-flip").click();
    await expect(page.getByTestId("upside-decode-output")).toContainText("Hi!?");
    await page.getByTestId("upside-copy-decoded").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Hi!?");
    await page.getByTestId("upside-decode-use-flipped").click();
    await expect(page.getByTestId("upside-decode-output")).toContainText("Hello World 123");

    // Alphabet tabs + codepoints + copy whole alphabet correct order
    await expect(page.getByTestId("upsidedown-alphabet")).toBeVisible();
    await expect(page.locator('[data-testid^="alphabet-codepoint-"]').first()).toContainText("U+");
    await page.getByTestId("alphabet-copy-all-flip-safe").click();
    const alpha = await page.evaluate(() => navigator.clipboard.readText());
    expect(alpha.startsWith("∀ᙠƆᗡƎ")).toBe(true);
    await page.getByTestId("alphabet-tab-numbers").click();
    await expect(page.getByTestId("alphabet-number-flip-safe-2")).toBeVisible();
    await page.getByTestId("alphabet-tab-flip-closest").click();
    await expect(page.getByTestId("alphabet-letter-flip-closest-l")).toBeVisible();

    // Recipe + preset
    await page.locator('[data-testid^="upsidedown-recipe-secret-message"]:visible').click();
    await expect(page.getByTestId("upsidedown-shared-input")).toHaveValue("Meet me at 9");
    await page.getByTestId("upsidedown-shared-input").fill("Hello World 123");

    // Image tab 24, rotate toggle on, PNG+SVG download
    await page.getByTestId("upsidedown-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    await expect(page.getByTestId("image-rotate-toggle")).toContainText("Rotate 180° On");
    const transform = await page.locator('[data-testid="image-font-preview"]').first().evaluate(
      (el) => (el as HTMLElement).style.transform,
    );
    expect(transform).toContain("rotate(180deg)");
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
    await page.getByTestId("image-rotate-toggle").click();
    await expect(page.getByTestId("image-rotate-toggle")).toContainText("Rotate 180° Off");

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("upsidedown-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/upside-v1-desktop.png" });
      await page.getByTestId("upsidedown-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/upside-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("upsidedown-tab-copy").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/upside-v1-mobile.png" });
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
      ["/custom-style-builder", /Custom/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
