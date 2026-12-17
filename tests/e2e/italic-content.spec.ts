import { expect, test } from "@playwright/test";

test.describe("Italic Font Generator page content", () => {
  test("meta, single H1, no hero intro, sections, tables stacked mobile, images, FAQ schema, no alphabet, related order, tool copy, no overflow", async ({
    page,
    context,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/italic-font-generator");

    await expect(page).toHaveTitle(
      "Italic Font Generator: Italic Text & Italic Letters Copy and Paste",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Italic font generator for italic text, quotes and titles: copy a slanted style and paste it into a bio or chat.",
    );

    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toContainText("Italic Font");

    await expect(page.getByTestId("hero-band")).not.toContainText(
      "Add emphasis, editorial quotes",
    );

    const content = page.getByTestId("italic-content");
    for (const heading of [
      "Italic Font Generator: Slanted Text for Quotes, Titles and Bios",
      "What is an italic font generator?",
      "How to use the italic font generator",
      "Italic text styles you can make",
      "Serif italic or sans italic?",
      "Italic alphabet, letters and numbers",
      "When to use italics",
      "Italicize the title in a social post",
      "How to italicize text in any app",
      "Why do my underscores show instead of italics?",
      "How to remove italics",
      "Italic writing by hand",
      "Where italic text works",
      "A short history of italic type",
      "Common italic text problems",
      "Tips for italic words that read well",
      "Frequently asked questions",
    ]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(6);

    await expect(
      content.locator('a[href="/bold-font-generator"]').first(),
    ).toBeVisible();
    await expect(
      content.locator('a[href="/cursive-font-generator"]').first(),
    ).toBeVisible();
    await expect(
      content.locator('a[href="#italic-alphabet"]').first(),
    ).toBeVisible();

    await expect(page.getByText("Copy whole alphabet")).toHaveCount(0);
    const order = await page.evaluate(() => {
      const contentEl = document.querySelector('[data-testid="italic-content"]');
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

    // Mobile: tables stacked, no horizontal inner scroll
    const viewport = page.viewportSize();
    if (viewport && viewport.width < 640) {
      const tableScroll = await content.locator("table").evaluateAll((tables) =>
        tables.map((t) => {
          const wrap = t.parentElement;
          return wrap ? wrap.scrollWidth - wrap.clientWidth : 0;
        }),
      );
      for (const diff of tableScroll) expect(diff).toBeLessThanOrEqual(0);
    }

    for (const testId of ["italic-image-book", "italic-image-phone"]) {
      const img = page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect(img).toHaveAttribute("loading", "lazy");
      await expect(img).toHaveAttribute("width", "1200");
      await expect(img).toHaveAttribute("height", "800");
      const alt = await img.getAttribute("alt");
      expect(alt && alt.length > 20).toBeTruthy();
      const src = await img.getAttribute("src");
      expect(decodeURIComponent(src ?? "")).toContain("/images/italic/italic-");
      const box = await img.boundingBox();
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

    const faqButton = content.getByRole("button", {
      name: /Is the italic font generator free\?/,
    });
    await faqButton.scrollIntoViewIfNeeded();
    await faqButton.click();
    await expect(content).toContainText(
      "126 slanted styles or the 24 italic image fonts",
    );
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const faqSchema = schemas.find((s) => s.includes('"FAQPage"'));
    expect(faqSchema).toBeTruthy();
    expect(faqSchema).toContain("Is italic the same as cursive?");
    expect(faqSchema).toContain("Is the italic font generator free?");
    expect((faqSchema?.match(/"@type":"Question"/g) ?? []).length).toBe(9);

    await page.evaluate(() => window.scrollTo(0, 0));
    const input = page.getByTestId("italic-shared-input").first();
    await input.fill("Quote of the day");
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
