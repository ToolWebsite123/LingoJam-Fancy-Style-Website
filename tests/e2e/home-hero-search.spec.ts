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

test.describe("Home hero search row + illustration alignment", () => {
  test("mobile/tablet search is full-width alone in its row; desktop illustration raised", async ({
    page,
  }) => {
    // Mobile 390 + 360: search spans the container, CTAs stack below.
    for (const width of [390, 360]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");
      const searchWrap = page.locator(".hero-area-search");
      const box = await searchWrap.boundingBox();
      expect(box).toBeTruthy();
      expect(box!.x).toBeLessThanOrEqual(17);
      expect(box!.width).toBeGreaterThanOrEqual(width - 34);
      const cta = await page.getByTestId("hero-fancy-text").boundingBox();
      const browse = await page.getByTestId("hero-browse-tools").boundingBox();
      expect(cta!.y).toBeGreaterThan(box!.y + box!.height);
      // Buttons stacked cleanly below, not beside the search.
      expect(browse!.y).toBeGreaterThan(cta!.y);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    }

    // Tablet 768: illustration top-right, search full-width row below it.
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    const tabletSearch = await page.locator(".hero-area-search").boundingBox();
    const tabletIll = await page
      .getByTestId("home-hero-illustration")
      .boundingBox();
    const heading = await page.locator("#hero-heading").boundingBox();
    expect(tabletSearch!.width).toBeGreaterThanOrEqual(768 - 50);
    expect(tabletIll!.y).toBeLessThan(tabletSearch!.y);
    expect(tabletIll!.y).toBeLessThan(heading!.y + 40);

    // Desktop 1440: illustration raised to align with badge/title top.
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/");
    const badge = await page.getByTestId("hero-badge").boundingBox();
    const ill = await page.getByTestId("home-hero-illustration").boundingBox();
    expect(ill!.y).toBeLessThanOrEqual(badge!.y + 24);
    expect(ill!.x).toBeGreaterThan(700);
  });
});
