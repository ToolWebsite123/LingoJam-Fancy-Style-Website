import { expect, test } from "@playwright/test";

test.describe("Gothic Font Generator page content", () => {
  test("meta, single H1, no hero intro, sections, tables stacked mobile, alphabet 26 rows, images, FAQ schema, no alphabet section, related order, tool copy, no overflow", async ({
    page,
    context,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/gothic-font-generator");

    await expect(page).toHaveTitle(
      "Gothic Font Generator: Old English Letters & Text Copy Paste",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Gothic font generator: copy gothic text and old English letters in Fraktur styles, the alphabet and free fonts.",
    );

    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toContainText("Gothic");

    await expect(page.getByTestId("hero-band")).not.toContainText(
      "Give usernames, band aesthetics",
    );

    const content = page.getByTestId("gothic-content");
    for (const heading of [
      "Gothic Font Generator: Old English Letters and Blackletter Text",
      "What is a gothic font generator?",
      "How to use the gothic font generator",
      "Gothic, blackletter, Fraktur and Old English: what is the difference?",
      "Four things the word gothic can mean",
      "Old English font styles you can copy",
      "Bold Fraktur font copy and paste",
      "A simple old English font for readable names",
      "Gothic font alphabet: A to Z with code points",
      "Why do C, H, I, R and Z look different?",
      "Why do numbers and accents stay plain?",
      "Old English letters: the real alphabet of the language",
      "How to type gothic text without the generator",
      "Gothic fonts in Word and Google Docs",
      "Free old English font downloads",
      "Where gothic text works",
      "Gothic lettering for tattoos, logos and print",
      "A short history of blackletter",
      "Common gothic text problems",
      "When not to use gothic text",
      "Gothic font generator FAQ: frequently asked questions",
    ]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(6);

    // Alphabet table: 26 body rows, 7 columns, exact code points incl. holes
    const alphabet = content.locator("#gothic-alphabet table");
    await expect(alphabet.locator("tbody tr")).toHaveCount(26);
    await expect(alphabet.locator("thead th")).toHaveCount(7);
    await expect(alphabet).toContainText("U+1D504");
    await expect(alphabet).toContainText("ℭ");
    await expect(alphabet).toContainText("U+212D");
    await expect(alphabet).toContainText("U+1D56C");
    await expect(alphabet).toContainText("ℨ");
    await expect(alphabet).toContainText("U+2128");
    await expect(alphabet).toContainText("𝖟");

    for (const href of [
      "/small-caps-generator",
      "/bold-font-generator",
      "/cursive-font-generator",
      "/instagram-fonts",
      "#gothic-alphabet",
    ]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }

    await expect(page.getByText("Copy whole alphabet")).toHaveCount(0);
    const order = await page.evaluate(() => {
      const contentEl = document.querySelector('[data-testid="gothic-content"]');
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

    for (const testId of ["gothic-image-book", "gothic-image-tattoo"]) {
      const img = page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect(img).toHaveAttribute("loading", "lazy");
      await expect(img).toHaveAttribute("width", "1200");
      await expect(img).toHaveAttribute("height", "800");
      const alt = await img.getAttribute("alt");
      expect(alt && alt.length > 20).toBeTruthy();
      const src = await img.getAttribute("src");
      expect(decodeURIComponent(src ?? "")).toContain("/images/gothic/gothic-");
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
      name: /Is the gothic font generator free\?/,
    });
    await faqButton.scrollIntoViewIfNeeded();
    await faqButton.click();
    await expect(content).toContainText("no sign-up and no watermark");
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const faqSchema = schemas.find((s) => s.includes('"FAQPage"'));
    expect(faqSchema).toBeTruthy();
    expect(faqSchema).toContain("Is gothic text the same as old English text?");
    expect(faqSchema).toContain("Is the gothic font generator free?");
    expect((faqSchema?.match(/"@type":"Question"/g) ?? []).length).toBe(8);

    await page.evaluate(() => window.scrollTo(0, 0));
    const input = page.getByTestId("gothic-shared-input").first();
    await input.fill("Dark Knight");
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
