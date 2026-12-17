import { expect, test } from "@playwright/test";

test.describe("Cursive Font Generator page content", () => {
  test("meta, single H1, no hero intro, content sections, tables, images, FAQ schema, alphabet, related order, tool copy, no overflow", async ({
    page,
    context,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/cursive-font-generator");

    await expect(page).toHaveTitle(
      "Cursive Font Generator: Cursive Letters & Text Copy and Paste",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Cursive font generator for cursive letters and names: pick a script, copy and paste it into a bio, post or chat.",
    );

    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toContainText("Cursive Font");

    // Old hero intro paragraph removed (content has its own intro)
    await expect(page.getByTestId("hero-band")).not.toContainText(
      "Turn ordinary letters into graceful script",
    );

    const content = page.getByTestId("cursive-content");
    for (const heading of [
      "Cursive Font Generator: Copy and Paste Cursive Text and Letters",
      "What is a cursive font generator?",
      "How to use the cursive font generator",
      "Cursive styles you can make",
      "Light script or bold script?",
      "Cursive for weddings, tattoos, signatures and logos",
      "Cursive alphabet: every letter from A to Z",
      "Learning to write letters in cursive by hand",
      "Where cursive text works",
      "Cursive text vs a real cursive font",
      "Common cursive problems and fixes",
      "Tips for using cursive text well",
      "Frequently asked questions",
    ]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(5);

    // Internal links
    await expect(
      content.locator('a[href="/fancy-text-generator"]').first(),
    ).toBeVisible();
    await expect(
      content.locator('a[href="/instagram-fonts"]').first(),
    ).toBeVisible();
    await expect(
      content.locator('a[href="/bold-font-generator"]').first(),
    ).toBeVisible();
    await expect(
      content.locator('a[href="#cursive-alphabet-heading"]').first(),
    ).toBeVisible();

    // Alphabet tool section kept; Related Tools after content
    await expect(page.getByTestId("cursive-alphabet")).toBeVisible();
    const order = await page.evaluate(() => {
      const alphabet = document.querySelector('[data-testid="cursive-alphabet"]');
      const contentEl = document.querySelector('[data-testid="cursive-content"]');
      const related = document.querySelector(
        '[aria-labelledby="related-tools-heading"]',
      );
      if (!alphabet || !contentEl || !related) return "missing";
      const pos = (a: Element, b: Element) =>
        Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return pos(alphabet, contentEl) && pos(contentEl, related)
        ? "ok"
        : "wrong-order";
    });
    expect(order).toBe("ok");

    // Images: lazy, alt, <=460px wide on the right (desktop), below text (mobile)
    for (const testId of ["cursive-image-bio", "cursive-image-wedding"]) {
      const img = page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect(img).toHaveAttribute("loading", "lazy");
      await expect(img).toHaveAttribute("width", "1200");
      await expect(img).toHaveAttribute("height", "800");
      const alt = await img.getAttribute("alt");
      expect(alt && alt.length > 20).toBeTruthy();
      const src = await img.getAttribute("src");
      expect(decodeURIComponent(src ?? "")).toContain(
        "/images/cursive/cursive-",
      );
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

    // FAQ accordion (11) + schema
    const faqButton = content.getByRole("button", {
      name: /Is the cursive font generator free\?/,
    });
    await faqButton.scrollIntoViewIfNeeded();
    await faqButton.click();
    await expect(content).toContainText(
      "All 128 copy-paste styles and the 24 image fonts are free to use",
    );
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const faqSchema = schemas.find((s) => s.includes('"FAQPage"'));
    expect(faqSchema).toBeTruthy();
    expect(faqSchema).toContain("Is this a real cursive font I can download?");
    expect(faqSchema).toContain("Is the cursive font generator free?");
    expect((faqSchema?.match(/"@type":"Question"/g) ?? []).length).toBe(11);

    // Tool still works: type and copy a card
    await page.evaluate(() => window.scrollTo(0, 0));
    const input = page.getByTestId("cursive-shared-input").first();
    await input.fill("Olivia");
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
