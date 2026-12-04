import { expect, test } from "@playwright/test";

test.describe("Phase 1 Homepage — Generator, UX, Accessibility, Security & SEO", () => {
  test("renders homepage cleanly with exact H1, metadata, JSON-LD, no MVP scope leaks, and no console errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("requestfailed", (req) => {
      failedRequests.push(`${req.method()} ${req.url()}`);
    });

    await page.goto("/");

    // Exactly one H1 matching PRD Section 3.1
    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toHaveText(
      "Fancy Text Generator – Create Stylish Text Instantly",
    );

    // Essential SEO metadata
    const title = await page.title();
    expect(title).toContain("Fancy Text Generator");
    const metaDesc = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(metaDesc && metaDesc.length > 40).toBe(true);
    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    expect(canonical).toBeTruthy();

    // Schema.org JSON-LD blocks present and valid JSON
    const jsonLdScripts = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(jsonLdScripts.length).toBeGreaterThanOrEqual(4);
    const parsedTypes = jsonLdScripts.map((raw) => JSON.parse(raw)["@type"]);
    expect(parsedTypes).toEqual(
      expect.arrayContaining([
        "Organization",
        "WebSite",
        "WebApplication",
        "FAQPage",
      ]),
    );

    // Strictly NO Phase 3+ or Phase 6 UI controls in MVP
    await expect(page.getByRole("searchbox")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /favorite/i })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /theme|light mode|dark mode/i })).toHaveCount(0);

    // Zero horizontal overflow at current viewport (desktop / tablet / mobile)
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(overflow).toBe(false);

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("transforms typed text live, copies individual style and Copy All, and filters categories", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const input = page.getByTestId("generator-input");
    const sample = "Hello World! 123 🔥";
    await input.fill(sample);

    // Character counter reflects Unicode grapheme count
    await expect(page.getByTestId("character-count")).toHaveText("19 / 1,000");

    // Live Unicode output verified directly in DOM
    const boldOutput = page.getByTestId("style-output-bold");
    await expect(boldOutput).toHaveText("𝐇𝐞𝐥𝐥𝐨 𝐖𝐨𝐫𝐥𝐝! 𝟏𝟐𝟑 🔥");

    // Individual copy button works and shows Copied feedback
    const boldCopyBtn = page.getByTestId("copy-style-bold");
    await boldCopyBtn.click();
    await expect(boldCopyBtn).toHaveAttribute("data-copy-state", "copied");
    await expect(boldCopyBtn).toContainText("Copied");

    const clipboardText = await page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    expect(clipboardText).toBe("𝐇𝐞𝐥𝐥𝐨 𝐖𝐨𝐫𝐥𝐝! 𝟏𝟐𝟑 🔥");

    // Category filtering works and updates Copy All scope label clearly
    await page.getByTestId("category-tab-bold").click();
    await expect(page.getByTestId("copy-all-button")).toContainText(
      "Copy Bold (5)",
    );
    await expect(page.getByTestId("copy-all-scope-hint")).toContainText(
      "Copies the 5 styles in Bold",
    );

    // Copy All works and copies active category items
    await page.getByTestId("copy-all-button").click();
    await expect(page.getByTestId("copy-all-button")).toHaveAttribute(
      "data-copy-state",
      "copied",
    );
    const copiedAll = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedAll).toContain("Bold:\n𝐇𝐞𝐥𝐥𝐨 𝐖𝐨𝐫𝐥𝐝! 𝟏𝟐𝟑 🔥");
    expect(copiedAll).toContain("Bold Sans:\n𝗛𝗲𝗹𝗹𝗼 𝗪𝗼𝗿𝗹𝗱! 𝟭𝟮𝟯 🔥");

    // Switch back to All Styles and verify progressive lazy batch loading works
    await page.getByTestId("category-tab-all").click();
    const initialCards = await page.locator('[data-testid^="style-card-"]').count();
    expect(initialCards).toBe(16);

    const loadMoreBtn = page.getByTestId("load-more-styles-button");
    await expect(loadMoreBtn).toBeVisible();
    await loadMoreBtn.click();
    const afterLoadMore = await page.locator('[data-testid^="style-card-"]').count();
    expect(afterLoadMore).toBeGreaterThan(16);
  });

  test("enforces 1,000-character limit, Clear, Example, Accessibility warning, and Plain-Text Copy", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    // PRD Section 5.3 — Accessibility warning visible
    const warning = page.getByTestId("accessibility-warning");
    await expect(warning).toBeVisible();
    await expect(warning).toContainText(
      "Fancy Unicode text may not be accessible to screen readers. For important information, use normal readable text.",
    );

    // Example button populates input
    await page.getByTestId("example-button").click();
    const input = page.getByTestId("generator-input");
    const exampleVal = await input.inputValue();
    expect(exampleVal.length).toBeGreaterThan(0);

    // Plain-Text Copy copies raw plain input
    await page.getByTestId("copy-plain-text-button").click();
    await expect(page.getByTestId("copy-plain-text-button")).toHaveAttribute(
      "data-copy-state",
      "copied",
    );
    const plainCopied = await page.evaluate(() => navigator.clipboard.readText());
    expect(plainCopied).toBe(exampleVal);

    // 1,000-character limit enforcement
    const oversized = "A".repeat(1060);
    await input.fill(oversized);
    expect((await input.inputValue()).length).toBe(1000);
    await expect(page.getByTestId("character-count")).toHaveText("1,000 / 1,000");
    await expect(page.getByTestId("input-limit-message")).toBeVisible();

    // Clear button resets input and restores empty preview banner
    await page.getByTestId("clear-button").click();
    await expect(input).toHaveValue("");
    await expect(page.getByTestId("character-count")).toHaveText("0 / 1,000");
    await expect(page.getByTestId("empty-preview-banner")).toBeVisible();
  });

  test("prevents XSS execution and survives blocked clipboard / blocked localStorage gracefully", async ({
    page,
  }) => {
    // Simulate private browsing with blocked localStorage and denied clipboard API
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("Storage blocked", "SecurityError");
        },
      });
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          readText: () => Promise.reject(new Error("Permission denied")),
          writeText: () => Promise.reject(new Error("Permission denied")),
        },
      });
    });

    await page.goto("/");

    // XSS payload must render strictly as plain text, never executed as HTML
    const payload = `<img src=x onerror="window.__xssRan=1"><script>window.__xssRan=2</script>`;
    await page.getByTestId("generator-input").fill(payload);
    const xssRan = await page.evaluate(
      () => (window as unknown as { __xssRan?: number }).__xssRan,
    );
    expect(xssRan).toBeUndefined();
    await expect(page.getByTestId("style-output-star-decorated")).toContainText(
      "<img src=x",
    );

    // Clicking Paste when clipboard read is denied shows helpful fallback notice without crashing
    await page.getByTestId("paste-button").click();
    await expect(page.getByTestId("paste-notice")).toContainText("Ctrl+V");
  });

  test("mobile navigation menu toggles cleanly on mobile viewports", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "Mobile navigation drawer only renders on mobile viewport");

    await page.goto("/");
    const menuBtn = page.getByRole("button", { name: /open navigation menu/i });
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();

    const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(mobileNav).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "Home" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(mobileNav).toHaveCount(0);
  });

  test("verifies 301 redirect, 404 status, sitemap, robots.txt, assets, and security headers", async ({
    request,
  }) => {
    // 1. PRD Section 10.2 & 23.3 — /fancy-text-generator returns permanent 301 to /
    const redirectRes = await request.get("/fancy-text-generator", {
      maxRedirects: 0,
    });
    expect(redirectRes.status()).toBe(301);
    const location = redirectRes.headers()["location"] ?? "";
    expect(location === "/" || location.endsWith("/")).toBe(true);

    // 2. Security headers on homepage
    const homeRes = await request.get("/");
    expect(homeRes.status()).toBe(200);
    const headers = homeRes.headers();
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();

    // 3. 404 status code on missing route
    const notFoundRes = await request.get("/this-route-does-not-exist-phase-1");
    expect(notFoundRes.status()).toBe(404);
    expect(await notFoundRes.text()).toContain("Page Not Found");

    // 4. robots.txt
    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain("sitemap.xml");

    // 5. sitemap.xml contains ONLY live Phase 1 routes (no unbuilt Phase 2+ pages)
    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("<urlset");
    expect(sitemapXml).not.toContain("/cursive-font-generator");
    expect(sitemapXml).not.toContain("/free-fire-stylish-name");
    expect(sitemapXml).not.toContain("/fancy-text-generator");

    // 6. Favicon, manifest, and default OG PNG all resolve with 200
    expect((await request.get("/favicon.ico")).status()).toBe(200);
    expect((await request.get("/manifest.webmanifest")).status()).toBe(200);
    expect((await request.get("/og/default.png")).status()).toBe(200);
  });
});
