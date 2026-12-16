import { expect, test } from "@playwright/test";

test.describe("Home cleanup (Max, 16 Dec 2026)", () => {
  test("no hero search bar, one hero CTA, thin trust line, header search still works", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    await page.goto("/");
    await expect(page.getByTestId("hero-search-input")).toHaveCount(0);
    await expect(page.getByTestId("hero-browse-tools")).toHaveCount(0);
    await expect(page.getByTestId("hero-explore-all-tools")).toHaveCount(0);
    await expect(page.getByTestId("hero-watch-demo")).toHaveCount(0);
    await expect(page.getByTestId("hero-fancy-text")).toBeVisible();
    await expect(page.getByTestId("hero-mini-generator")).toBeVisible();
    const trust = page.getByTestId("why-choose-section");
    await expect(trust).toContainText("Instant Results");
    await expect(trust).toContainText("100% Free Forever");
    await expect(trust.getByRole("link", { name: /Learn More/ })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /Why Choose/ })).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await page.getByTestId("header-search-button").click();
    await expect(page.getByTestId("header-search-input")).toBeVisible();
    await page.getByTestId("header-search-input").fill("cursive font");
    const toolResult = page.getByTestId("header-search-modal").getByRole("link", { name: /Cursive Font Generator/ }).first();
    await expect(toolResult).toBeVisible({ timeout: 10000 });
    await toolResult.click();
    await expect(page).toHaveURL(/\/cursive-font-generator/);
    expect(errors).toEqual([]);
  });
});
