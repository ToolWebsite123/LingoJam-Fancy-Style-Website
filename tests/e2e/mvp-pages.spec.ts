import { expect, test } from "@playwright/test";

const MVP_TOOL_ROUTES = [
  "/cursive-font-generator",
  "/bold-font-generator",
  "/italic-font-generator",
  "/gothic-font-generator",
  "/bubble-text-generator",
  "/small-text-generator",
  "/upside-down-text",
  "/fancy-symbols",
  "/instagram-fonts",
  "/discord-fonts",
] as const;

const LEGAL_AND_STATIC_ROUTES = [
  "/about",
  "/contact",
  "/privacy-policy",
  "/cookie-policy",
  "/terms",
  "/disclaimer",
  "/accessibility",
] as const;

test.describe("Phase 2 MVP Tool Pages, Legal Pages, Navigation & Blog Scaffold", () => {
  test("all 10 MVP tool pages, 10 dedicated OG PNGs, and 7 legal/static pages return 200 with unique titles and single H1", async ({
    request,
  }) => {
    const seenTitles = new Set<string>();

    for (const route of [...MVP_TOOL_ROUTES, ...LEGAL_AND_STATIC_ROUTES]) {
      const res = await request.get(route);
      expect(res.status(), `Route ${route} should return 200`).toBe(200);

      const html = await res.text();
      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      const pageTitle = titleMatch?.[1]?.trim();
      expect(pageTitle, `Missing <title> on ${route}`).toBeTruthy();
      if (pageTitle) {
        seenTitles.add(pageTitle);
      }

      const h1Matches = html.match(/<h1\b/gi) ?? [];
      expect(h1Matches.length, `Expected exactly 1 H1 on ${route}`).toBe(1);
    }

    expect(seenTitles.size).toBe(
      MVP_TOOL_ROUTES.length + LEGAL_AND_STATIC_ROUTES.length,
    );

    // Every MVP tool page has its own dedicated Open Graph PNG
    for (const route of MVP_TOOL_ROUTES) {
      const slug = route.slice(1);
      const ogRes = await request.get(`/og/${slug}.png`);
      expect(ogRes.status(), `OG image for ${slug} should return 200`).toBe(200);
      expect(ogRes.headers()["content-type"]).toContain("image/png");
    }

    // Blog index stays noindex while empty in Phase 2; unknown slug returns 404
    const blogIndexRes = await request.get("/blog");
    expect(blogIndexRes.status()).toBe(200);
    const blogHtml = await blogIndexRes.text();
    expect(blogHtml).toMatch(/<meta name="robots" content="noindex/i);

    const blogMissingRes = await request.get("/blog/nonexistent-phase-2-post");
    expect(blogMissingRes.status()).toBe(404);
  });

  test("navigates from homepage to /cursive-font-generator, validates breadcrumbs/JSON-LD, generates curated styles, and copies output", async ({
    page,
    context,
    isMobile,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/");

    // Navigate via live homepage cross-link to Cursive Font Generator
    await page
      .locator('main a[href="/cursive-font-generator"]')
      .first()
      .click();
    await expect(page).toHaveURL(/\/cursive-font-generator$/);

    // Single H1, Breadcrumb nav, canonical link, and Schema.org JSON-LD
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("Cursive Font Generator");
    await expect(
      page.getByRole("navigation", { name: "Breadcrumb" }),
    ).toBeVisible();

    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    expect(canonical).toContain("/cursive-font-generator");

    const ogImage = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(ogImage).toContain("/og/cursive-font-generator.png");

    const jsonLdTypes = (
      await page
        .locator('script[type="application/ld+json"]')
        .allTextContents()
    ).map((raw) => JSON.parse(raw)["@type"]);
    expect(jsonLdTypes).toEqual(
      expect.arrayContaining(["BreadcrumbList", "WebApplication", "FAQPage"]),
    );

    // Empty state before Generate; no category tablist on focused single-style page
    await expect(page.getByTestId("results-section")).toHaveCount(0);
    await expect(page.getByRole("tablist")).toHaveCount(0);

    // Generate cursive styles
    await page.getByTestId("generator-input").fill("Dream Big");
    await page.getByTestId("generate-button").click();

    await expect(page.getByTestId("results-section")).toBeVisible();
    const boxes = page.locator('[data-testid^="style-box-"]');
    await expect(boxes).toHaveCount(6);

    // Verify 2 boxes per row on desktop/tablet and 1 per row on mobile
    await page.waitForTimeout(400);
    const layoutMetrics = await page.evaluate(() => {
      const el1 = document.querySelector('[data-testid="style-box-script"]');
      const el2 = document.querySelector(
        '[data-testid="style-box-bold-script"]',
      );
      if (!el1 || !el2) return null;
      const r1 = el1.getBoundingClientRect();
      const r2 = el2.getBoundingClientRect();
      return {
        b1: { x: r1.x, y: r1.y },
        b2: { x: r2.x, y: r2.y },
      };
    });
    expect(layoutMetrics).not.toBeNull();
    if (layoutMetrics) {
      if (isMobile) {
        expect(layoutMetrics.b2.y).toBeGreaterThan(layoutMetrics.b1.y + 40);
      } else {
        expect(Math.abs(layoutMetrics.b1.y - layoutMetrics.b2.y)).toBeLessThan(
          4,
        );
        expect(layoutMetrics.b2.x).toBeGreaterThan(layoutMetrics.b1.x + 100);
      }
    }

    // Verify exact Unicode script output (with Letterlike holes e -> ℯ and g -> ℊ preserved)
    await expect(page.getByTestId("style-output-script")).toHaveText(
      "𝒟𝓇ℯ𝒶𝓂 ℬ𝒾ℊ",
    );

    // Click copy icon and confirm clipboard + "Copied ✓"
    await page.getByTestId("copy-style-script").click();
    await expect(page.getByTestId("copy-style-script")).toContainText(
      "Copied ✓",
    );
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "𝒟𝓇ℯ𝒶𝓂 ℬ𝒾ℊ",
    );

    // Zero horizontal overflow & zero console errors
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
    expect(consoleErrors).toEqual([]);
  });

  test("platform page /instagram-fonts and /contact email page work cleanly with zero broken links", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/instagram-fonts");
    await expect(page.locator("h1")).toContainText("Instagram Fonts");

    await page.getByTestId("generator-input").fill("Creator Bio");
    await page.getByTestId("generate-button").click();
    await expect(page.getByTestId("results-section")).toBeVisible();
    // Scroll to bottom of results to ensure progressive scroll loading reveals all 14 curated Instagram styles
    const igBoxes = page.locator('[data-testid^="style-box-"]');
    await expect
      .poll(async () => igBoxes.count(), { timeout: 5000 })
      .toBeGreaterThanOrEqual(12);
    await page.getByTestId("accessibility-warning").scrollIntoViewIfNeeded();
    await expect.poll(async () => igBoxes.count(), { timeout: 5000 }).toBe(14);

    // Related tool link navigates cleanly to Discord Fonts
    await page.locator('main a[href="/discord-fonts"]').first().click();
    await expect(page).toHaveURL(/\/discord-fonts$/);
    await expect(page.locator("h1")).toContainText("Discord Fonts");

    // Navigate via Footer link to Contact page & verify Copy Email works
    await page.locator('footer a[href="/contact"]').first().click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByTestId("contact-email-link")).toBeVisible();

    await page.getByTestId("copy-contact-email").click();
    await expect(page.getByTestId("copy-contact-email")).toContainText(
      "Copied ✓",
    );
    const copiedEmail = await page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    expect(copiedEmail).toContain("@");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });
});
