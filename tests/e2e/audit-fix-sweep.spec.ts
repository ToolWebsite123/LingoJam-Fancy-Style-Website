import { expect, test } from "@playwright/test";

/**
 * Audit-fix sweep for the 10 Fancy Text Tools pages: jump links, OG,
 * breadcrumb schema, related tools, image order, FAQ, platform-preview
 * picker, Copy All/Share enabled state, small-text duplicates, monospace
 * table, custom heading/decoration/image fonts. Runs on desktop + mobile
 * projects; screenshots land in test-results/audit-fix-*.png.
 */
const PAGES = [
  { slug: "fancy-text-generator", prefix: null },
  { slug: "cursive-font-generator", prefix: "cursive" },
  { slug: "bold-font-generator", prefix: "bold" },
  { slug: "italic-font-generator", prefix: "italic" },
  { slug: "gothic-font-generator", prefix: "gothic" },
  { slug: "bubble-text-generator", prefix: "bubble" },
  { slug: "small-text-generator", prefix: "small" },
  { slug: "small-caps-generator", prefix: "small-caps" },
  { slug: "monospace-font-generator", prefix: "monospace" },
  { slug: "custom-style-builder", prefix: "custom" },
] as const;

const JUMP_PAGES = new Set([
  "bubble-text-generator",
  "small-text-generator",
  "small-caps-generator",
  "monospace-font-generator",
  "custom-style-builder",
]);

