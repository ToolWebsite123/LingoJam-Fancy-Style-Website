import { expect, test } from "@playwright/test";

test.describe("Phase 1 Homepage (v1.4) — Light/Dark Theme, Generate-on-Click, 2-Col Scroll Boxes & SEO", () => {
  test("loads in Light Mode by default with empty state, disabled Generate, working Light/Dark toggle, SEO metadata, and zero console errors", async ({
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

    // Light Mode default on initial load
    const themeToggle = page.getByTestId("theme-toggle");
    await expect(themeToggle).toBeVisible();
    await expect(themeToggle).toHaveAttribute("data-theme", "light");
    expect(
      await page.evaluate(() =>
        document.documentElement.classList.contains("dark"),
      ),
    ).toBe(false);

    // Toggle to Dark Mode and verify persistence across reload
    await themeToggle.click();
    await expect(themeToggle).toHaveAttribute("data-theme", "dark");
    expect(
      await page.evaluate(() =>
        document.documentElement.classList.contains("dark"),
      ),
    ).toBe(true);

    await page.reload();
    await expect(themeToggle).toHaveAttribute("data-theme", "dark");
    expect(
      await page.evaluate(() =>
        document.documentElement.classList.contains("dark"),
      ),
    ).toBe(true);

    // Toggle back cleanly to Light Mode
    await themeToggle.click();
    await expect(themeToggle).toHaveAttribute("data-theme", "light");
    expect(
      await page.evaluate(() =>
        document.documentElement.classList.contains("dark"),
      ),
    ).toBe(false);

    // Exactly one H1 matching PRD Section 3.1
    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toHaveText(
      "Fancy Text Generator – Create Stylish Text Instantly",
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

    // Empty initial state: NO style boxes rendered before Generate
    await expect(page.getByTestId("results-section")).toHaveCount(0);
    await expect(page.locator('[data-testid^="style-box-"]')).toHaveCount(0);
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

  test("generates on Enter (Shift+Enter adds newline), displays 2 boxes per row on desktop/tablet and 1 on mobile, loads more on scroll, and copies cleanly", async ({
    page,
    context,
    isMobile,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    // Capture GA4 gtag calls to confirm generate_clicked fires with ZERO user text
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

    // Initial batch renders 12 stylish boxes (6 symmetrical rows of 2 on desktop)
    const boxes = page.locator('[data-testid^="style-box-"]');
    await expect(boxes).toHaveCount(12);

    // Wait for smooth scroll + entrance transition to settle before measuring simultaneous layout geometry
    await page.waitForTimeout(450);

    // Verify 2 boxes per row on desktop/tablet vs 1 per row on mobile in one atomic frame
    const layoutMetrics = await page.evaluate(() => {
      const el1 = document.querySelector('[data-testid="style-box-bold"]');
      const el2 = document.querySelector('[data-testid="style-box-bold-sans"]');
      if (!el1 || !el2) return null;
      const r1 = el1.getBoundingClientRect();
      const r2 = el2.getBoundingClientRect();
      return {
        b1: { x: r1.x, y: r1.y, width: r1.width, height: r1.height },
        b2: { x: r2.x, y: r2.y, width: r2.width, height: r2.height },
      };
    });
    expect(layoutMetrics).not.toBeNull();
    if (layoutMetrics) {
      const { b1, b2 } = layoutMetrics;
      if (isMobile) {
        // Stacked in a single column on 390px mobile
        expect(b2.y).toBeGreaterThan(b1.y + 40);
      } else {
        // Side-by-side 2 per line on tablet (768px) and desktop (1440px)
        expect(Math.abs(b1.y - b2.y)).toBeLessThan(4);
        expect(b2.x).toBeGreaterThan(b1.x + 100);
      }
    }

    // Check Bold exact output and copy via Copy icon button
    await expect(page.getByTestId("style-output-bold")).toHaveText(
      "𝐇𝐞𝐥𝐥𝐨\n𝐖𝐨𝐫𝐥𝐝! 𝟏𝟐𝟑 🔥",
    );

    const boldCopyBtn = page.getByTestId("copy-style-bold");
    await boldCopyBtn.click();
    await expect(boldCopyBtn).toHaveAttribute("data-copy-state", "copied");
    await expect(boldCopyBtn).toContainText("Copied ✓");
    const boldClipboard = (
      await page.evaluate(() => navigator.clipboard.readText())
    ).replace(/\r\n/g, "\n");
    expect(boldClipboard).toBe("𝐇𝐞𝐥𝐥𝐨\n𝐖𝐨𝐫𝐥𝐝! 𝟏𝟐𝟑 🔥");

    // Clicking the whole stylish box copies cleanly and highlights the box
    const cursiveBox = page.getByTestId("style-box-script");
    await cursiveBox.click();
    await expect(cursiveBox).toHaveAttribute("data-copy-state", "copied");
    await expect(page.getByTestId("copy-style-script")).toContainText("Copied ✓");

    // Clicking (i) compatibility info tooltip displays note cleanly
    const boldInfoBtn = page.getByRole("button", {
      name: "Compatibility info for Bold",
      exact: true,
    });
    await boldInfoBtn.click();
    await expect(page.getByRole("tooltip")).toBeVisible();

    // Scrolling down triggers automatic progressive loading of more stylish boxes
    const sentinel = page.getByTestId("scroll-load-sentinel");
    await sentinel.scrollIntoViewIfNeeded();
    await expect
      .poll(async () => boxes.count(), { timeout: 5000 })
      .toBeGreaterThan(12);

    // Category filtering works and Copy All copies the active category
    await page.getByTestId("category-tab-bold").click();
    await expect(boxes).toHaveCount(5);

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

    // Zero horizontal overflow & stylish boxes fit inside viewport
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);

    const viewport = page.viewportSize();
    if (layoutMetrics && viewport) {
      expect(layoutMetrics.b1.x).toBeGreaterThanOrEqual(0);
      expect(layoutMetrics.b1.x + layoutMetrics.b1.width).toBeLessThanOrEqual(
        viewport.width + 1,
      );
    }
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

  test("prevents XSS execution and survives blocked clipboard / blocked localStorage gracefully (including theme toggle)", async ({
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

    // Theme toggle still switches cleanly even with blocked localStorage
    await page.getByTestId("theme-toggle").click();
    await expect(page.getByTestId("theme-toggle")).toHaveAttribute(
      "data-theme",
      "dark",
    );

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

    const themeBox = await page.getByTestId("theme-toggle").boundingBox();
    expect(themeBox && themeBox.height >= 44 && themeBox.width >= 44).toBe(true);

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

    const notFoundRes = await request.get("/this-route-does-not-exist-phase-1");
    expect(notFoundRes.status()).toBe(404);
    expect(await notFoundRes.text()).toContain("Page Not Found");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain("sitemap.xml");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("<urlset");
    // Phase 2 live MVP tools and static/legal pages MUST be listed
    expect(sitemapXml).toContain("/cursive-font-generator");
    expect(sitemapXml).toContain("/instagram-fonts");
    expect(sitemapXml).toContain("/discord-fonts");
    expect(sitemapXml).toContain("/privacy-policy");
    expect(sitemapXml).toContain("/accessibility");
    // Unbuilt Phase 3-5 tools, empty /blog, and 301 redirect alias MUST NOT be listed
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
