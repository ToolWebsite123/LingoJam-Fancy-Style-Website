import { expect, test } from "@playwright/test";

test.describe("Bold Font Generator page content", () => {
  test("meta, single H1, no hero intro, sections, tables, images, FAQ schema, no alphabet, related order, tool copy, no overflow", async ({
    page,
    context,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/bold-font-generator");

    await expect(page).toHaveTitle(
      "Bold Font Generator: Bold Text & Bold Letters Copy and Paste",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Bold font generator for bold text, letters and numbers: pick a style and paste it into a bio, post or game name.",
    );

    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toContainText("Bold Font");

    // Old hero intro paragraph removed (content has its own intro)
    await expect(page.getByTestId("hero-band")).not.toContainText(
      "Make headlines, bios and key phrases stand out",
    );

    const content = page.getByTestId("bold-content");
    for (const heading of [
      "Bold Font Generator: Bold Text and Letters to Copy and Paste",
      "What is a bold font generator?",
      "How to use the bold font generator",
      "Bold text styles you can make",
      "Serif bold or sans bold?",
      "Bold alphabet, letters and numbers",
      "How to bold text in any app",
      "Why do asterisks show instead of bold?",
      "How to unbold text or remove bold",
      "Where bold text works",
      "Unicode bold vs bold on a website",
      "Common bold text problems",
      "Tips for using bold words well",
      "Frequently asked questions",
    ]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(5);

    // Internal links
    await expect(
      content.locator('a[href="/italic-font-generator"]').first(),
    ).toBeVisible();
    await expect(
      content.locator('a[href="/gothic-font-generator"]').first(),
    ).toBeVisible();
    await expect(
      content.locator('a[href="#bold-alphabet"]').first(),
    ).toBeVisible();

    // No alphabet tool section; Related Tools after content, before footer
    await expect(page.getByText("Copy whole alphabet")).toHaveCount(0);
    const order = await page.evaluate(() => {
      const contentEl = document.querySelector('[data-testid="bold-content"]');
      const related = document.querySelector(
        '[aria-labelledby="related-tools-heading"]',
      );
      const footer = document.querySelector("footer");
      if (!contentEl || !related || !footer) return "missing";
      const pos = (a: Element, b: Element) =>
        Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return pos(contentEl, related) && pos(related, footer)
        ? "ok"
        : "wrong-order";
    });
    expect(order).toBe("ok");

    // Images: lazy, alt, <=460px wide on the right (desktop), below (mobile)
    for (const testId of ["bold-image-sale", "bold-image-social"]) {
      const img = page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect(img).toHaveAttribute("loading", "lazy");
      await expect(img).toHaveAttribute("width", "1200");
      await expect(img).toHaveAttribute("height", "800");
      const alt = await img.getAttribute("alt");
      expect(alt && alt.length > 20).toBeTruthy();
      const src = await img.getAttribute("src");
      expect(decodeURIComponent(src ?? "")).toContain("/images/bold/bold-");
      const box = await img.boundingBox();
      const viewport = page.viewportSize();
      if (viewport && viewport.width >= 1024 && box) {
        expect(box.width).toBeLessThanOrEqual(461);
        expect(box.x).toBeGreaterThan(viewport.width / 2);
      }
      await expect
        .poll(() =>
          img.evaluate((el) => (el as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
    }

    // FAQ accordion (10) + schema
    const faqButton = content.getByRole("button", {
      name: /Is the bold font generator free\?/,
    });
    await faqButton.scrollIntoViewIfNeeded();
    await faqButton.click();
    await expect(content).toContainText(
      "All 132 styles and 24 image fonts are free",
    );
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const faqSchema = schemas.find((s) => s.includes('"FAQPage"'));
    expect(faqSchema).toBeTruthy();
    expect(faqSchema).toContain("Is bold text a real font?");
    expect(faqSchema).toContain("Is the bold font generator free?");
    expect((faqSchema?.match(/"@type":"Question"/g) ?? []).length).toBe(10);

    // Tool still works: type and copy a card
    await page.evaluate(() => window.scrollTo(0, 0));
    const input = page.getByTestId("bold-shared-input").first();
    await input.fill("Breaking News");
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