for (const { slug, prefix } of PAGES) {
  test(`audit-fix ${slug}`, async ({ page, context }, testInfo) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(String(err)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto(`/${slug}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toHaveCount(1);
    const h1 = (await page.locator("h1").innerText()).replace(/\s+/g, " ").trim();
    expect(h1).toContain(" Generator");
    expect(h1).not.toMatch(/StyleGenerator|FontGenerator|TextGenerator|CapsGenerator/);

    // Tool input present with default text; typing updates cards.
    const input = prefix
      ? page.getByTestId(`${prefix}-shared-input`)
      : page.getByTestId("generator-input").first();
    await expect(input).toBeVisible();
    expect((await input.inputValue()).trim().length).toBeGreaterThan(0);

    // Copy All + Share enabled on load (default text present).
    const copyAll = page
      .locator("button", { hasText: "Copy All" })
      .filter({ visible: true })
      .first();
    await expect(copyAll).toBeEnabled();
    const share = page
      .locator("button", { hasText: "Share" })
      .filter({ visible: true })
      .first();
    if ((await share.count()) > 0) await expect(share).toBeEnabled();

    await input.fill("Audit Test 123");
    const firstOutput = page.locator('[data-testid^="style-output-"]').first();
    await expect(firstOutput).toBeVisible();
    await expect
      .poll(async () => (await firstOutput.innerText()).trim().length)
      .toBeGreaterThan(0);

    // Copy All actually copies.
    await copyAll.click();
    await expect
      .poll(async () =>
        page.evaluate(async () => {
          try {
            return (await navigator.clipboard.readText()).length;
          } catch {
            return 0;
          }
        }),
      )
      .toBeGreaterThan(20);

    // Platform Preview picker: page-filtered, deduped names.
    const styleSelect = page.getByTestId("platform-preview-style");
    await styleSelect.scrollIntoViewIfNeeded();
    const optionTexts = await styleSelect
      .locator("option")
      .allInnerTexts();
    expect(optionTexts.length).toBeGreaterThan(10);
    expect(new Set(optionTexts).size).toBe(optionTexts.length);
    if (prefix) {
      // Curated page: never the full ~1795 library.
      expect(optionTexts.length).toBeLessThan(300);
    } else {
      expect(optionTexts.length).toBeLessThan(1795);
    }

    // Content + FAQ present.
    await expect(
      page.getByRole("heading", { name: "Frequently asked questions" }),
    ).toBeVisible();
    const faqCount = await page.locator('[id^="home-faq-button-"]').count();
    expect(faqCount).toBeGreaterThanOrEqual(9);
    if (slug === "gothic-font-generator") expect(faqCount).toBe(10);

    // Related Tools: exactly 5, no Home slot.
    const relatedLinks = page.locator(
      '[aria-labelledby="related-tools-heading"] a',
    );
    await expect(relatedLinks).toHaveCount(5);
    const relatedHrefs = await relatedLinks.evaluateAll((els) =>
      els.map((el) => el.getAttribute("href")),
    );
    expect(relatedHrefs).not.toContain("/");

    // Jump back to the tool -> #tool (actual generator card).
    if (JUMP_PAGES.has(slug)) {
      const jump = page.getByRole("link", { name: /Jump back to the tool|Back to the generator/ });
      await expect(jump).toHaveAttribute("href", "#tool");
      await jump.scrollIntoViewIfNeeded();
      await jump.click();
      await expect
        .poll(async () =>
          page.evaluate(() => {
            const el = document.getElementById("tool");
            if (!el) return false;
            const r = el.getBoundingClientRect();
            return r.top < window.innerHeight && r.bottom > 0;
          }),
        )
        .toBe(true);
    }

    // Page-specific checks.
    if (slug === "fancy-text-generator") {
      const og = await page
        .locator('meta[property="og:image"]')
        .getAttribute("content");
      expect(og).toContain("/og/fancy-text-generator.png");
      const breadcrumbCount = await page.evaluate(() => {
        return [...document.querySelectorAll('script[type="application/ld+json"]')]
          .map((s) => s.textContent ?? "")
          .filter((t) => t.includes('"BreadcrumbList"')).length;
      });
      expect(breadcrumbCount).toBe(1);
      // Mobile: intro text before image.
      if (testInfo.project.name.includes("mobile")) {
        const order = await page.evaluate(() => {
          const img = document.querySelector(
            '[data-testid="fancy-image-copy-paste"]',
          );
          const section = document.getElementById(
            "fancy-text-generator-intro",
          );
          if (!img || !section) return "missing";
          const text = section.querySelector("p");
          if (!text) return "missing";
          return text.getBoundingClientRect().top <
            img.getBoundingClientRect().top
            ? "text-first"
            : "image-first";
        });
        expect(order).toBe("text-first");
      }
    }
    if (slug === "small-text-generator") {
      await input.fill("Hello Tiny 2026");
      await expect
        .poll(async () => {
          // textContent (not innerText) so wide-spaced double spaces
          // are not collapsed into spaced variants.
          const outputs = await page.evaluate(() =>
            [...document.querySelectorAll('[data-testid^="style-output-"]')].map(
              (el) => el.textContent ?? "",
            ),
          );
          const trimmed = outputs.map((o) => o.trim()).filter(Boolean);
          return trimmed.length > 0 &&
            new Set(trimmed).size === trimmed.length
            ? "unique"
            : `${new Set(trimmed).size}/${trimmed.length}`;
        })
        .toBe("unique");
    }
    if (slug === "monospace-font-generator") {
      const boxedCell = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("tr")];
        const row = rows.find((r) =>
          r.textContent?.includes("Boxed Monospace"),
        );
        return row?.querySelectorAll("td")[0]?.textContent?.trim() ?? "";
      });
      expect(boxedCell.length).toBeGreaterThan(0);
    }
    if (slug === "custom-style-builder") {
      const og = await page
        .locator('meta[property="og:image"]')
        .getAttribute("content");
      expect(og).toContain("/og/custom-style-builder.jpg");
      const first = await page
        .locator('[data-testid^="style-output-"]')
        .first()
        .innerText();
      expect(first.trim().endsWith("✧")).toBe(false);
      // Image Fonts: page-specific mixed set.
      await page.getByRole("tab", { name: /Image Fonts/i }).first().click();
      await expect(page.getByText("Great Vibes").first()).toBeVisible();
      await expect(page.getByText("UnifrakturMaguntia").first()).toBeVisible();
      await expect(page.getByText("JetBrains Mono").first()).toBeVisible();
    }

    // Content images load.
    const brokenImages = await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll("img")].filter((img) =>
        (img.getAttribute("src") ?? "").includes("/images/"),
      );
      for (const img of imgs) img.scrollIntoView();
      await new Promise((r) => setTimeout(r, 600));
      return imgs
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.getAttribute("src"));
    });
    expect(brokenImages).toEqual([]);

    // No horizontal overflow.
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `test-results/audit-fix-${slug}-${testInfo.project.name}.png`,
    });

    expect(consoleErrors).toEqual([]);
  });
}
