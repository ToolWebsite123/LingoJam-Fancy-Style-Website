import { expect, test } from "@playwright/test";

/** Morse sweep: encode/decode, separators, audio controls, downloads, styles, chart, practice, image, regression. */
test.describe("morse code translator sweep", () => {
  test("page, converter, player, styles, chart, practice, image", async ({ page, context }, testInfo) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/morse-code-translator");
    await expect(page).toHaveTitle(/Morse Code Translator/);
    await expect(page.getByTestId("hero-band")).toContainText("22 Morse Styles");
    await expect(page.getByTestId("converter-output")).toContainText("... --- ... / .... . .-.. .-.. --- / .---- ..--- ...--");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // Unsupported warning + punctuation roundtrip
    await page.getByTestId("converter-input").fill("Hi, world! How? 3.14 @ #");
    await expect(page.getByTestId("morse-unsupported")).toContainText("#");
    await expect(page.getByTestId("converter-output")).toContainText("--..--");
    await page.getByTestId("converter-input").fill("SOS Hello 123");

    // Separator options
    await page.getByTestId("morse-separator").selectOption("pipe");
    await expect(page.getByTestId("converter-output")).toContainText(" | ");
    await page.getByTestId("morse-separator").selectOption("slash");

    // Copy exact
    await page.getByTestId("converter-copy-button").click();
    expect(await page.evaluate(() => navigator.clipboard.readText()))
      .toBe("... --- ... / .... . .-.. .-.. --- / .---- ..--- ...--");

    // Decode pasted morse (plays too)
    await page.getByTestId("converter-dir-decode").click();
    await page.getByTestId("converter-input").fill("... --- ... / .... ..");
    await expect(page.getByTestId("converter-output")).toHaveText("SOS HI");
    await page.getByTestId("converter-dir-encode").click();
    await page.getByTestId("converter-input").fill("SOS Hello 123");

    // Prosign insert
    await page.getByTestId("morse-prosign-AR").click();
    await expect(page.getByTestId("converter-input")).toHaveValue(/AR$/);
    await page.getByTestId("converter-input").fill("SOS Hello 123");

    // Audio controls exist + play/pause/stop state
    await page.getByTestId("morse-wpm").fill("30");
    await page.getByTestId("morse-pitch").fill("750");
    await page.getByTestId("morse-waveform").selectOption("triangle");
    await page.getByTestId("morse-farnsworth").check();
    await page.getByTestId("morse-play").click();
    await expect(page.getByTestId("morse-playing-state")).toContainText("Playing");
    await page.getByTestId("morse-pause").click();
    await expect(page.getByTestId("morse-playing-state")).toContainText("Paused");
    await page.getByTestId("morse-pause").click();
    await page.getByTestId("morse-stop").click();
    await expect(page.getByTestId("morse-playing-state")).toContainText("Ready");
    await expect(page.getByTestId("morse-duration")).toContainText("30 WPM");

    // Downloads WAV/TXT/PNG
    for (const [id, name] of [["morse-download-wav", "lingojam-morse.wav"], ["morse-download-txt", "lingojam-morse.txt"], ["morse-download-png", "lingojam-morse.png"]] as const) {
      const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId(id).click()]);
      expect(dl.suggestedFilename()).toBe(name);
    }

    // Styles tab 22, search, copy-all
    await page.getByTestId("morse-tab-styles").click();
    await expect(page.locator('[data-testid^="morse-stylecard-"]')).toHaveCount(22);
    await page.getByTestId("morse-style-search").fill("emoji");
    await expect(page.locator('[data-testid^="morse-stylecard-"]')).toHaveCount(1);
    await page.getByTestId("morse-style-search").fill("");
    await page.getByTestId("morse-copy-all-styles").evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(300);
    await page.getByTestId("morse-copy-all-styles").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Classic Dot Dash");
    await page.getByTestId("morse-tab-converter").click();

    // Chart search + hear + copy
    await page.getByTestId("morse-chart-search").fill(".-");
    await expect(page.getByTestId("morse-chart-A")).toBeVisible();
    await page.getByTestId("morse-chart-search").fill("");
    await page.getByTestId("morse-copy-chart-S").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("...");
    await page.getByTestId("morse-hear-S").click();
    await expect(page.getByTestId("morse-playing-state")).toContainText("Playing");
    await page.getByTestId("morse-stop").click();

    // Practice: code shown, wrong then reveal in result, score updates
    await expect(page.getByTestId("morse-practice-code")).not.toBeEmpty();
    await page.getByTestId("morse-practice-answer").fill("HELLO");
    await page.getByTestId("morse-practice-check").click();
    await expect(page.getByTestId("morse-practice-result")).toContainText("HELLO");
    await expect(page.getByTestId("morse-practice-score")).toContainText("/1");
    await page.getByTestId("morse-practice-new").click();

    // Image tab 24 PNG+SVG
    await page.getByTestId("morse-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    const [dl] = await Promise.all([page.waitForEvent("download"), page.locator('[data-testid^="image-download-"]').first().click()]);
    expect(dl.suggestedFilename()).toMatch(/\.png$/);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("morse-tab-converter").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/morse-v1-desktop.png" });
      await page.getByTestId("morse-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/morse-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("morse-tab-converter").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/morse-v1-mobile.png" });
    }
    expect(errors).toEqual([]);
  });

  test("regression built pages", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1651|Fancy/], ["/cursive-font-generator", /128/],
      ["/instagram-fonts", /132/], ["/discord-fonts", /132/], ["/tiktok-fonts", /132/],
      ["/whatsapp-fonts", /132/], ["/facebook-fonts", /132/], ["/x-fonts", /132/],
      ["/free-fire-stylish-name", /132/], ["/pubg-stylish-name", /PUBG/],
      ["/roblox-username-generator", /132/], ["/gaming-name-generator", /132/],
      ["/clan-name-generator", /132/], ["/custom-style-builder", /Custom/],
      ["/binary-text-converter", /Binary/], ["/pig-latin-translator", /Pig Latin/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
