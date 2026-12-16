import { expect, test } from "@playwright/test";

test.describe("Fancy Text Generator page content", () => {
  test("meta, single H1, content sections, tables, images, FAQ schema, tool copy/search, no overflow", async ({
    page,
    context,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/fancy-text-generator");

    await expect(page).toHaveTitle(
      "Fancy Text Generator: Cool Fonts, Cute Fonts Copy and Paste",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Fancy text generator with cool fonts, cute fonts and fancy letters: pick a style, copy it and paste it anywhere.",
    );

    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toContainText("Fancy Text");

    const content = page.getByTestId("fancy-content");
    await expect(content).toContainText(
      "Fancy Text Generator: Cool Fonts and Cute Fonts to Copy and Paste",
    );
    await expect(content).toContainText("What is a fancy text generator?");
    await expect(content).toContainText("What is Unicode?");
    await expect(content).toContainText("How to use the fancy text generator");
    await expect(content).toContainText("Fancy text style categories");
    await expect(content).toContainText("Cool fonts, cute fonts and fancy letters");
    await expect(content).toContainText("The freaky font trend");
    await expect(content).toContainText("Copy and paste examples");
    await expect(content).toContainText("Fancy letters from A to Z");
    await expect(content).toContainText("platform compatibility at a glance");
    await expect(content).toContainText("Check this before you paste");
    await expect(content).toContainText("Frequently asked questions");
    await expect(content.locator("table")).toHaveCount(3);

    // Internal links
    await expect(
      content.locator('a[href="/cursive-font-generator"]').first(),
    ).toBeVisible();
    await expect(
      content.locator('a[href="/instagram-fonts"]').first(),
    ).toBeVisible();
    await expect(
      content.locator('a[href="/discord-fonts"]').first(),
    ).toBeVisible();
    await expect(
      content.locator('a[href="#style-categories"]').first(),
    ).toBeVisible();

    // Images: lazy, alt, <=480px wide on the right side, load for real
    for (const testId of ["fancy-image-copy-paste", "fancy-image-bio-gaming"]) {
      const img = page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect(img).toHaveAttribute("loading", "lazy");
      await expect(img).toHaveAttribute("width", "1200");
      await expect(img).toHaveAttribute("height", "800");
      const alt = await img.getAttribute("alt");
      expect(alt && alt.length > 20).toBeTruthy();
      const box = await img.boundingBox();
      expect(box && box.width <= 481).toBeTruthy();
      const viewport = page.viewportSize();
      if (viewport && viewport.width >= 1024 && box) {
        expect(box.x).toBeGreaterThan(viewport.width / 2);
      }
      await expect
        .poll(() =>
          img.evaluate((el) => (el as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
    }

    // FAQ accordion + schema
    const faqButton = content.getByRole("button", {
      name: /Is fancy text a font\?/,
    });
    await faqButton.scrollIntoViewIfNeeded();
    await expect(content).toContainText(
      "It is a set of Unicode characters that look like styled letters",
    );
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(schemas.some((s) => s.includes('"FAQPage"'))).toBeTruthy();
    expect(schemas.some((s) => s.includes("Is fancy text a font?"))).toBeTruthy();

    // Tool still works: type, search styles, copy a card
    await page.evaluate(() => window.scrollTo(0, 0));
    const input = page.getByTestId("generator-input").first();
    await input.fill("Hello");
    const search = page.getByPlaceholder(/Search styles/i).first();
    await search.fill("bold");
    await page.waitForTimeout(400);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const firstCard = page.locator('[data-testid^="style-card-"]').first();
    await firstCard.scrollIntoViewIfNeeded();
    await firstCard.click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .not.toBe("");

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(consoleErrors).toEqual([]);
  });
});
