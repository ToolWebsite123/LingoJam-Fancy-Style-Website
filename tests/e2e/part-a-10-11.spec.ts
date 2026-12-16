import { expect, test } from "@playwright/test";

/**
 * Part A item 10: Show-all on the 1,626 catalog is windowed (bounded DOM,
 * full scroll height, deep scroll renders late styles, copy still works).
 * Item 11 tests are added below in the same file.
 */
test.describe("part A 10 windowed show-all", () => {
  test("fancy: show all windows DOM, deep scroll + copy work", async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/fancy-text-generator");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40);

    await page
      .getByTestId("show-all-styles-button")
      .evaluate((el) => (el as HTMLElement).click());
    const grid = page.getByTestId("style-grid");
    await expect(grid).toHaveAttribute("data-windowed", "true");
    await expect(grid).toHaveAttribute("data-total-count", "1626");
    const domCount = await page.locator('[data-testid^="style-card-"]').count();
    expect(domCount).toBeGreaterThan(10);
    expect(domCount).toBeLessThan(200); // windowed, not 1626

    // Full scroll height preserved by spacers
    const gridHeight = await grid.evaluate((el) => el.scrollHeight);
    expect(gridHeight).toBeGreaterThan(20_000);

    // Deep scroll renders late-window styles; copy from a late card works
    await page.evaluate(() => {
      const grid = document.querySelector('[data-testid="style-grid"]');
      if (!grid) return;
      const top = grid.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + grid.scrollHeight - window.innerHeight);
    });
    await expect
      .poll(async () =>
        Number(await grid.getAttribute("data-window-end")),
      )
      .toBeGreaterThan(1200);
    const lateCount = await page.locator('[data-testid^="style-card-"]').count();
    expect(lateCount).toBeLessThan(200);
    // Click a card currently in the viewport (windowed nodes remount on
    // scroll, so scrollIntoViewIfNeeded would chase a moving target)
    await page.evaluate(() => {
      const cards = Array.from(
        document.querySelectorAll('[data-testid^="style-card-"]'),
      );
      const visible = cards.find((el) => {
        const r = el.getBoundingClientRect();
        return r.top > 80 && r.bottom < window.innerHeight;
      });
      (visible as HTMLElement | undefined)?.click();
    });
    await expect
      .poll(async () => page.evaluate(() => navigator.clipboard.readText()))
      .not.toBe("");

    // Scroll back to top: first styles render again
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect
      .poll(async () =>
        Number(await grid.getAttribute("data-window-start")),
      )
      .toBe(0);
    await expect(page.getByTestId("style-card-bold")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("curated page show-all still renders fully (<=240, no windowing)", async ({
    page,
  }) => {
    await page.goto("/cursive-font-generator");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40);
    await page
      .getByTestId("show-all-styles-button")
      .evaluate((el) => (el as HTMLElement).click());
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(128);
    await expect(page.getByTestId("style-grid")).not.toHaveAttribute(
      "data-windowed",
      "true",
    );
  });
});
