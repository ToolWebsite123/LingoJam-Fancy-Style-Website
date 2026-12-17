import { expect, test } from "@playwright/test";

test.describe("Bubble Text Generator page content", () => {
  test("meta, single H1, no hero intro, sections, 6 tables, links, images, FAQ10 schema, related order, tool copy, no overflow", async ({
    page,
    context,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    await page.goto("/bubble-text-generator");
    await expect(page).toHaveTitle(
      "Bubble Text Generator: Circle Fonts Copy and Paste Online",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Bubble text generator free for circle font copy and paste, circle text, small circle text and circle fonts online.",
    );
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByTestId("hero-band")).not.toContainText(
      "Turn text into 126 bubble",
    );
    const content = page.getByTestId("bubble-content");
    for (const heading of [
      "Bubble Text Generator",
      "Bubble Text Generator: Circle Text and Circle Fonts Copy and Paste",
      "What is bubble text?",
      "How to use the bubble text generator",
      "Bubble text styles you can make",
      "Bubble alphabet, letters and numbers",
      "Capitals, lowercase and digits: what each style covers",
      "Where bubble text works",
      "Character limits and how bubble letters count",
      "Bubble text vs a real font",
      "How bubble text works in Unicode",
      "Common bubble text problems",
      "Tips for using bubble text well",
      "Frequently asked questions",
    ]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(6);
    for (const href of ["/fancy-symbols", "#tool"]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    // Instagram Fonts is a Related Tools card (below the content).
    await expect(
      page.locator(
        '[aria-labelledby="related-tools-heading"] a[href="/instagram-fonts"]',
      ),
    ).toBeVisible();
    await expect(page.getByText("Copy whole alphabet")).toHaveCount(0);
    const order = await page.evaluate(() => {
      const c = document.querySelector('[data-testid="bubble-content"]');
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
    for (const testId of ["bubble-image-intro", "bubble-image-where"]) {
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
      name: /Is this bubble text generator free\?/,
    });
    await faqButton.scrollIntoViewIfNeeded();
    await faqButton.click();
    await expect(content).toContainText("no sign-up before copying");
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const faqSchema = schemas.find((s) => s.includes('"FAQPage"'));
    expect(faqSchema).toBeTruthy();
    expect((faqSchema?.match(/"@type":"Question"/g) ?? []).length).toBe(10);
    await page.evaluate(() => window.scrollTo(0, 0));
    const input = page.locator("textarea, input[type='text']").first();
    await input.fill("Hello");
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
