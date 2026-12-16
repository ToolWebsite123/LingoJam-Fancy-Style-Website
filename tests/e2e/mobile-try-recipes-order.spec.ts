import { expect, test } from "@playwright/test";

/**
 * Mobile order (Max, 16 Dec 2026): TRY presets + RECIPES chips come
 * AFTER the style-search toolbar on tool pages, not right after the
 * hero. Desktop/tablet keep the original order (chips above mode tabs).
 */
const PAGES = [
  { path: "/clan-name-generator", mobileBox: "clan-try-recipes-mobile" },
  { path: "/whatsapp-fonts", mobileBox: "whatsapp-try-recipes-mobile" },
  { path: "/cursive-font-generator", mobileBox: "cursive-try-recipes-mobile" },
  { path: "/fancy-text-generator", mobileBox: "fancy-try-mobile" },
] as const;

for (const { path, mobileBox } of PAGES) {
  test(`TRY/RECIPES order on ${path}`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(String(e)));

    await page.goto(path);
    const width = page.viewportSize()?.width ?? 0;
    const search = page.getByPlaceholder(/Search styles/).first();
    await expect(search).toBeVisible();
    const searchBox = await search.boundingBox();
    expect(searchBox).not.toBeNull();

    if (width < 640) {
      // Mobile: chips box below search toolbar, above first style card.
      const chips = page.getByTestId(mobileBox);
      await expect(chips).toBeVisible();
      await expect(chips).toContainText("Try:");
      const chipsBox = await chips.boundingBox();
      const cardBox = await page
        .locator('[data-testid^="style-card-"]')
        .first()
        .boundingBox();
      expect(chipsBox).not.toBeNull();
      expect(cardBox).not.toBeNull();
      expect(chipsBox!.y).toBeGreaterThan(searchBox!.y);
      expect(cardBox!.y).toBeGreaterThan(chipsBox!.y);

      // Chips still work: tapping a TRY preset fills the shared input.
      const preset = chips.locator('[data-testid$="-mobile"]').first();
      const label = (await preset.textContent())?.trim() ?? "";
      await preset.click();
      const input = page
        .locator('[data-testid$="-shared-input"], input[placeholder*="Type"]')
        .first();
      await expect(input).toHaveValue(label);
    } else {
      // Desktop/tablet: original order, mobile copy hidden.
      await expect(page.getByTestId(mobileBox)).toBeHidden();
      const tryChip = page.locator('[aria-label="Example phrases"]').first();
      await expect(tryChip).toBeVisible();
      const tryBox = await tryChip.boundingBox();
      expect(tryBox).not.toBeNull();
      expect(tryBox!.y).toBeLessThan(searchBox!.y);
    }

    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        ),
      )
      .toBeLessThanOrEqual(1);
    expect(errors, testInfo.project.name).toEqual([]);
  });
}
