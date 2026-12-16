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

/** Part A item 11: mobile ~64px one-row cards + sticky filter chip bar. */
test.describe("part A 11 mobile cards + sticky chip bar", () => {
  test("mobile: 64px compact cards, copy right, sticky bar usable while scrolling", async ({
    page,
  }) => {
    test.skip(
      (page.viewportSize()?.width ?? 0) >= 640,
      "mobile-only behavior",
    );
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto("/fancy-text-generator");
    const firstCard = page.locator('[data-testid^="style-card-"]').first();
    await expect(firstCard).toBeVisible();
    const cardBox = await firstCard.boundingBox();
    expect(cardBox).not.toBeNull();
    expect(Math.round(cardBox!.height)).toBeGreaterThanOrEqual(62);
    expect(Math.round(cardBox!.height)).toBeLessThanOrEqual(68);
    // Copy button on the right of the same row
    const copyBox = await page
      .locator('[data-testid^="copy-style-"]')
      .first()
      .boundingBox();
    expect(copyBox!.x).toBeGreaterThan(cardBox!.x + cardBox!.width / 2);
    expect(Math.abs(copyBox!.y - cardBox!.y)).toBeLessThan(cardBox!.height);

    // Scroll deep into results: filter bar sticks under the 64px navbar
    await page.evaluate(() => window.scrollTo(0, 1600));
    const bar = page.locator('[data-sticky-filter-bar="true"]');
    await expect
      .poll(async () => Math.round((await bar.boundingBox())?.y ?? -1))
      .toBe(64);
    // Category (incl. Popular) usable while stuck
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-popular").click();
    await expect(page.locator('[data-testid^="style-card-"]').first()).toBeVisible();
    // Decorate usable while stuck (scroll bar horizontally if needed)
    await page.evaluate(() => window.scrollTo(0, 1600));
    await page.getByTestId("decorate-menu").click();
    await expect(page.getByTestId("decorate-pill-none")).toBeVisible();
    await page.keyboard.press("Escape");
    // No horizontal page scroll
    const hScroll = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(hScroll).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test("mobile curated: sticky bar sticks, list cards ~64px copy right", async ({
    page,
  }) => {
    test.skip(
      (page.viewportSize()?.width ?? 0) >= 640,
      "mobile-only behavior",
    );
    await page.goto("/instagram-fonts");
    await expect(page.locator('[data-testid^="style-card-"]').first()).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 1400));
    const bar = page.locator('[data-sticky-filter-bar="true"]');
    await expect
      .poll(async () => Math.round((await bar.boundingBox())?.y ?? -1))
      .toBe(64);
    // List view compact cards stay one-row ~64px
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByTestId("customize-menu").click();
    await page.getByTestId("view-toggle-list").click();
    await page.keyboard.press("Escape");
    const row = page.locator('[data-testid^="style-card-"]').first();
    await expect(row).toBeVisible();
    const rowBox = await row.boundingBox();
    expect(Math.round(rowBox!.height)).toBeGreaterThanOrEqual(62);
    expect(Math.round(rowBox!.height)).toBeLessThanOrEqual(72);
  });

  test("desktop: cards and toolbar unchanged (76px, not sticky)", async ({
    page,
  }) => {
    test.skip(
      (page.viewportSize()?.width ?? 0) < 640,
      "desktop-only check",
    );
    await page.goto("/fancy-text-generator");
    const firstCard = page.locator('[data-testid^="style-card-"]').first();
    await expect(firstCard).toBeVisible();
    const cardBox = await firstCard.boundingBox();
    expect(Math.round(cardBox!.height)).toBeGreaterThanOrEqual(74);
    expect(Math.round(cardBox!.height)).toBeLessThanOrEqual(80);
    const position = await page
      .locator('[data-sticky-filter-bar="true"]')
      .evaluate((el) => getComputedStyle(el).position);
    expect(position).not.toBe("sticky");
  });
});
