import { expect, test } from "@playwright/test";

/** Binary sweep: encode/decode, UTF-8, validation, formats, separators, upload/download, breakdown, chart, image, regression. */
test.describe("binary text converter sweep", () => {
  test("page, converter, formats, chart, image", async ({ page, context }, testInfo) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/binary-text-converter");
    await expect(page).toHaveTitle(/Binary Text Converter/);
    await expect(page.getByTestId("hero-band")).toContainText("6 Formats");
    await expect(page.getByTestId("converter-output")).toContainText(
      "01001000 01100101 01101100 01101100 01101111 00100000 00110001 00110010 00110011",
    );
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // UTF-8 emoji + Urdu
    await page.getByTestId("converter-input").fill("😀سلام");
    await expect(page.getByTestId("converter-output")).toContainText("11110000 10011111 10011000 10000000");
    await expect(page.getByTestId("binary-stats")).toContainText("12 UTF-8 bytes");
    await page.getByTestId("converter-input").fill("Hello 123");

    // Formats + copy each + copy all
    await expect(page.getByTestId("binary-format-hex")).toContainText("48 65 6C");
    await expect(page.getByTestId("binary-format-base64")).toContainText("SGVsbG8gMTIz");
    await expect(page.getByTestId("binary-format-codepoints")).toContainText("U+0048");
    await page.getByTestId("binary-copy-format-hex").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("48 65 6C 6C 6F 20 31 32 33");
    await page.getByTestId("binary-copy-all").evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(300);
    await page.getByTestId("binary-copy-all").click();
    const all = await page.evaluate(() => navigator.clipboard.readText());
    expect(all).toContain("Binary (Base 2):");
    expect(all).toContain("Base64: SGVsbG8gMTIz");

    // Separators
    await page.getByTestId("binary-separator").selectOption("prefix0b");
    await expect(page.getByTestId("converter-output")).toContainText("0b01001000");
    await page.getByTestId("binary-separator").selectOption("none");
    await expect(page.getByTestId("converter-output")).toHaveText(
      "010010000110010101101100011011000110111100100000001100010011001000110011",
    );
    await page.getByTestId("binary-separator").selectOption("space");

    // Copy output exact
    await page.getByTestId("converter-copy-button").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("01001000 01100101");

    // Decode + validation with position
    await page.getByTestId("converter-dir-decode").click();
    await page.getByTestId("converter-input").fill("01001000 01101001");
    await expect(page.getByTestId("converter-output")).toHaveText("Hi");
    await page.getByTestId("converter-input").fill("01001000 0110100 2");
    await expect(page.getByTestId("binary-error")).toContainText("Group 2");
    await expect(page.getByTestId("binary-error")).toContainText("7 bits");
    await expect(page.getByTestId("converter-copy-button")).toBeDisabled();
    await page.getByTestId("converter-dir-encode").click();
    await page.getByTestId("converter-input").fill("Hello 123");

    // Upload .txt
    await page.getByTestId("binary-upload-input").setInputFiles({
      name: "hello.txt", mimeType: "text/plain", buffer: Buffer.from("Upload OK"),
    });
    await expect(page.getByTestId("converter-input")).toHaveValue("Upload OK");
    await expect(page.getByTestId("binary-file-name")).toContainText("hello.txt");
    await page.getByTestId("converter-input").fill("Hello 123");

    // Downloads TXT/BIN/PNG
    for (const [id, name] of [["binary-download-txt", "lingojam-binary.txt"], ["binary-download-bin", "lingojam-binary.bin"], ["binary-download-png", "lingojam-binary.png"]] as const) {
      const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId(id).click()]);
      expect(dl.suggestedFilename()).toBe(name);
    }

    // Breakdown + chart search/copy
    await expect(page.getByTestId("binary-breakdown")).toContainText("U+0048");
    await page.getByTestId("binary-chart-search").fill("65");
    await expect(page.getByTestId("binary-chart-65")).toBeVisible();
    await page.getByTestId("binary-chart-65").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("01000001");
    await page.getByTestId("binary-chart-search").fill("");

    // Image tab 24 PNG+SVG
    await page.getByTestId("binary-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await expect(page.locator('[data-testid^="image-svg-"]')).toHaveCount(24);
    const [dl] = await Promise.all([page.waitForEvent("download"), page.locator('[data-testid^="image-download-"]').first().click()]);
    expect(dl.suggestedFilename()).toMatch(/\.png$/);

    if (testInfo.project.name === "desktop-chromium") {
      await page.getByTestId("binary-tab-converter").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/binary-v1-desktop.png" });
      await page.getByTestId("binary-tab-image").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/binary-v1-image.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.getByTestId("binary-tab-converter").click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/binary-v1-mobile.png" });
    }
    expect(errors).toEqual([]);
  });

  test("regression built pages", async ({ page }) => {
    const pages: [string, RegExp][] = [
      ["/fancy-text-generator", /1795|Fancy/], ["/cursive-font-generator", /128/],
      ["/instagram-fonts", /144/], ["/discord-fonts", /144/], ["/tiktok-fonts", /144/],
      ["/whatsapp-fonts", /132/], ["/facebook-fonts", /132/], ["/x-fonts", /132/],
      ["/free-fire-stylish-name", /132/], ["/pubg-stylish-name", /PUBG/],
      ["/roblox-username-generator", /132/], ["/gaming-name-generator", /132/],
      ["/clan-name-generator", /132/], ["/custom-style-builder", /Custom/],
      ["/morse-code-translator", /Morse/], ["/pig-latin-translator", /Pig Latin/],
    ];
    for (const [url, pattern] of pages) {
      const res = await page.goto(url);
      expect(res?.status(), url).toBe(200);
      await expect(page.locator("body")).toContainText(pattern);
    }
  });
});
