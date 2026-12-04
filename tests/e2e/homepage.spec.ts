import { expect, test } from "@playwright/test";

test.describe("Homepage (v1.5 Premium Light Redesign) — Hero, Command Bar, Row List & SEO", () => {
  test("loads in warm light theme (no dark toggle), shows hero pill & demo strip, empty state before Generate, valid SEO metadata, and zero console errors", async ({
    page,
    isMobile,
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

    // Light Theme only in MVP (Dark mode toggle strictly deferred to Phase 6 per PRD)
    await expect(page.getByTestId("theme-toggle")).toHaveCount(0);
    const bodyBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(bodyBg).toBe("rgb(250, 250, 247)");

    // Hero pill with real style count from registry + live demo strip
    await expect(page.getByTestId("hero-pill")).toContainText(
      "45 styles · Free · No signup",
    );
    await expect(page.getByTestId("hero-demo-strip")).toBeVisible();

    // Exactly one H1 starting with the primary SEO keyword "Fancy Text Generator"
    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toContainText(
      "Fancy Text Generator — make your text stand out",
    );

    // Essential SEO metadata & valid Schema.org JSON-LD
    expect(await page.title()).toContain("Fancy Text Generator");
    const metaDesc = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(metaDesc && metaDesc.length > 40).toBe(true);
    expect(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
    ).toBeTruthy();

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

    // Empty initial state: NO style rows rendered before Generate
    await expect(page.getByTestId("results-section")).toHaveCount(0);
    await expect(page.locator('[data-testid^="style-row-"]')).toHaveCount(0);
    await expect(page.getByTestId("empty-input-hint")).toHaveText(
      "Type your text and press Generate.",
    );
    await expect(page.getByTestId("character-count")).toHaveText("0 / 1,000");

    // Generate button disabled when empty and when only whitespace
    const generateBtn = page.getByTestId("generate-button");
    await expect(generateBtn).toBeDisabled();
    await page.getByTestId("generator-input").fill("   \n   ");
    await expect(generateBtn).toBeDisabled();
    await expect(page.getByTestId("results-section")).toHaveCount(0);

    // Command bar Generate button is compact on desktop, full width on mobile
    const generateBox = await generateBtn.boundingBox();
    expect(generateBox).not.toBeNull();
    if (generateBox) {
      if (isMobile) {
        expect(generateBox.width).toBeGreaterThanOrEqual(300);
      } else {
        expect(generateBox.width).toBeLessThan(260);
      }
    }

    // Strictly NO Phase 3 features in MVP (no search box, no favorite buttons)
    await expect(page.getByRole("searchbox")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /favorite/i })).toHaveCount(0);

    // Zero horizontal overflow before Generate
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("generates on Enter (Shift+Enter adds newline), displays 15 Popular rows first + 'Show all 45 styles', copies with bottom-center toast, and filters cleanly", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    // Capture GA4 gtag calls to confirm events fire with ZERO user text
    await page.addInitScript(() => {
      const events: Array<{ name: string; params: Record<string, unknown> }> = [];
      (window as unknown as { __trackedEvents: typeof events }).__trackedEvents =
        events;
      (
        window as unknown as {
          gtag: (
            cmd: string,
            name: string,
            params: Record<string, unknown>,
          ) => void;
        }
      ).gtag = (_cmd, name, params) => {
        events.push({ name, params });
      };
    });

    await page.goto("/");

    const input = page.getByTestId("generator-input");
    await input.click();
    await input.type("Hello");
    await page.keyboard.press("Shift+Enter");
    await input.type("World! 123 🔥");

    // Shift+Enter inserted a newline and did NOT trigger Generate prematurely
    await expect(input).toHaveValue("Hello\nWorld! 123 🔥");
    await expect(page.getByTestId("character-count")).toHaveText("18 / 1,000");
    await expect(page.getByTestId("results-section")).toHaveCount(0);

    // Press Enter to trigger Generate
    await page.keyboard.press("Enter");

    await expect(page.getByTestId("results-section")).toBeVisible();
    await expect(page.getByTestId("sticky-results-bar")).toBeVisible();
    await expect(page.getByTestId("generated-text-preview")).toHaveText(
      "Hello World! 123 🔥",
    );

    // Verify tool_opened and generate_clicked fired without ANY user text
    const tracked = await page.evaluate(
      () =>
        (
          window as unknown as {
            __trackedEvents: Array<{
              name: string;
              params: Record<string, unknown>;
            }>;
          }
        ).__trackedEvents,
    );
    const openedEvent = tracked.find((e) => e.name === "tool_opened");
    expect(openedEvent).toBeDefined();
    expect(openedEvent?.params).toEqual({ tool_url: "/" });

    const generateEvent = tracked.find((e) => e.name === "generate_clicked");
    expect(generateEvent).toBeDefined();
    expect(generateEvent?.params).toEqual({
      trigger: "enter",
      tool_url: "/",
      input_length_bucket: "short",
    });
    expect(JSON.stringify(tracked)).not.toContain("Hello");
    expect(JSON.stringify(tracked)).not.toContain("World");

    // Initial view displays the 15 Popular styles inside ONE list container + "Show all 45 styles"
    const rows = page.locator('[data-testid^="style-row-"]');
    await expect(rows).toHaveCount(15);

    const showAllBtn = page.getByTestId("show-all-styles-button");
    await expect(showAllBtn).toHaveText("Show all 45 styles");

    // Check Bold exact output and copy via ghost copy icon button + bottom-center toast
    await expect(page.getByTestId("style-output-bold")).toHaveText(
      "𝐇𝐞𝐥𝐥𝐨\n𝐖𝐨𝐫𝐥𝐝! 𝟏𝟐𝟑 🔥",
    );

    const boldCopyBtn = page.getByTestId("copy-style-bold");
    await boldCopyBtn.click();
    await expect(boldCopyBtn).toHaveAttribute("data-copy-state", "copied");
    await expect(page.getByTestId("copy-toast")).toBeVisible();
    await expect(page.getByTestId("copy-toast")).toContainText("Copied ✓");
    const boldClipboard = (
      await page.evaluate(() => navigator.clipboard.readText())
    ).replace(/\r\n/g, "\n");
    expect(boldClipboard).toBe("𝐇𝐞𝐥𝐥𝐨\n𝐖𝐨𝐫𝐥𝐝! 𝟏𝟐𝟑 🔥");

    // Clicking anywhere on a style row copies cleanly and flashes accent state
    const cursiveRow = page.getByTestId("style-row-script");
    await cursiveRow.click();
    await expect(cursiveRow).toHaveAttribute("data-copy-state", "copied");
    await expect(page.getByTestId("copy-toast")).toContainText("Copied ✓");

    // Clicking (i) compatibility info tooltip displays note cleanly
    const boldInfoBtn = page.getByRole("button", {
      name: "Compatibility info for Bold",
      exact: true,
    });
    await boldInfoBtn.click();
    await expect(page.getByRole("tooltip")).toBeVisible();

    // Clicking "Show all 45 styles" reveals all 45 registered styles
    await showAllBtn.click();
    await expect(rows).toHaveCount(45);
    await expect(showAllBtn).toHaveCount(0);

    // Category filtering works and Copy All copies the active category
    await page.getByTestId("category-tab-bold").click();
    await expect(rows).toHaveCount(5);

    await page.getByTestId("copy-all-button").click();
    await expect(page.getByTestId("copy-all-button")).toHaveAttribute(
      "data-copy-state",
      "copied",
    );
    const copiedAll = (
      await page.evaluate(() => navigator.clipboard.readText())
    ).replace(/\r\n/g, "\n");
    expect(copiedAll).toContain("Bold:\n𝐇𝐞𝐥𝐥𝐨\n𝐖𝐨𝐫𝐥𝐝! 𝟏𝟐𝟑 🔥");
    expect(copiedAll).toContain("Bold Sans:\n𝗛𝗲𝗹𝗹𝗼\n𝗪𝗼𝗿𝗹𝗱! 𝟭𝟮𝟯 🔥");

    // Sticky bar Edit button focuses back on input textarea
    await page.getByTestId("edit-input-button").click();
    await expect(input).toBeFocused();

    // Zero horizontal overflow after Generate
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

  test("shows 'Text changed' notice while keeping old results, resets everything on Clear, enforces 1,000-char limit, and copies plain text", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    const input = page.getByTestId("generator-input");
    const generateBtn = page.getByTestId("generate-button");

    await input.fill("Alpha");
    await generateBtn.click();
    await expect(page.getByTestId("style-output-bold")).toHaveText("𝐀𝐥𝐩𝐡𝐚");
    await expect(page.getByTestId("text-changed-notice")).toHaveCount(0);

    // Edit text after generating: notice appears and OLD results stay visible
    await input.fill("Beta");
    await expect(page.getByTestId("text-changed-notice")).toHaveText(
      "Text changed — press Generate to update",
    );
    await expect(page.getByTestId("style-output-bold")).toHaveText("𝐀𝐥𝐩𝐡𝐚");

    // Pressing Generate updates results and clears notice
    await generateBtn.click();
    await expect(page.getByTestId("text-changed-notice")).toHaveCount(0);
    await expect(page.getByTestId("style-output-bold")).toHaveText("𝐁𝐞𝐭𝐚");

    // Compact accessibility warning line under results + Copy plain text link
    const warning = page.getByTestId("accessibility-warning");
    await expect(warning).toBeVisible();
    await expect(warning).toContainText(
      "Fancy Unicode text may not be accessible to screen readers. For important information, use normal readable text.",
    );
    await page.getByTestId("copy-plain-text-button").click();
    await expect(page.getByTestId("copy-plain-text-button")).toHaveAttribute(
      "data-copy-state",
      "copied",
    );
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Beta");

    // 1,000-character limit enforcement
    await input.fill("A".repeat(1060));
    expect((await input.inputValue()).length).toBe(1000);
    await expect(page.getByTestId("character-count")).toHaveText("1,000 / 1,000");
    await expect(page.getByTestId("input-limit-message")).toBeVisible();

    // Clear resets text AND results back to empty start state
    await page.getByTestId("clear-button").click();
    await expect(input).toHaveValue("");
    await expect(page.getByTestId("character-count")).toHaveText("0 / 1,000");
    await expect(page.getByTestId("results-section")).toHaveCount(0);
    await expect(page.getByTestId("empty-input-hint")).toBeVisible();
    await expect(generateBtn).toBeDisabled();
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
    await page.getByTestId("generate-button").click();
    await page.getByTestId("category-tab-decorative").click();

    const xssRan = await page.evaluate(
      () => (window as unknown as { __xssRan?: number }).__xssRan,
    );
    expect(xssRan).toBeUndefined();
    await expect(page.getByTestId("style-output-star-decorated")).toContainText(
      "<img src=x",
    );

    await page.getByTestId("paste-button").click();
    await expect(page.getByTestId("paste-notice")).toContainText("Ctrl+V");
  });

  test("mobile viewport has >= 44px tap targets, full-width Generate, and working mobile menu", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "Mobile ergonomics check runs on mobile viewport");

    await page.goto("/");

    const generateBox = await page.getByTestId("generate-button").boundingBox();
    expect(generateBox).not.toBeNull();
    if (generateBox) {
      expect(generateBox.height).toBeGreaterThanOrEqual(44);
      expect(generateBox.width).toBeGreaterThanOrEqual(300);
    }

    const menuBtn = page.getByRole("button", { name: /open navigation menu/i });
    const menuBox = await menuBtn.boundingBox();
    expect(menuBox && menuBox.height >= 44 && menuBox.width >= 44).toBe(true);

    await menuBtn.click();
    const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(mobileNav).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "Home" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(mobileNav).toHaveCount(0);

    await page.getByTestId("generator-input").fill("Mobile Test");
    await page.getByTestId("generate-button").click();
    const copyBtnBox = await page.getByTestId("copy-style-bold").boundingBox();
    expect(copyBtnBox && copyBtnBox.height >= 44 && copyBtnBox.width >= 44).toBe(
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
