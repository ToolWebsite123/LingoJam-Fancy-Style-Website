import { expect, test } from "@playwright/test";

/** Monospace sweep: 155 styles, no markup/table panel, copy, image tab. */
test.describe("monospace font generator sweep", () => {
  test("page, count, no markup panel, search + copy, image tab", async ({ page, context }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    const res = await page.goto("/monospace-font-generator");
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/155 Copy & Paste/);
    await expect(page.getByTestId("hero-band")).toContainText("155");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // first batch of 155

    // Markup Outputs & Table Aligner removed
    await expect(page.getByTestId("mono-markup-panel")).toHaveCount(0);
    await expect(page.getByText("Markup Outputs")).toHaveCount(0);
    await expect(page.getByText("Table Aligner")).toHaveCount(0);

    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);
    await expect(page.getByTestId("monospace-shared-input")).toHaveValue("dev.mode 2026");

    // New style searchable and copies exact output
    await page.getByTestId("style-search-input").fill("chevron prompt");
    await expect(page.getByTestId("style-card-monospace-chevron-prompt")).toBeVisible();
    await page.getByTestId("style-card-monospace-chevron-prompt").click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe("❯ 𝚍𝚎𝚟.𝚖𝚘𝚍𝚎 𝟸𝟶𝟸𝟼");
    await page.getByTestId("style-search-input").fill("env var");
    await expect(page.getByTestId("style-card-monospace-env-var")).toBeVisible();
    await page.getByTestId("style-search-input").fill("");

    // Image tab still ships 24 monospace fonts
    await page.getByTestId("monospace-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await page.getByTestId("monospace-tab-copy").click();

    await page.evaluate(() => window.scrollTo(0, 0));
    if (testInfo.project.name === "desktop-chromium") {
      await page.screenshot({ path: "test-results/monospace-desktop.png" });
    }
    if (testInfo.project.name === "mobile-chromium") {
      await page.screenshot({ path: "test-results/monospace-mobile.png" });
    }
    expect(errors).toEqual([]);
  });
});
