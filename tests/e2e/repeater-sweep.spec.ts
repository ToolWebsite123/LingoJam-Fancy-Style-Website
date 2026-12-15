import { expect, test } from "@playwright/test";

/** Text Repeater sweep: live repeat, separators, numbering+prefix/suffix, modes, fit, platforms, 10k/50k, downloads/share, image, regression. */
test.describe("text repeater sweep", () => {
  test("page, options, fit, platforms, large counts, downloads, image", async ({ page, context }, testInfo) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/text-repeater");
    await expect(page).toHaveTitle(/Text Repeater/);
    await expect(page.getByTestId("hero-band")).toContainText("50,000");
    await expect(page.getByTestId("converter-output")).toHaveText("Hello\nHello\nHello\nHello\nHello");
    await expect(page.getByTestId("repeater-stats")).toContainText("29 characters");
    await expect(page.getByTestId("repeater-stats")).toContainText("5 words");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // Separators incl custom with spaces kept
    await page.getByTestId("repeater-separator").selectOption("comma");
    await expect(page.getByTestId("converter-output")).toHaveText("Hello, Hello, Hello, Hello, Hello");
    await page.getByTestId("repeater-custom-separator").fill(" | ");
    await expect(page.getByTestId("converter-output")).toHaveText("Hello | Hello | Hello | Hello | Hello");
    await expect(page.getByTestId("repeater-stats")).toContainText("5 words");

    // Numbering + prefix/suffix combine with separator (live)
    await page.getByTestId("repeater-separator").selectOption("comma");
    await page.getByTestId("repeater-numbering").selectOption("dot");
    await page.getByTestId("repeater-prefix").fill("[");
    await page.getByTestId("repeater-suffix").fill("]");
    await page.getByTestId("repeater-count").fill("3");
    await expect(page.getByTestId("converter-output")).toHaveText("1. [Hello], 2. [Hello], 3. [Hello]");
    await page.getByTestId("converter-copy-button").click();
    expect(await page.evaluate(() => navigator.clipboard.readText()))
      .toBe("1. [Hello], 2. [Hello], 3. [Hello]");
    await page.getByTestId("repeater-numbering").selectOption("none");
    await page.getByTestId("repeater-prefix").fill("");
    await page.getByTestId("repeater-suffix").fill("");

    // Modes: each word / each character / each line
    await page.getByTestId("converter-input").fill("hi yo");
    await page.getByTestId("repeater-mode").selectOption("word");
    await page.getByTestId("repeater-separator").selectOption("space");
    await page.getByTestId("repeater-count").fill("2");
    await expect(page.getByTestId("converter-output")).toHaveText("hi hi yo yo");
    await page.getByTestId("converter-input").fill("ab");
    await page.getByTestId("repeater-mode").selectOption("char");
    await page.getByTestId("repeater-separator").selectOption("none");
    await page.getByTestId("repeater-count").fill("3");
    await expect(page.getByTestId("converter-output")).toHaveText("aaabbb");
    await page.getByTestId("converter-input").fill("Hello");
    await page.getByTestId("repeater-mode").selectOption("whole");
    await page.getByTestId("repeater-separator").selectOption("newline");
    await page.getByTestId("repeater-count").fill("5");

    // Preset emoji
    await page.getByTestId("repeater-preset-100").click();
    await expect(page.getByTestId("repeater-stats")).toContainText("100 items");
    await page.getByTestId("converter-input").fill("Hello");

    // Fit to limit: 280 chars, Hello+newline -> 46 repeats / 275 chars
    await page.getByTestId("repeater-fit-mode").check();
    await page.getByTestId("repeater-fit-limit").fill("280");
    await expect(page.getByTestId("repeater-fit-result")).toContainText("46");
    await expect(page.getByTestId("repeater-stats")).toContainText("275 characters");
    await expect(page.getByTestId("repeater-platform-x")).toContainText("✓ Fits");
    await page.getByTestId("repeater-fit-mode").uncheck();

    // Platform checker flips when too long
    await page.getByTestId("repeater-count").fill("100");
    await expect(page.getByTestId("repeater-platform-x")).toContainText("✗ Too long");
    await expect(page.getByTestId("repeater-platform-whatsapp")).toContainText("✓ Fits");
    await expect(page.getByTestId("repeater-whatsapp")).toBeEnabled();

    // 10,000 then 50,000 — no freeze, preview truncated, stats exact
    let start = Date.now();
    await page.getByTestId("repeater-count-10000").click();
    await expect(page.getByTestId("repeater-stats")).toContainText("59,999 characters");
    expect(Date.now() - start).toBeLessThan(10_000);
    await expect(page.getByTestId("converter-output")).toContainText("preview truncated");
    await expect(page.getByTestId("repeater-whatsapp")).toBeDisabled();
    await expect(page.getByTestId("repeater-whatsapp-note")).toBeVisible();

    start = Date.now();
    await page.getByTestId("repeater-count-50000").click();
    await expect(page.getByTestId("repeater-stats")).toContainText("299,999 characters");
    expect(Date.now() - start).toBeLessThan(10_000);

    // Download TXT contains full output
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId("repeater-download-txt").click()]);
    expect(dl.suggestedFilename()).toBe("lingojam-repeated-text.txt");
    const stream = await dl.createReadStream();
    let size = 0;
    for await (const chunk of stream) size += (chunk as Buffer).length;
    expect(size).toBe(299_999);

    // Over-limit clamp is explicit
    await page.getByTestId("repeater-count").fill("60000");
    await expect(page.getByTestId("repeater-clamp-note")).toContainText("60,000");
    await page.getByTestId("repeater-count").fill("5");

    // Share link
    await page.getByTestId("repeater-share").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("#text=Hello");
    expect(page.url()).toContain("#text=Hello");

    // Image tab 24 PNG+SVG
    await page.getByTestId("repeater-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    const [imgDl] = await Promise.all([page.waitForEvent("download"), page.locator('[data-testid^="image-download-"]').first().click()]);
    expect(imgDl.suggestedFilename()).toMatch(/\.png$/);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("repeater-tab-repeater").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/repeater-v1-desktop.png" });
      await page.getByTestId("repeater-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/repeater-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("repeater-tab-repeater").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/repeater-v1-mobile.png" });
    }
    expect(errors).toEqual([]);
  });

  test("regression built pages", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1626|Fancy/], ["/cursive-font-generator", /128/],
      ["/instagram-fonts", /132/], ["/discord-fonts", /132/], ["/tiktok-fonts", /132/],
      ["/whatsapp-fonts", /132/], ["/facebook-fonts", /132/], ["/x-fonts", /132/],
      ["/free-fire-stylish-name", /132/], ["/pubg-stylish-name", /PUBG/],
      ["/roblox-username-generator", /132/], ["/gaming-name-generator", /132/],
      ["/clan-name-generator", /132/], ["/custom-style-builder", /Custom/],
      ["/morse-code-translator", /Morse/], ["/pig-latin-translator", /Pig Latin/],
      ["/binary-text-converter", /Binary/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
