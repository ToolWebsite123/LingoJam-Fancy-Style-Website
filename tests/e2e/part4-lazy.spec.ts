import { expect, test } from "@playwright/test";

/** Part 4 item 23: first 40 styles, IO batches while scrolling, Load More fallback, full-set Copy All/search. */
test.describe("part4 lazy rendering", () => {
  test("fancy: 40 initial, scroll batches, search+Copy All use full set", async ({ page, context }) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/fancy-text-generator");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40);
    await expect(page.getByTestId("lazy-load-sentinel")).toHaveAttribute("data-total-count", "1626");
    // Copy All copies full filtered set, not just visible 40
    await page.getByTestId("copy-all-button").click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied.split("\n\n").length).toBe(1626);
    // Scroll sentinel into view -> IO batch
    await page.getByTestId("lazy-load-sentinel").scrollIntoViewIfNeeded();
    await expect.poll(async () => page.locator('[data-testid^="style-card-"]').count()).toBeGreaterThanOrEqual(80);
    // Search resets visible count and searches full set
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByTestId("style-search-input").fill("bold");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // reset from 80+, full-set matches >40
    await expect(page.getByTestId("lazy-load-sentinel")).not.toHaveAttribute("data-total-count", "1626");
    await page.getByTestId("style-search-input").fill("");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40);
    expect(errors).toEqual([]);
  });

  test("cursive curated: 40 initial of 128, Load More adds batch", async ({ page }) => {
    await page.goto("/cursive-font-generator");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40);
    await page.getByTestId("load-more-styles-button").evaluate((el) => (el as HTMLElement).click()); // IO moves button on scroll; DOM click = fallback path
    await expect.poll(async () => page.locator('[data-testid^="style-card-"]').count()).toBeGreaterThanOrEqual(80);
  });

  test("symbols: 40 initial, show more batches", async ({ page }) => {
    await page.goto("/fancy-symbols");
    await expect(page.getByTestId("symbol-tile")).toHaveCount(40);
    await page.getByTestId("symbols-show-more").evaluate((el) => (el as HTMLElement).click());
    await expect.poll(async () => page.getByTestId("symbol-tile").count()).toBeGreaterThanOrEqual(80);
  });
});
