import { expect, test } from "@playwright/test";

test.describe("Small Text Generator page content", () => {
  test("meta, single H1, no hero intro, sections, 6 tables, links, images, FAQ10 schema, related order, tool copy, no overflow", async ({
    page,
    context,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    await page.goto("/small-text-generator");
    await expect(page).toHaveTitle(
      "Small Text Generator: Tiny Text Generator, Tiny Font, Small Font",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Small text generator for tiny text, tiny font, superscript, subscript, small font and mini text maker styles.",
    );
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByTestId("hero-band")).not.toContainText(
      "Shrink text into 126 tiny",
    );
    const content = page.getByTestId("small-text-content");
    for (const heading of [
      "Small Text Generator",
      "Small Text Generator: Tiny Text Generator and Small Font",
      "What is small text?",
      "How to use the small text generator",
      "Small text styles you can make",
      "Superscript and subscript: what each one is for",
      "Small alphabet, letters and numbers",
      "Which letters are missing, and why?",
      "Where small text works",
      "Character limits and how small letters count",
      "How to superscript and subscript in Word and Google Docs",
      "Small text vs a real font",
      "Common small text problems",
      "Tips for using small text well: glossary and troubleshooting common issues",
      "Frequently asked questions",
    ]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(6);
    for (const href of [
      "/small-caps-generator",
      "/discord-fonts",
      "/fancy-text-generator",
      "#tool",
    ]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    await expect(page.getByText("Copy whole alphabet")).toHaveCount(0);
    await expect(content).not.toContainText("Related tools");
    const order = await page.evaluate(() => {
      const c = document.querySelector('[data-testid="small-text-content"]');
      const r = document.querySelector(
        '[aria-labelledby="related-tools-heading"]',
      );
      const f = document.querySelector("footer");
      if (!c || !r || !f) return "missing";
      const pos = (a: Element, b: Element) =>
        Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return pos(c, r) && pos(r, f) ? "ok" : "wrong-order";
    });
    expect(order).toBe("ok");
    const viewport = page.viewportSize();
    if (viewport && viewport.width < 640) {
      const diffs = await content.locator("table").evaluateAll((tables) =>
        tables.map((t) =>
          t.parentElement
            ? t.parentElement.scrollWidth - t.parentElement.clientWidth
            : 0,
        ),
      );
      for (const d of diffs) expect(d).toBeLessThanOrEqual(0);
    }
    for (const testId of [
      "small-text-image-intro",
      "small-text-image-where",
    ]) {
      const img = page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect(img).toHaveAttribute("loading", "lazy");
      await expect(img).toHaveAttribute("width", "1200");
      const box = await img.boundingBox();
      if (viewport && viewport.width >= 1024 && box) {
        expect(box.width).toBeLessThanOrEqual(461);
        expect(box.x).toBeGreaterThan(viewport.width / 2);
      }
      await expect
        .poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
    }
    const faqButton = content.getByRole("button", {
      name: /Is the small text generator free\?/,
    });
    await faqButton.scrollIntoViewIfNeeded();
    await faqButton.click();
    await expect(content).toContainText("no sign-up and no watermark");
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const faqSchema = schemas.find((s) => s.includes('"FAQPage"'));
    expect(faqSchema).toBeTruthy();
    expect((faqSchema?.match(/"@type":"Question"/g) ?? []).length).toBe(10);
    await page.evaluate(() => window.scrollTo(0, 0));
    const input = page.locator("textarea, input[type='text']").first();
    await input.fill("tiny");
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
