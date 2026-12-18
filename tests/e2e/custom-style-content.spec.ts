import { expect, test } from "@playwright/test";

test.describe("Custom Style Builder page content", () => {
  test("meta, single H1, no hero intro, sections, 5 tables, links, images, FAQ11 schema, related order, standard tool structure, no overflow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    await page.goto("/custom-style-builder");
    await expect(page).toHaveTitle(
      "Font Maker: Custom Font Creator Copy and Paste Online Free",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Font maker for custom fonts copy and paste, stylish font maker styles and custom font copy paste online free.",
    );
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByTestId("hero-band")).not.toContainText(
      "Build your own fancy text: alphabet, frame",
    );
    const content = page.getByTestId("custom-style-content");
    for (const heading of [
      "Custom Style Builder",
      "Font maker online: custom fonts copy and paste",
      "What is a font maker?",
      "How to use the custom style builder",
      "Styles and layers you can combine",
      "Build your own style: examples and recipes",
      "Where custom styles work",
      "Character limits and counting",
      "Custom style vs a real font file",
      "Licensing and commercial use",
      "Common custom style problems",
      "Tips for using custom styles well",
      "Frequently asked questions",
    ]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(5);
    for (const href of ["/instagram-fonts", "/fancy-text-generator", "#tool"]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    await expect(content).not.toContainText("Related tools");
    const order = await page.evaluate(() => {
      const c = document.querySelector('[data-testid="custom-style-content"]');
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
    for (const testId of [
      "custom-style-image-intro",
      "custom-style-image-where",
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
      name: /Are you connected with lingojam\.com\?/,
    });
    await faqButton.scrollIntoViewIfNeeded();
    await faqButton.click();
    await expect(content).toContainText("separate from lingojam.com");
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const faqSchema = schemas.find((s) => s.includes('"FAQPage"'));
    expect(faqSchema).toBeTruthy();
    expect((faqSchema?.match(/"@type":"Question"/g) ?? []).length).toBe(11);
    await page.evaluate(() => window.scrollTo(0, 0));
    // Standard tool-page structure: hero badge, TRY/RECIPES, cards grid,
    // category filter, Decorate toolbar, image fonts tab, platform preview.
    await expect(page.getByTestId("hero-band")).toContainText("144");
    await expect(page.locator("body")).not.toContainText("BASE ALPHABET (36)");
    await expect(page.getByTestId("custom-style-builder")).toHaveCount(0);
    const input = page.getByTestId("custom-shared-input");
    await expect(input).toHaveValue("Player One");
    // First lazy batch (40) or all 144 if scrolling already loaded more.
    await expect
      .poll(() => page.locator('[data-testid^="style-card-"]').count())
      .toBeGreaterThanOrEqual(40);
    await input.fill("Dream Big");
    // Alphabets treatment: plain base alphabet, no trailing decoration.
    await expect(
      page.getByTestId("style-output-custom-alpha-bold-script"),
    ).toHaveText("𝓓𝓻𝓮𝓪𝓶 𝓑𝓲𝓰");
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-framed").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(36);
    await expect(
      page.getByTestId("style-card-custom-framed-bold-script"),
    ).toContainText("꧁");
    await page.getByTestId("decorate-menu").click();
    await page.getByTestId("decorate-pill-crown").click();
    await page.keyboard.press("Escape");
    await expect(
      page.getByTestId("style-card-custom-framed-bold-script"),
    ).toContainText("♛");
    await page
      .locator('[data-testid^="custom-recipe-royal"]:visible')
      .first()
      .click();
    await expect(input).toHaveValue("King Arthur");
    await expect(page.getByTestId("platform-preview")).toHaveCount(0);
    await page.getByTestId("custom-tab-image").click();
    await expect(page.locator('[data-testid^="image-font-card-"]')).toHaveCount(24);
    await page.getByTestId("custom-tab-copy").click();
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(consoleErrors).toEqual([]);
  });
});
