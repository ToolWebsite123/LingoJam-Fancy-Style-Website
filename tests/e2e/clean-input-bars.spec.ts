import { expect, test } from "@playwright/test";

/**
 * Max (18 Dec 2026): main text input / style search bars must be clean —
 * no icons or buttons inside the bar. Clear/Paste/Recent/More are arranged
 * in a utility row below the input; search clear sits below the search bar.
 */
test.describe("clean input and search bars", () => {
  test("bold page: no icons inside main input, utility row below works", async ({
    page,
  }) => {
    await page.goto("/bold-font-generator");
    const input = page.getByTestId("bold-shared-input");
    await expect(input).toBeVisible();
    await expect(input).toHaveValue("Make It Bold");

    // Nothing but the text field inside the bordered input container.
    const inside = await input.evaluate((el) => {
      const box = el.parentElement!;
      return {
        buttons: box.querySelectorAll("button").length,
        svgs: box.querySelectorAll("svg").length,
      };
    });
    expect(inside).toEqual({ buttons: 0, svgs: 0 });

    // Utility row below holds Clear/Paste/Recent/More + counter.
    const row = page.getByTestId("bold-input-utility-row");
    await expect(row).toBeVisible();
    await expect(row.getByTestId("bold-clear-input")).toBeVisible();
    await expect(row.getByTestId("bold-paste")).toBeVisible();
    await expect(row.getByTestId("bold-recent-menu")).toBeVisible();
    await expect(row.getByTestId("bold-more-menu")).toBeVisible();
    await expect(row).toContainText("12 / 1,000");

    // Recent + More menus still open from the utility row.
    await row.getByTestId("bold-recent-menu").click();
    await expect(page.getByTestId("recent-history-bar")).toBeVisible();
    await page.keyboard.press("Escape");
    await row.getByTestId("bold-more-menu").click();
    await expect(page.getByTestId("bold-random")).toBeVisible();
    await page.keyboard.press("Escape");

    // Clear works from below the bar.
    await row.getByTestId("bold-clear-input").click();
    await expect(input).toHaveValue("");
  });

  test("fancy page: clean main input and clean style search", async ({
    page,
  }) => {
    await page.goto("/fancy-text-generator");
    const input = page.getByTestId("generator-input");
    await expect(input).toBeVisible();
    const inside = await input.evaluate((el) => {
      const box = el.parentElement!;
      return {
        buttons: box.querySelectorAll("button").length,
        svgs: box.querySelectorAll("svg").length,
      };
    });
    expect(inside).toEqual({ buttons: 0, svgs: 0 });

    const row = page.getByTestId("input-utility-bar");
    await expect(row.getByTestId("clear-button")).toBeVisible();
    await expect(row.getByTestId("paste-button")).toBeVisible();
    await expect(row.getByTestId("recent-history-menu")).toBeVisible();
    await expect(row.getByTestId("input-more-menu")).toBeVisible();
    await expect(row.getByTestId("character-count")).toBeVisible();

    // Style search bar: no icon/button inside; clear appears below it.
    const search = page.getByTestId("style-search-input").first();
    await search.scrollIntoViewIfNeeded();
    await search.fill("gothic");
    const searchInside = await search.evaluate((el) => {
      const box = el.parentElement!;
      return {
        buttons: box.querySelectorAll("button").length,
        svgs: box.querySelectorAll("svg").length,
      };
    });
    expect(searchInside).toEqual({ buttons: 0, svgs: 0 });
    const clear = page.getByTestId("clear-style-search").first();
    await expect(clear).toBeVisible();
    const [searchBox, clearBox] = await Promise.all([
      search.boundingBox(),
      clear.boundingBox(),
    ]);
    expect(clearBox!.y).toBeGreaterThanOrEqual(
      searchBox!.y + searchBox!.height - 1,
    );
    await clear.click();
    await expect(search).toHaveValue("");
  });

  test("tools page: clean filter bar, clear below", async ({ page }) => {
    await page.goto("/tools");
    const filter = page.getByTestId("tools-filter-input");
    await filter.fill("twitter");
    const inside = await filter.evaluate((el) => {
      const box = el.parentElement!;
      return {
        buttons: box.querySelectorAll("button").length,
        svgs: box.querySelectorAll("svg").length,
      };
    });
    expect(inside).toEqual({ buttons: 0, svgs: 0 });
    await page.getByTestId("tools-filter-clear").click();
    await expect(filter).toHaveValue("");
  });

  test("no horizontal overflow on bold page", async ({ page }) => {
    await page.goto("/bold-font-generator");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
