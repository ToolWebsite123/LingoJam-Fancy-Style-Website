import { expect, test } from "@playwright/test";

/** Pig Latin sweep: encode/decode, dialects, modes, TTS, downloads, share, alphabet, practice, image, regression. */
test.describe("pig latin translator sweep", () => {
  test("page, converter, options, downloads, alphabet, practice, image", async ({ page, context }, testInfo) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/pig-latin-translator");
    await expect(page).toHaveTitle(/Pig Latin Translator/);
    await expect(page.getByTestId("hero-band")).toContainText("4 Dialects");
    await expect(page.getByTestId("converter-output"))
      .toHaveText("Ellohay orldway, ingstray eorythay! Appleway ICKQUAY ownbray oxfay");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    await expect(page.getByTestId("piglatin-breakdown")).toContainText("QUICK → ICKQUAY");

    // Dialects + hyphens + first-letter
    await page.getByTestId("piglatin-dialect").selectOption("yay");
    await expect(page.getByTestId("converter-output")).toContainText("Appleyay");
    await page.getByTestId("piglatin-dialect").selectOption("way");
    await page.getByTestId("piglatin-hyphens").check();
    await expect(page.getByTestId("converter-output")).toContainText("Ello-hay");
    await page.getByTestId("piglatin-hyphens").uncheck();
    await page.getByTestId("piglatin-mode").selectOption("first-letter");
    await expect(page.getByTestId("converter-output")).toContainText("tringsay");
    await page.getByTestId("piglatin-mode").selectOption("cluster");

    // Copy exact
    await page.getByTestId("converter-copy-button").click();
    expect(await page.evaluate(() => navigator.clipboard.readText()))
      .toBe("Ellohay orldway, ingstray eorythay! Appleway ICKQUAY ownbray oxfay");

    // TTS buttons present + rate control (speech may be silent in headless)
    await page.getByTestId("piglatin-rate").fill("1.2");
    await page.getByTestId("piglatin-listen-output").click();
    await page.getByTestId("piglatin-listen-input").click();

    // Downloads TXT/PNG + share link
    for (const [id, name] of [["piglatin-download-txt", "lingojam-pig-latin.txt"], ["piglatin-download-png", "lingojam-pig-latin.png"]] as const) {
      const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId(id).click()]);
      expect(dl.suggestedFilename()).toBe(name);
    }
    await page.getByTestId("piglatin-share").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("#text=");
    expect(page.url()).toContain("#text=");

    // Decode with ambiguity alternatives
    await page.getByTestId("converter-dir-decode").click();
    await page.getByTestId("converter-input").fill("Ellohay orldway, ingstray eorythay! Appleway ICKQUAY ownbray oxfay");
    await expect(page.getByTestId("converter-output"))
      .toHaveText("Hello world, string theory! Apple QUICK brown fox");
    await expect(page.getByTestId("piglatin-ambiguity")).toContainText("heoryt");
    await expect(page.getByTestId("piglatin-ambiguity")).toContainText("oxf");
    await page.getByTestId("converter-dir-encode").click();
    await page.getByTestId("piglatin-example-queen-square").click();
    await expect(page.getByTestId("converter-output")).toContainText("eenquay");
    await page.getByTestId("converter-input").fill("Hello world, string theory! Apple QUICK brown fox");

    // Alphabet 26 tiles, copy example
    await expect(page.locator('[data-testid^="piglatin-alpha-"]')).toHaveCount(26);
    await page.getByTestId("piglatin-alpha-Q").evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(300);
    await page.getByTestId("piglatin-alpha-Q").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("eenquay");

    // Practice: string -> ingstray
    await expect(page.getByTestId("piglatin-practice-word")).toHaveText("string");
    await page.getByTestId("piglatin-practice-answer").fill("ingstray");
    await page.getByTestId("piglatin-practice-check").click();
    await expect(page.getByTestId("piglatin-practice-result")).toContainText("Correct");
    await expect(page.getByTestId("piglatin-practice-score")).toContainText("1/1");
    await page.getByTestId("piglatin-practice-new").click();

    // Image tab 24 PNG+SVG
    await page.getByTestId("piglatin-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    const [dl] = await Promise.all([page.waitForEvent("download"), page.locator('[data-testid^="image-download-"]').first().click()]);
    expect(dl.suggestedFilename()).toMatch(/\.png$/);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("piglatin-tab-converter").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/piglatin-v1-desktop.png" });
      await page.getByTestId("piglatin-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/piglatin-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("piglatin-tab-converter").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/piglatin-v1-mobile.png" });
    }
    expect(errors).toEqual([]);
  });

  test("regression built pages", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1795|Fancy/], ["/cursive-font-generator", /128/],
      ["/instagram-fonts", /132/], ["/discord-fonts", /132/], ["/tiktok-fonts", /132/],
      ["/whatsapp-fonts", /132/], ["/facebook-fonts", /132/], ["/x-fonts", /132/],
      ["/free-fire-stylish-name", /132/], ["/pubg-stylish-name", /PUBG/],
      ["/roblox-username-generator", /132/], ["/gaming-name-generator", /132/],
      ["/clan-name-generator", /132/], ["/custom-style-builder", /Custom/],
      ["/morse-code-translator", /Morse/], ["/binary-text-converter", /Binary/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
