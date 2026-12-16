import { expect, test } from "@playwright/test";

test.describe("Home hero structure", () => {
  test("search bar sits before CTAs and illustration; searching cursive opens the tool", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/");

    const search = page.getByTestId("hero-search-input");
    await expect(search).toBeVisible();

    const searchBox = await search.boundingBox();
    const ctaBox = await page.getByTestId("hero-fancy-text").boundingBox();
    const illustrationBox = await page
      .getByTestId("home-hero-illustration")
      .boundingBox();
    expect(searchBox && ctaBox && illustrationBox).toBeTruthy();
    // Search above the CTA buttons on every viewport.
    expect(searchBox!.y).toBeLessThan(ctaBox!.y);
    const viewport = page.viewportSize();
    if (viewport && viewport.width < 768) {
      // Mobile: illustration comes after the search bar (768+ is two-column).
      expect(illustrationBox!.y).toBeGreaterThan(searchBox!.y);
    }

    await search.fill("cursive");
    const result = page
      .getByTestId("hero-search-result")
      .filter({ hasText: "Cursive" })
      .first();
    await expect(result).toBeVisible();
    await result.click();
    await expect(page).toHaveURL(/\/cursive-font-generator/);
    expect(errors).toEqual([]);
  });

  test("style results link to the plain fancy page, no ?q= or #generator", async ({
    page,
  }) => {
    await page.goto("/");
    const search = page.getByTestId("hero-search-input");
    await search.fill("Bold Sans");
    const styleLink = page.getByRole("link", { name: /Bold Sans/ }).first();
    await expect(styleLink).toBeVisible();
    await expect(styleLink).toHaveAttribute("href", "/fancy-text-generator");
    await styleLink.click();
    await expect(page).toHaveURL(/\/fancy-text-generator$/);

    await page.goto("/");
    await page.getByTestId("header-search-button").click();
    await page.getByTestId("header-search-input").fill("Bold Sans");
    await page
      .getByTestId("header-search-modal")
      .getByRole("button", { name: /Bold Sans/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/fancy-text-generator$/);
  });
});
