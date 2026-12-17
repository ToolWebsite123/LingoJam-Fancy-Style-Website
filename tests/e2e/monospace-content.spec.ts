import { expect, test } from "@playwright/test";

test.describe("Monospace Font Generator page content", () => {
  test("meta, single H1, no hero intro, sections, 4 tables, links, images, FAQ10 schema, related order, tool copy, no overflow", async ({
    page,
    context,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    await page.goto("/monospace-font-generator");
    await expect(page).toHaveTitle(
      "Monospace Font Generator: Typewriter Font Copy and Paste",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Monospace font generator for typewriter font copy and paste, typewriter text and monospace text styles.",
    );
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByTestId("hero-band")).not.toContainText(
      "Turn normal text into clean fixed-width",
    );
    const content = page.getByTestId("monospace-content");
    for (const heading of [
      "Monospace Font Generator",
      "Monospace Font Generator: Typewriter Font Copy and Paste",
      "What is monospace text?",
      "How to use the monospace font generator",
      "Monospace styles you can make",
      "Monospace alphabet, letters and numbers",
      "Why do my columns not line up?",
      "Where monospace text works",
      "Monospace formatting in Discord and WhatsApp",
      "Character limits and how monospace letters count",
      "Typewriter font in Word, Google Docs and Google Fonts",
      "What is the typewriter font called?",
      "Monospace text vs a real font",
      "Common monospace problems",
      "A short history of fixed-width letters",
      "Tips for using monospace text well",
      "Frequently asked questions",
    ]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(4);
    for (const href of [
      "/fancy-text-generator",
      "/discord-fonts",
      "/small-text-generator",
      "#tool",
    ]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    await expect(page.getByText("Copy whole alphabet")).toHaveCount(0);
    await expect(content).not.toContainText("Related tools");
    const order = await page.evaluate(() => {
      const c = document.querySelector('[data-testid="monospace-content"]');
      const r = document.querySelector(
        '[aria-labelledby="related-tools-heading"]',
      );
      const f = document.querySelector("footer");
      if (!c || !r || !f) return "missing";
      const pos = (a: Element, b: Element) =>
        Boolean(
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
        );
      return pos(c, r) && pos(r, f) ? "ok" : "wrong-order";
    });
    expect(order).toBe("ok");
    const viewport = page.viewportSize();
    if (viewport && viewport.width < 640) {
      const diffs = await content
        .locator("table")
        .evaluateAll((tables) =>
          tables.map((t) =>
            t.parentElement
              ? t.parentElement.scrollWidth - t.parentElement.clientWidth
              : 0,
          ),
        );
      for (const d of diffs) expect(d).toBeLessThanOrEqual(0);
    }
    for (const testId of ["monospace-image-intro", "monospace-image-where"]) {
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
      name: /Is the monospace font generator free\?/,
    });
    await faqButton.scrollIntoViewIfNeeded();
    await faqButton.click();
    await expect(content).toContainText(
      "needs no account and adds no watermark",
    );
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const faqSchema = schemas.find((s) => s.includes('"FAQPage"'));
    expect(faqSchema).toBeTruthy();
    expect((faqSchema?.match(/"@type":"Question"/g) ?? []).length).toBe(10);
    await page.evaluate(() => window.scrollTo(0, 0));
    const input = page.locator("textarea, input[type='text']").first();
    await input.fill("typewriter");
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
