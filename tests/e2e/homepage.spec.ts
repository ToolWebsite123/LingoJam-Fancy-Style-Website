import { expect, test } from "@playwright/test";

test.describe("LingoJam.online Homepage (v1.9) — Empty State, Pill Categories, 4-Col Card Grid, Search, Favorites & Zero-Overflow", () => {
  test("loads with LingoJam branding, purple-indigo hero band, clean empty state (hiding results & categories until typing), single-line desktop nav, SEO metadata, and zero console errors", async ({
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

    // Warm light background by default & accessible Light/Dark theme toggle in header
    await expect(page.getByTestId("theme-toggle")).toBeVisible();
    await expect(page.getByTestId("theme-toggle")).toHaveAttribute(
      "data-theme-state",
      "light",
    );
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

      // Desktop nav items stay strictly on ONE line (never wrap to 2 lines)
      const navItems = page.locator(
        'header nav[aria-label="Primary navigation"] [data-nav-item="true"]',
      );
      const itemCount = await navItems.count();
      expect(itemCount).toBe(7);
      for (let i = 0; i < itemCount; i += 1) {
        const box = await navItems.nth(i).boundingBox();
        expect(box && box.height <= 44).toBe(true);
      }

      // Category dropdowns open related pages directly underneath in the navbar
      await page.getByTestId("nav-dropdown-font-generator").click();
      await expect(page.getByTestId("nav-menu-font-generator")).toBeVisible();
      await expect(page.getByTestId("nav-menu-font-generator")).toContainText(
        "Cursive Font Generator",
      );
      await expect(page.getByTestId("nav-menu-font-generator")).toContainText(
        "Bold Font Generator",
      );

      await page.getByTestId("nav-dropdown-social-media").click();
      await expect(page.getByTestId("nav-menu-social-media")).toBeVisible();
      await expect(page.getByTestId("nav-menu-social-media")).toContainText(
        "Instagram Fonts",
      );
      await expect(page.getByTestId("nav-menu-social-media")).toContainText(
        "TikTok Fonts",
      );
      await page.keyboard.press("Escape");
      await expect(page.getByTestId("nav-menu-social-media")).toHaveCount(0);
    }

    // Empty input hides generated results & category navigation and shows clean empty state
    await expect(page.getByTestId("sticky-input-bar")).toBeVisible();
    await expect(page.getByTestId("empty-input-state")).toBeVisible();
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);
    await expect(page.getByTestId("category-tabs-mobile")).toHaveCount(0);
    await expect(page.getByTestId("results-section")).toHaveCount(0);
    await expect(page.getByTestId("top-nicknames-box")).toHaveCount(0);
    await expect(page.getByTestId("copy-all-button")).toBeDisabled();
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

  test("generates styles instantly on type, shows desktop category sidebar / mobile scrollable pills, preserves input across categories, filters via search, copies with toast, and clears back to empty state", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const isDesktop = (page.viewportSize()?.width ?? 0) >= 1024;
    const catTestId = (id: string) =>
      isDesktop ? `sidebar-category-${id}` : `mobile-category-${id}`;

    // Starts empty with results & categories hidden
    await expect(page.getByTestId("empty-input-state")).toBeVisible();
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);
    await expect(page.getByTestId("category-tabs-mobile")).toHaveCount(0);

    // Live typing immediately reveals desktop category sidebar (or mobile scrollable pills), Top Nicknames, toolbar & 12-card grid
    const input = page.getByTestId("generator-input");
    await input.fill("Lingo 2026 🔥");
    await expect(page.getByTestId("empty-input-state")).toHaveCount(0);
    if (isDesktop) {
      await expect(page.getByTestId("category-sidebar")).toBeVisible();
      await expect(page.getByTestId("category-tabs-mobile")).toBeHidden();
    } else {
      await expect(page.getByTestId("category-tabs-mobile")).toBeVisible();
      await expect(page.getByTestId("category-sidebar")).toBeHidden();
      // Mobile/tablet category strip is genuinely horizontally scrollable without page overflow
      const mobileStripScrollable = await page
        .getByTestId("category-tabs-mobile")
        .locator("> div")
        .evaluate((el) => el.scrollWidth > el.clientWidth);
      expect(mobileStripScrollable).toBe(true);
    }
    await expect(page.getByTestId("style-grid")).toBeVisible();
    await expect(page.getByTestId("active-category-count")).toHaveText("45");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(12);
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

    // Category navigation (Desktop Sidebar / Mobile Scrollable Pills) filters cleanly & preserves user input
    await page.getByTestId(catTestId("bold")).click();
    await expect(input).toHaveValue("Lingo 2026 🔥");
    await expect(page.getByTestId("active-category-heading")).toHaveText(
      "Bold Styles",
    );
    await expect(page.getByTestId("active-category-count")).toHaveText("5");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(5);

    await page.getByTestId(catTestId("zalgo")).click();
    await expect(input).toHaveValue("Lingo 2026 🔥");
    await expect(page.getByTestId("active-category-heading")).toHaveText(
      "Zalgo Styles",
    );
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(1);

    // Phase A additional categories (Monospace, Vaporwave) preserve input & filter
    await page.getByTestId(catTestId("monospace")).click();
    await expect(input).toHaveValue("Lingo 2026 🔥");
    await expect(page.getByTestId("active-category-heading")).toHaveText(
      "Monospace Styles",
    );
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(1);

    await page.getByTestId(catTestId("vaporwave")).click();
    await expect(input).toHaveValue("Lingo 2026 🔥");
    await expect(page.getByTestId("active-category-heading")).toHaveText(
      "Vaporwave Styles",
    );
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(2);

    await page.getByTestId(catTestId("all")).click();
    await expect(page.getByTestId("active-category-count")).toHaveText("45");

    // Inline Style Search filters across all styles cleanly (including category keywords)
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

    // Switch to Bold category and verify Copy All copies active filtered styles
    await page.getByTestId(catTestId("bold")).click();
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

    // Inline Clear (×) button clears input, hides results & categories, and shows empty state
    await page.getByTestId("clear-button").click();
    await expect(input).toHaveValue("");
    await expect(page.getByTestId("character-count")).toHaveText("0 / 1,000");
    await expect(page.getByTestId("empty-input-state")).toBeVisible();
    await expect(page.getByTestId("category-sidebar")).toHaveCount(0);
    await expect(page.getByTestId("category-tabs-mobile")).toHaveCount(0);
    await expect(page.getByTestId("results-section")).toHaveCount(0);

    // Clicking Recent History chip re-applies saved phrase and reveals results immediately
    await page.getByTestId("recent-history-item-0").click();
    await expect(input).toHaveValue("Lingo 2026 🔥");
    await expect(page.getByTestId("results-section")).toBeVisible();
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

    // Type text so toolbar and results cards render
    await page.getByTestId("generator-input").fill("LingoJam");
    await expect(page.getByTestId("style-grid")).toBeVisible();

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
    await expect(page.locator('[data-testid^="style-row-"]')).toHaveCount(12);

    // Favorite Bold & Cursive Script via ♡ buttons; Header Favorites badge updates to 2
    await page.getByTestId("favorite-style-bold").click();
    await expect(page.getByTestId("favorite-style-bold")).toHaveAttribute(
      "data-favorited",
      "true",
    );
    await page.getByTestId("favorite-style-script").click();
    await expect(page.getByTestId("header-favorites-badge")).toHaveText("2");

    // Reload page, type text, and confirm font size, List view, and Favorites persisted in localStorage
    await page.reload();
    await expect(page.locator("#generator")).toHaveAttribute(
      "data-hydrated",
      "true",
    );
    await expect(page.getByTestId("header-favorites-badge")).toHaveText("2");
    await page.getByTestId("generator-input").fill("LingoJam");
    await expect(page.getByTestId("font-size-value")).toHaveText("26px");
    await expect(page.getByTestId("style-list")).toBeVisible();

    // Clicking the Header Favorites icon filters directly to Favorite Styles
    await page.getByTestId("header-favorites-button").click();
    await expect(page.getByTestId("active-category-heading")).toHaveText(
      "Favorite Styles",
    );
    await expect(page.locator('[data-testid^="style-row-"]')).toHaveCount(2);

    // Switch back to Grid view & confirm 2 favorited cards render, then return to All Styles
    await page.getByTestId("view-toggle-grid").click();
    await expect(page.getByTestId("style-grid")).toBeVisible();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(2);
    await page.getByTestId("back-to-all-styles").click();
    await expect(page.getByTestId("active-category-heading")).toHaveText(
      "All Styles",
    );
    await expect(page.getByTestId("active-category-count")).toHaveText("45");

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

  test("guarantees ZERO horizontal page overflow across 320px, 390px, 768px, 1024px, 1440px, and 1920px viewports", async ({
    page,
  }) => {
    const widths = [320, 390, 768, 1024, 1440, 1920] as const;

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
      } else {
        const navItems = page.locator(
          'header nav[aria-label="Primary navigation"] [data-nav-item="true"]',
        );
        const count = await navItems.count();
        for (let i = 0; i < count; i += 1) {
          const box = await navItems.nth(i).boundingBox();
          expect(
            box && box.height <= 44,
            `Header nav item wrapped at ${width}px`,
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

    // Type text so cards & mobile scrollable category pills appear, then verify >= 44px tap targets
    await page.getByTestId("generator-input").fill("Hello");
    await expect(page.getByTestId("mobile-category-bold")).toBeVisible();
    const catTabBox = await page
      .getByTestId("mobile-category-bold")
      .boundingBox();
    expect(catTabBox && catTabBox.height >= 44).toBe(true);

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
    for (const redirectPath of [
      "/fancy-text-generator",
      "/font-generator",
      "/stylish-text-generator",
    ]) {
      const redirectRes = await request.get(redirectPath, {
        maxRedirects: 0,
      });
      expect(redirectRes.status()).toBe(301);
      const location = redirectRes.headers()["location"] ?? "";
      expect(location === "/" || location.endsWith("/")).toBe(true);
    }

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
    expect(sitemapXml).toContain("/small-caps-generator");
    expect(sitemapXml).toContain("/zalgo-text-generator");
    expect(sitemapXml).toContain("/blog");
    expect(sitemapXml).toContain("/blog/best-instagram-bio-fonts");
    expect(sitemapXml).toContain("/blog/urdu-stylish-names");
    expect(sitemapXml).toContain("/tiktok-fonts");
    expect(sitemapXml).toContain("/free-fire-stylish-name");
    expect(sitemapXml).toContain("/morse-code-translator");
    expect(sitemapXml).toContain("/text-repeater");
    expect(sitemapXml).not.toContain("/fancy-text-generator");

    expect((await request.get("/favicon.ico")).status()).toBe(200);
    expect((await request.get("/manifest.webmanifest")).status()).toBe(200);
    expect((await request.get("/og/default.png")).status()).toBe(200);
  });

  test("switches cleanly between Light and Dark Mode (persisting across reload) and saves Consent Mode v2 cookie preferences", async ({
    page,
  }) => {
    await page.goto("/");

    // Light Mode default
    await expect(page.getByTestId("theme-toggle")).toHaveAttribute(
      "data-theme-state",
      "light",
    );

    // Switch to Dark Mode & verify dark background + zero horizontal overflow
    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByTestId("theme-toggle")).toHaveAttribute(
      "data-theme-state",
      "dark",
    );
    const darkBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(darkBg).toBe("rgb(13, 14, 20)");

    // Reload persists Dark Mode cleanly without flashing back
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByTestId("theme-toggle")).toHaveAttribute(
      "data-theme-state",
      "dark",
    );

    // Switch back to Light Mode
    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
    await expect(page.getByTestId("theme-toggle")).toHaveAttribute(
      "data-theme-state",
      "light",
    );

    // Cookie & Privacy Preferences modal (Google Consent Mode v2)
    await page.getByTestId("cookie-preferences-button").click();
    await expect(page.getByTestId("consent-modal")).toBeVisible();
    await page.getByTestId("consent-analytics-toggle").check();
    await page.getByTestId("consent-modal-save").click();
    await expect(page.getByTestId("consent-modal")).toHaveCount(0);

    // Reopen modal and verify saved Analytics consent persisted, then Reject non-essential
    await page.getByTestId("cookie-preferences-button").click();
    await expect(page.getByTestId("consent-analytics-toggle")).toBeChecked();
    await page.getByTestId("consent-modal-reject").click();
    await expect(page.getByTestId("consent-modal")).toHaveCount(0);

    await page.getByTestId("cookie-preferences-button").click();
    await expect(page.getByTestId("consent-analytics-toggle")).not.toBeChecked();
    await page.getByTestId("consent-modal-close").click();
    await expect(page.getByTestId("consent-modal")).toHaveCount(0);
  });
});
