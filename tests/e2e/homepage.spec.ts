import { expect, test } from "@playwright/test";

test.describe("LingoJam.online Homepage (v1.7) — Live Studio, 20 Categories, Search, Favorites, Recent History & Zero-Overflow", () => {
  test("loads with LingoJam branding, purple-indigo hero band, live 'Your Name' results immediately above the fold, single-line desktop nav, SEO metadata, and zero console errors", async ({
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
      if (req.failure()?.errorText !== "net::ERR_ABORTED") {
        failedRequests.push(`${req.method()} ${req.url()}`);
      }
    });

    await page.goto("/");

    // Warm light background & NO dark-mode toggle in MVP
    await expect(page.getByTestId("theme-toggle")).toHaveCount(0);
    const bodyBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(bodyBg).toBe("rgb(250, 250, 247)");

    // LingoJam branding in header & single H1 starting with "Fancy Text Generator"
    await expect(page.locator("header")).toContainText("LingoJam");
    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toContainText(
      "Fancy Text Generator – Make Your Text Stand Out",
    );

    const viewport = page.viewportSize();
    const heroBox = await page.getByTestId("hero-band").boundingBox();
    expect(heroBox).not.toBeNull();
    if (heroBox && viewport && viewport.width >= 1024) {
      expect(heroBox.height).toBeLessThanOrEqual(160);

      // Desktop nav links stay strictly on ONE line (never wrap to 2 lines)
      const navLinks = page.locator(
        'header nav[aria-label="Primary navigation"] a',
      );
      const linkCount = await navLinks.count();
      expect(linkCount).toBeGreaterThanOrEqual(4);
      for (let i = 0; i < linkCount; i += 1) {
        const box = await navLinks.nth(i).boundingBox();
        expect(box && box.height <= 44).toBe(true);
      }
    }

    // Immediate live preview on page load using placeholder "Your Name"
    await expect(page.getByTestId("sticky-input-bar")).toBeVisible();
    await expect(page.getByTestId("top-nicknames-box")).toBeVisible();
    await expect(page.getByTestId("top-nicknames-box")).toContainText(
      "Top Nicknames for Your Name",
    );
    await expect(page.getByTestId("style-grid")).toBeVisible();
    await expect(page.getByTestId("active-category-count")).toHaveText("45");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(9);
    await expect(page.getByTestId("style-output-bold")).toHaveText("𝐘𝐨𝐮𝐫 𝐍𝐚𝐦𝐞");
    await expect(page.getByTestId("character-count")).toHaveText("0 / 1,000");

    // Header Search & Favorites icons present
    await expect(page.getByTestId("header-search-button")).toBeVisible();
    await expect(page.getByTestId("header-favorites-button")).toBeVisible();

    // Essential SEO metadata & valid Schema.org JSON-LD
    expect(await page.title()).toContain("LingoJam");
    expect(await page.title()).toContain("Fancy Text Generator");
    const metaDesc = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(metaDesc && metaDesc.length > 40).toBe(true);
    expect(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
    ).toContain("lingojam.online");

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

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("updates live as user types, shuffles Top Nicknames, filters categories & style search, records Recent History, copies with toast, and clears cleanly", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const viewport = page.viewportSize();
    const isDesktop = (viewport?.width ?? 0) >= 1024;

    // Live typing updates all style cards and Top Nicknames immediately
    const input = page.getByTestId("generator-input");
    await input.fill("Lingo 2026 🔥");
    await expect(page.getByTestId("character-count")).toHaveText("12 / 1,000");
    await expect(page.getByTestId("style-output-bold")).toHaveText(
      "𝐋𝐢𝐧𝐠𝐨 𝟐𝟎𝟐𝟔 🔥",
    );
    await expect(page.getByTestId("top-nicknames-box")).toContainText(
      "Top Nicknames for Lingo 2026 🔥",
    );

    // Top Nicknames shuffle ("Generate another") swaps all 5 combinations cleanly & copies
    const firstNicknameBefore = await page
      .getByTestId("top-nickname-output-0")
      .textContent();
    await page.getByTestId("shuffle-nicknames-button").click();
    await expect(page.getByTestId("top-nickname-output-0")).not.toHaveText(
      firstNicknameBefore ?? "",
    );
    const firstNicknameAfter = await page
      .getByTestId("top-nickname-output-0")
      .textContent();

    await page.getByTestId("copy-nickname-0").click();
    await expect(page.getByTestId("copy-toast")).toContainText("Copied ✓");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      firstNicknameAfter,
    );

    // Copying recorded the input into Recent History
    await expect(page.getByTestId("recent-history-bar")).toBeVisible();
    await expect(page.getByTestId("recent-history-item-0")).toContainText(
      "Lingo 2026 🔥",
    );

    // Click card Copy button to copy Bold style
    await page.getByTestId("copy-style-bold").click();
    await expect(page.getByTestId("copy-style-bold")).toHaveAttribute(
      "data-copy-state",
      "copied",
    );
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "𝐋𝐢𝐧𝐠𝐨 𝟐𝟎𝟐𝟔 🔥",
    );

    // Clicking (i) compatibility info tooltip displays note cleanly
    await page
      .getByRole("button", { name: "Compatibility info for Bold", exact: true })
      .click();
    await expect(page.getByRole("tooltip")).toBeVisible();

    // Category filtering via Desktop Sticky Sidebar OR Mobile Horizontal Chips
    const boldCategoryBtn = page.getByTestId(
      isDesktop ? "sidebar-category-bold" : "mobile-category-bold",
    );
    await boldCategoryBtn.click();
    await expect(page.getByTestId("active-category-heading")).toHaveText(
      "Bold Styles",
    );
    await expect(page.getByTestId("active-category-count")).toHaveText("5");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(5);

    // Check new v1.7 category (e.g. Zalgo via sidebar or mobile drawer)
    if (isDesktop) {
      await page.getByTestId("sidebar-category-zalgo").click();
    } else {
      await page.getByTestId("mobile-category-drawer-button").click();
      await expect(page.getByTestId("mobile-category-drawer")).toBeVisible();
      await page
        .getByTestId("mobile-category-drawer")
        .getByRole("button", { name: /Zalgo/i })
        .click();
    }
    await expect(page.getByTestId("active-category-heading")).toHaveText(
      "Zalgo Styles",
    );
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(1);

    // Inline Style Search filters across all styles cleanly
    await page
      .getByTestId(isDesktop ? "sidebar-category-all" : "mobile-category-all")
      .click();
    await page.getByTestId("style-search-input").fill("vaporwave");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(2);
    await page.getByTestId("clear-style-search").click();
    await expect(page.getByTestId("active-category-count")).toHaveText("45");
    await expect(page.getByTestId("show-all-styles-button")).toBeVisible();
    await page.getByTestId("show-all-styles-button").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(45);

    // Global Header Search Modal searches both live tools and styles
    await page.getByTestId("header-search-button").click();
    await expect(page.getByTestId("header-search-modal")).toBeVisible();
    await page.getByTestId("header-search-input").fill("cursive");
    await expect(page.getByTestId("header-search-modal")).toContainText(
      "Cursive Font Generator",
    );
    await expect(page.getByTestId("header-search-modal")).toContainText(
      "Cursive Script",
    );
    await page.getByTestId("header-search-close").click();
    await expect(page.getByTestId("header-search-modal")).toHaveCount(0);

    // Switch to Bold and verify Copy All copies active filtered styles
    await boldCategoryBtn.click();
    await page.getByTestId("copy-all-button").click();
    await expect(page.getByTestId("copy-all-button")).toHaveAttribute(
      "data-copy-state",
      "copied",
    );
    const copiedAll = (
      await page.evaluate(() => navigator.clipboard.readText())
    ).replace(/\r\n/g, "\n");
    expect(copiedAll).toContain("Bold:\n𝐋𝐢𝐧𝐠𝐨 𝟐𝟎𝟐𝟔 🔥");
    expect(copiedAll).toContain("Bold Sans:\n𝗟𝗶𝗻𝗴𝗼 𝟮𝟬𝟮𝟲 🔥");

    // 1,000-character limit enforcement
    await input.fill("A".repeat(1050));
    expect((await input.inputValue()).length).toBe(1000);
    await expect(page.getByTestId("character-count")).toHaveText("1,000 / 1,000");
    await expect(page.getByTestId("input-limit-message")).toBeVisible();

    // Inline Clear (×) button clears input & restores "Your Name" live preview
    await page.getByTestId("clear-button").click();
    await expect(input).toHaveValue("");
    await expect(page.getByTestId("character-count")).toHaveText("0 / 1,000");
    await expect(page.getByTestId("style-output-bold")).toHaveText("𝐘𝐨𝐮𝐫 𝐍𝐚𝐦𝐞");

    // Clicking Recent History chip re-applies saved phrase; Clear removes history bar
    await page.getByTestId("recent-history-item-0").click();
    await expect(input).toHaveValue("Lingo 2026 🔥");
    await page.getByTestId("clear-recent-history").click();
    await expect(page.getByTestId("recent-history-bar")).toHaveCount(0);

    // Compact accessibility notice & plain-text copy work cleanly
    await expect(page.getByTestId("accessibility-warning")).toBeVisible();
    await page.getByTestId("copy-plain-text-button").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "Lingo 2026 🔥",
    );
  });

  test("persists Aa font size slider, Grid/List toggle, and Favorites (+ header badge) in localStorage, and shows floating Back-to-Top after scroll", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#generator")).toHaveAttribute(
      "data-hydrated",
      "true",
    );

    // Default Aa slider is 18px; set to 26px and verify live output font size changes
    const slider = page.getByTestId("font-size-slider");
    await expect(page.getByTestId("font-size-value")).toHaveText("18px");
    await slider.fill("26");
    await expect(page.getByTestId("font-size-value")).toHaveText("26px");
    const boldFontSize = await page
      .getByTestId("style-output-bold")
      .evaluate((el) => getComputedStyle(el).fontSize);
    expect(boldFontSize).toBe("26px");

    // Toggle List view & verify style rows render instead of cards
    await page.getByTestId("view-toggle-list").click();
    await expect(page.getByTestId("style-list")).toBeVisible();
    await expect(page.locator('[data-testid^="style-row-"]')).toHaveCount(9);

    // Favorite Bold & Cursive Script via ♡ buttons; Header Favorites badge updates to 2
    await page.getByTestId("favorite-style-bold").click();
    await expect(page.getByTestId("favorite-style-bold")).toHaveAttribute(
      "data-favorited",
      "true",
    );
    await page.getByTestId("favorite-style-script").click();
    await expect(page.getByTestId("header-favorites-badge")).toHaveText("2");

    // Reload page and confirm font size, List view, and Favorites all persisted in localStorage
    await page.reload();
    await expect(page.locator("#generator")).toHaveAttribute(
      "data-hydrated",
      "true",
    );
    await expect(page.getByTestId("font-size-value")).toHaveText("26px");
    await expect(page.getByTestId("style-list")).toBeVisible();
    await expect(page.getByTestId("header-favorites-badge")).toHaveText("2");

    // Clicking the Header Favorites icon filters directly to Favorite Styles
    await page.getByTestId("header-favorites-button").click();
    await expect(page.getByTestId("active-category-heading")).toHaveText(
      "Favorite Styles",
    );
    await expect(page.locator('[data-testid^="style-row-"]')).toHaveCount(2);

    // Switch back to Grid view & confirm 2 favorited cards render
    await page.getByTestId("view-toggle-grid").click();
    await expect(page.getByTestId("style-grid")).toBeVisible();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(2);

    // Floating Back-to-Top button is hidden at top, appears after scrolling down, and scrolls back up
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.getByTestId("back-to-top-button")).toHaveCount(0);

    await page.locator("#faq").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("back-to-top-button")).toBeVisible();
    await page.getByTestId("back-to-top-button").click();
    await expect
      .poll(async () => page.evaluate(() => window.scrollY), { timeout: 3000 })
      .toBeLessThan(80);
  });

  test("guarantees ZERO horizontal page overflow across 320px, 390px, 768px, 1440px, and 1920px viewports", async ({
    page,
  }) => {
    const widths = [320, 390, 768, 1440, 1920] as const;

    await page.goto("/");
    await page.getByTestId("generator-input").fill("Stylish Name 2026 ✨");

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(100);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `Horizontal overflow detected at ${width}px`).toBe(
        false,
      );

      if (width < 1024) {
        await expect(
          page.getByRole("button", { name: /open navigation menu/i }),
        ).toBeVisible();
        await expect(page.getByTestId("mobile-category-chips")).toBeVisible();
      } else {
        await expect(page.getByTestId("category-sidebar")).toBeVisible();
        const navLinks = page.locator(
          'header nav[aria-label="Primary navigation"] a',
        );
        const count = await navLinks.count();
        for (let i = 0; i < count; i += 1) {
          const box = await navLinks.nth(i).boundingBox();
          expect(
            box && box.height <= 44,
            `Header nav link wrapped at ${width}px`,
          ).toBe(true);
        }
      }
    }
  });

  test("prevents XSS execution and survives blocked clipboard / blocked localStorage gracefully", async ({
    page,
  }) => {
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

    const payload = `<img src=x onerror="window.__xssRan=1"><script>window.__xssRan=2</script>`;
    await page.getByTestId("generator-input").fill(payload);

    const xssRan = await page.evaluate(
      () => (window as unknown as { __xssRan?: number }).__xssRan,
    );
    expect(xssRan).toBeUndefined();
    await expect(page.getByTestId("style-output-bold")).toContainText(
      "<𝐢𝐦𝐠 𝐬𝐫𝐜=𝐱",
    );

    // Toggling favorite & changing slider still work in memory without crashing when storage is blocked
    await page.getByTestId("favorite-style-bold").click();
    await expect(page.getByTestId("favorite-style-bold")).toHaveAttribute(
      "data-favorited",
      "true",
    );
    await page.getByTestId("font-size-slider").fill("22");
    await expect(page.getByTestId("font-size-value")).toHaveText("22px");
  });

  test("mobile viewport has >= 44px tap targets and working mobile menu", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "Mobile ergonomics check runs on mobile viewport");

    await page.goto("/");

    const menuBtn = page.getByRole("button", { name: /open navigation menu/i });
    const menuBox = await menuBtn.boundingBox();
    expect(menuBox && menuBox.height >= 44 && menuBox.width >= 44).toBe(true);

    await menuBtn.click();
    const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(mobileNav).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "Home" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(mobileNav).toHaveCount(0);

    const copyBtnBox = await page.getByTestId("copy-style-bold").boundingBox();
    expect(copyBtnBox && copyBtnBox.height >= 44 && copyBtnBox.width >= 44).toBe(
      true,
    );

    const favBtnBox = await page
      .getByTestId("favorite-style-bold")
      .boundingBox();
    expect(favBtnBox && favBtnBox.height >= 44 && favBtnBox.width >= 44).toBe(
      true,
    );
  });

  test("verifies 301 redirect, 404 status, sitemap, robots.txt, assets, and security headers", async ({
    request,
  }) => {
    const redirectRes = await request.get("/fancy-text-generator", {
      maxRedirects: 0,
    });
    expect(redirectRes.status()).toBe(301);
    const location = redirectRes.headers()["location"] ?? "";
    expect(location === "/" || location.endsWith("/")).toBe(true);

    const homeRes = await request.get("/");
    expect(homeRes.status()).toBe(200);
    const headers = homeRes.headers();
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();

    const notFoundRes = await request.get("/this-route-does-not-exist-phase-2");
    expect(notFoundRes.status()).toBe(404);
    expect(await notFoundRes.text()).toContain("Page Not Found");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain("sitemap.xml");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("<urlset");
    expect(sitemapXml).toContain("https://lingojam.online/");
    expect(sitemapXml).toContain("/cursive-font-generator");
    expect(sitemapXml).toContain("/instagram-fonts");
    expect(sitemapXml).toContain("/discord-fonts");
    expect(sitemapXml).toContain("/privacy-policy");
    expect(sitemapXml).toContain("/accessibility");
    expect(sitemapXml).not.toContain("/small-caps-generator");
    expect(sitemapXml).not.toContain("/free-fire-stylish-name");
    expect(sitemapXml).not.toContain("/morse-code-translator");
    expect(sitemapXml).not.toContain("/fancy-text-generator");
    expect(sitemapXml).not.toContain("/blog");

    expect((await request.get("/favicon.ico")).status()).toBe(200);
    expect((await request.get("/manifest.webmanifest")).status()).toBe(200);
    expect((await request.get("/og/default.png")).status()).toBe(200);
  });
});
