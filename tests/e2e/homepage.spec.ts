import { expect, test } from "@playwright/test";

test.describe("LingoJam.online Clean Minimal Homepage & /fancy-text-generator Studio", () => {
  test("loads clean minimal Maroon/Pink/White homepage with no generator input box, no Popular Tools/Categories sections, 4 Benefits, home content sections + FAQ accordion, dark maroon footer, SEO metadata, and zero console errors", async ({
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

    // Clean white dominant background (#FFFFFF) & Light/Dark theme toggle
    await expect(page.getByTestId("theme-toggle")).toBeVisible();
    await expect(page.getByTestId("theme-toggle")).toHaveAttribute(
      "data-theme-state",
      "light",
    );
    const bodyBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(bodyBg).toBe("rgb(255, 255, 255)");

    // LingoJam branding in header & single H1 (Audit Part 3)
    await expect(page.locator("header")).toContainText("LingoJam");
    await expect(page.getByTestId("hero-badge")).toContainText(
      "Free Text Tools",
    );
    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toContainText("Free Font Generator:");
    await expect(h1s.first()).toContainText("Copy and Paste Fancy Text");
    await expect(page.locator(".hero-ambient-wave")).toHaveCount(0);
    expect(
      await page
        .getByTestId("hero-badge")
        .evaluate((el) => getComputedStyle(el).backgroundColor),
    ).toBe("rgba(0, 0, 0, 0)");
    await expect(page.getByTestId("hero-create-translator")).toHaveCount(0);
    await expect(page.getByTestId("hero-browse-tools")).toHaveCount(0);
    await expect(page.getByTestId("hero-all-tools")).toHaveAttribute(
      "href",
      "/tools",
    );
    await expect(page.getByTestId("hero-all-tools")).toContainText("All Tools");
    await expect(page.getByTestId("hero-watch-demo")).toHaveCount(0);
    await expect(page.getByTestId("home-hero-illustration")).toBeVisible();


    // Homepage has the hero mini live generator, not the full generator
    await expect(page.getByTestId("hero-mini-generator")).toBeVisible();
    await expect(page.getByTestId("hero-mini-input")).toHaveAttribute(
      "placeholder",
      "Type your name…",
    );
    await expect(page.getByTestId("generator-input")).toHaveCount(0);
    await expect(page.getByTestId("style-grid")).toHaveCount(0);
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(0);

    // Desktop clean single-line navigation: Home, Tools (interactive tabbed mega-menu), About, Contact (no desktop Explore Tools CTA)
    const viewport = page.viewportSize();
    if (viewport && viewport.width >= 1024) {
      const navItems = page.locator(
        'header nav[aria-label="Primary navigation"] [data-nav-item="true"]',
      );
      const itemCount = await navItems.count();
      expect(itemCount).toBe(4);
      for (let i = 0; i < itemCount; i += 1) {
        const box = await navItems.nth(i).boundingBox();
        expect(box && box.height <= 44).toBe(true);
      }

      await expect(page.getByTestId("nav-link-blog")).toHaveCount(0);
      await page.getByTestId("nav-dropdown-all-tools").click();
      await expect(page.getByTestId("nav-menu-all-tools")).toBeVisible();
      await expect(page.getByTestId("nav-menu-all-tools")).toContainText(
        "Fancy Text Generator",
      );
      await expect(page.getByTestId("nav-tools-tab-design-studio")).toHaveCount(0);
      await expect(page.getByTestId("nav-menu-all-tools")).toContainText(
        "Custom Style Builder",
      );
      await page.getByTestId("nav-tools-tab-social-media").click();
      await expect(page.getByTestId("nav-menu-all-tools")).toContainText(
        "Instagram Font Generator",
      );
      await page.keyboard.press("Escape");
      await expect(page.getByTestId("nav-menu-all-tools")).toHaveCount(0);
      await expect(page.getByTestId("header-explore-tools")).toHaveCount(0);
    }

    // User-translator system removed (Max): no translator sections/links
    await expect(page.getByTestId("popular-translators-section")).toHaveCount(0);
    await expect(page.getByTestId("recent-translators-section")).toHaveCount(0);
    await expect(page.locator('a[href="/create-translator"], a[href="/translators"]')).toHaveCount(0);

    // Popular Tools + Explore Categories removed (Max, 16 Dec 2026)
    await expect(page.getByTestId("popular-tools-section")).toHaveCount(0);
    await expect(page.getByTestId("explore-categories-section")).toHaveCount(0);
    await expect(page.locator('[data-testid^="popular-tool-"]')).toHaveCount(0);
    await expect(page.locator('[data-testid^="home-category-"]')).toHaveCount(0);

    // Why Choose LingoJam? (4 benefits)
    await expect(page.getByTestId("why-choose-section")).toContainText(
      "Instant Results",
    );
    await expect(page.getByTestId("why-choose-section")).toContainText(
      "Free to Use",
    );
    await expect(page.getByTestId("why-choose-section")).toContainText(
      "Works in Most Apps",
    );
    await expect(page.getByTestId("why-choose-section")).toContainText(
      "Copy with One Click",
    );

    // Home content doc sections + FAQ accordion (Max, 16 Dec 2026)
    await expect(page.getByTestId("home-content")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "LingoJam Font Generator: Copy and Paste Fonts for Any Text",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "How to copy and paste fonts" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Font styles you can make" }),
    ).toBeVisible();

    // Revised home content wording (Max, 16 Dec 2026)
    await expect(page.getByTestId("home-content")).toContainText(
      "Enter your words once, watch each style change as you type",
    );
    await expect(page.getByTestId("home-content")).toContainText(
      "Each tool follows the same short routine",
    );
    await expect(page.getByTestId("home-content")).toContainText(
      "Hit the copy icon beside your pick",
    );
    await expect(page.getByTestId("home-content")).not.toContainText(
      "Type once, see every style update live",
    );

    // Home illustrations (Max, 16 Dec 2026): lazy, alt text, intrinsic size
    for (const [testId, src] of [
      ["home-image-alphabet", "fancy-alphabet-letters.webp"],
      ["home-image-gaming", "gaming-legend-name.webp"],
      ["home-image-phone-bio", "instagram-bio-fonts-phone.webp"],
    ] as const) {
      const img = page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect(img).toHaveAttribute("loading", "lazy");
      await expect(img).toHaveAttribute("width", "1200");
      await expect(img).toHaveAttribute("height", "800");
      expect(await img.getAttribute("alt")).toBeTruthy();
      expect(await img.getAttribute("src")).toContain(src);
      await expect
        .poll(() =>
          img.evaluate((el) => (el as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
      const box = await img.boundingBox();
      expect(box!.width).toBeLessThanOrEqual(481);
      expect(box!.height).toBeLessThanOrEqual(box!.width * 0.64);
      const viewport = page.viewportSize();
      if (viewport && viewport.width >= 1024) {
        // Image sits on the right side of its section on desktop
        expect(box!.x).toBeGreaterThan(viewport.width / 2);
      }
    }
    await expect(page.locator("#faq")).toHaveCount(1);
    const faqButton = page.getByRole("button", {
      name: "Is this site the same as lingojam.com?",
    });
    await faqButton.scrollIntoViewIfNeeded();
    await faqButton.click();
    await expect(faqButton).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#faq")).toContainText(
      "independent site of free text and font tools",
    );

    // Dark maroon footer (#52001F -> rgb(82, 0, 31))
    const footerBg = await page
      .getByTestId("site-footer")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(footerBg).toBe("rgb(82, 0, 31)");

    // Header Search & Favorites buttons present
    await expect(page.getByTestId("header-search-button")).toBeVisible();
    await expect(page.getByTestId("header-favorites-button")).toBeVisible(); // Part B item 1

    // Essential SEO metadata & valid Schema.org JSON-LD
    expect(await page.title()).toBe(
      "LingoJam Online: Free Font Generator to Copy and Paste",
    );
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
    expect(jsonLdScripts.length).toBeGreaterThanOrEqual(3);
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

  test("navigates from homepage All Tools CTA to /tools then Fancy Text Generator and runs full automatic typing-to-results-to-copy workflow", async ({
    page,
    context,
  }) => {
    test.setTimeout(60_000);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");

    // Click hero CTA -> /tools, then open Fancy Text Generator
    await page.getByTestId("hero-all-tools").click();
    await expect(page).toHaveURL(/\/tools$/);
    await page.getByRole("link", { name: /Fancy Text Generator/ }).first().click();
    await expect(page).toHaveURL(/\/fancy-text-generator$/);

    // Clearing the input shows the empty state, NO Generate button
    await page.getByTestId("generator-input").fill("");
    await expect(page.getByTestId("empty-input-state")).toBeVisible();
    await expect(page.getByTestId("custom-style-builder")).toHaveCount(0);
    await expect(page.getByTestId("social-bio-previewer")).toHaveCount(0);
    await expect(page.getByTestId("png-export-tool")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: /^generate$/i }),
    ).toHaveCount(0);

    // Character-by-character typing automatically generates & updates style cards immediately
    const input = page.getByTestId("generator-input");
    await input.click();
    await input.pressSequentially("Alex");
    await expect(page.getByTestId("empty-input-state")).toHaveCount(0);
    await expect(page.getByTestId("style-grid")).toBeVisible();
    await expect(page.getByTestId("style-output-bold")).toHaveText("𝐀𝐥𝐞𝐱");
    await expect(page.getByTestId("style-output-script")).toHaveText("𝒜𝓁ℯ𝓍");
    await expect(page.getByTestId("style-output-gothic")).toHaveText("𝔄𝔩𝔢𝔵");
    await expect(page.getByTestId("style-output-bubble")).toHaveText("Ⓐⓛⓔⓧ");
    await expect(page.getByTestId("style-output-underline")).toHaveText(
      "A\u0332l\u0332e\u0332x\u0332",
    );

    // Updating the text immediately updates all live previews (including emoji & digits)
    await input.fill("Lingo 2026 🔥");
    // Full-catalog page uses the category control rows (no toolbar heading
    // since the fancy simplified design); results stay live after the edit.
    await expect(page.getByTestId("results-toolbar")).toBeVisible();
    await expect(page.getByTestId("style-output-bold")).toContainText("𝐋");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4 first batch
    await expect(page.getByTestId("character-count")).toHaveText("12 / 1,000");
    await expect(page.getByTestId("style-output-bold")).toHaveText(
      "𝐋𝐢𝐧𝐠𝐨 𝟐𝟎𝟐𝟔 🔥",
    );

    // Click card Copy button to copy Bold style ("Copied!" button + toast + Recent History + Recently Copied)
    await page.getByTestId("copy-style-bold").click();
    await expect(page.getByTestId("copy-style-bold")).toHaveAttribute(
      "data-copy-state",
      "copied",
    );
    await expect(page.getByTestId("copy-style-bold")).toHaveAttribute(
      "aria-label",
      "Copied Bold",
    );
    await expect(page.getByTestId("copy-toast")).toContainText("Copied ✓");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "𝐋𝐢𝐧𝐠𝐨 𝟐𝟎𝟐𝟔 🔥",
    );

    await page.getByTestId("recent-history-menu").click();
    await expect(page.getByTestId("recent-history-bar")).toBeVisible();
    await expect(page.getByTestId("recent-history-item-0")).toContainText(
      "Lingo 2026 🔥",
    );
    await page.keyboard.press("Escape");

    // Copy a second style and verify Recently Copied filter keeps latest first with zero duplicates
    await page.getByTestId("copy-style-script").click();
    await page.getByTestId("category-pill-recent").click();
    await expect(page.getByTestId("category-pill-recent")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const recentCards = page.locator('[data-testid^="style-card-"]');
    await expect(recentCards).toHaveCount(2);
    await expect(recentCards.nth(0)).toHaveAttribute(
      "data-testid",
      "style-card-script",
    );
    await expect(recentCards.nth(1)).toHaveAttribute(
      "data-testid",
      "style-card-bold",
    );

    // Verify all required category filter pills work cleanly
    for (const catId of [
      "popular",
      "bold-italic",
      "cursive-script",
      "gothic-medieval",
      "decorative",
      "small-text",
      "symbols-borders",
      "glitch-zalgo",
    ]) {
      await page.getByTestId("category-menu").click();
      await page.getByTestId(`category-pill-${catId}`).click();
      await expect(
        page.locator('[data-testid^="style-card-"]').first(),
      ).toBeVisible();
    }
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-all").click();

    // Verify real-data Sorting dropdown (Popular vs Alphabetical A–Z)
    await page.getByTestId("style-sort-select").selectOption("az");
    const firstAzTitle = await page
      .locator('[data-testid^="style-card-"] p[title]')
      .first()
      .textContent();
    expect(firstAzTitle?.trim().startsWith("A")).toBe(true);
    await page.getByTestId("style-sort-select").selectOption("popular");
    await expect(
      page.locator('[data-testid^="style-card-"]').first(),
    ).toHaveAttribute("data-testid", "style-card-bold");

    // Inline Style Search ("Search styles...") filters by name & category and shows empty state
    await expect(page.getByTestId("style-search-input")).toHaveAttribute(
      "placeholder",
      "Search styles…",
    );
    await page.getByTestId("style-search-input").fill("vaporwave");
    await expect(input).toHaveValue("Lingo 2026 🔥");
    // Catalog grew past the old exact count; search narrows to vaporwave styles.
    await expect(
      page.locator('[data-testid^="style-card-"]').first(),
    ).toBeVisible();
    await expect(page.getByTestId("style-card-bold")).toHaveCount(0);
    await page.getByTestId("style-search-input").fill("zzzz-no-style-match");
    await expect(page.getByTestId("empty-results-state")).toBeVisible();
    await page.getByTestId("clear-style-search").click();

    // Load More / IO batches add 40 at a time (40 -> 80+), then Show all
    // windows the 1759 catalog (Audit Part 2 dedup) (Part A 10): bounded DOM, full scroll height
    await page.getByTestId("load-more-styles-button").evaluate((el) => (el as HTMLElement).click()); // IO auto-batch moves button on scroll
    await expect.poll(async () => page.locator('[data-testid^="style-card-"]').count()).toBeGreaterThanOrEqual(80);
    await page.getByTestId("show-all-styles-button").evaluate((el) => (el as HTMLElement).click());
    await expect(page.getByTestId("style-grid")).toHaveAttribute("data-windowed", "true");
    await expect(page.getByTestId("style-grid")).toHaveAttribute("data-total-count", "1759");
    const windowedCount = await page.locator('[data-testid^="style-card-"]').count();
    expect(windowedCount).toBeGreaterThan(0);
    expect(windowedCount).toBeLessThan(200);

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

    // Copy All copies active filtered styles
    await page.getByTestId("style-search-input").fill("bold");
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
    await page.getByTestId("clear-style-search").click();

    // 1,000-character limit enforcement
    await input.fill("A".repeat(1050));
    expect((await input.inputValue()).length).toBe(1000);
    await expect(page.getByTestId("character-count")).toHaveText("1,000 / 1,000");
    await expect(page.getByTestId("input-limit-message")).toBeVisible();

    // Clear (×) returns to empty state; Recent History re-applies cleanly
    await page.getByTestId("clear-button").click();
    await expect(input).toHaveValue("");
    await expect(page.getByTestId("empty-input-state")).toBeVisible();
    await page.getByTestId("recent-history-menu").click();
    await page.getByTestId("recent-history-item-0").click();
    await expect(input).toHaveValue("Lingo 2026 🔥");
    await page.getByTestId("recent-history-menu").click();
    await page.getByTestId("clear-recent-history").click();
    await page.getByTestId("recent-history-menu").click();
    await expect(page.getByTestId("recent-history-bar")).toContainText(
      "No recent texts yet",
    );
    await page.keyboard.press("Escape");

  });

  test("supports Share Style popover (WhatsApp, X, Telegram, Shareable Link hydration), Quick Decorate wrapper, Surprise Pick shuffle, and .txt export", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/fancy-text-generator");

    await page.getByTestId("generator-input").fill("Nova");
    await expect(page.getByTestId("style-output-bold")).toHaveText("𝐍𝐨𝐯𝐚");

    // Quick Decorate wrapper wraps all live styles without mutating raw input
    await page.getByTestId("decorate-menu").click();
    await page.getByTestId("decorate-pill-wings").click();
    await expect(page.getByTestId("generator-input")).toHaveValue("Nova");
    await expect(page.getByTestId("style-output-bold")).toHaveText("꧁ 𝐍𝐨𝐯𝐚 ꧂");

    // Share Style popover (inside the card ⋯ menu) exposes WhatsApp, X, Telegram
    await page.getByTestId("style-menu-button-bold").click();
    await page.getByTestId("share-style-bold").click();
    await expect(page.getByTestId("share-menu-bold")).toBeVisible();
    await expect(page.getByTestId("share-whatsapp-bold")).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/\?text=/,
    );
    await expect(page.getByTestId("share-twitter-bold")).toHaveAttribute(
      "href",
      /^https:\/\/twitter\.com\/intent\/tweet\?text=/,
    );
    await expect(page.getByTestId("share-telegram-bold")).toHaveAttribute(
      "href",
      /^https:\/\/t\.me\/share\/url\?url=/,
    );

    await page.getByTestId("share-copy-link-bold").click();
    await expect(page.getByTestId("copy-toast")).toContainText(
      "Share link copied ✓",
    );
    const copiedShareUrl = await page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    expect(copiedShareUrl).toContain("text=Nova");
    expect(copiedShareUrl).toContain("style=bold");
    expect(copiedShareUrl).toContain("decor=wings");

    // Surprise Pick shuffle displays a random style card cleanly
    await page.getByTestId("customize-menu").click();
    await page.getByTestId("shuffle-style-button").click();
    await expect(page.getByTestId("surprise-pick-card")).toBeVisible();
    await page.getByTestId("surprise-pick-close").click();
    await expect(page.getByTestId("surprise-pick-card")).toHaveCount(0);

    // Download .txt triggers client-side export toast cleanly
    await page.getByTestId("customize-menu").click();
    await page.getByTestId("export-txt-button").click();
    await expect(page.getByTestId("copy-toast")).toContainText(
      "Downloaded .txt ✓",
    );

    // Opening a shared link auto-populates text, decorator, and Shared Style spotlight card
    await page.goto("/fancy-text-generator?text=Alex&style=bold&decor=sparkles");
    await expect(page.getByTestId("generator-input")).toHaveValue("Alex");
    await expect(page.getByTestId("surprise-pick-card")).toBeVisible();
    await expect(page.getByTestId("surprise-pick-card")).toContainText(
      "Shared Style",
    );
    await expect(page.getByTestId("surprise-pick-output")).toHaveText(
      "✨ 𝐀𝐥𝐞𝐱 ✨",
    );

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

  test("supports Symbols & Kaomoji picker, Fancy-to-Plain cleaner, Case helpers, Platform Limits, Word-by-Word Mixer, and Side-by-Side Compare tray", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/fancy-text-generator");

    // Paste fancy Unicode text & clean it back to plain English via Text Tools
    await page.getByTestId("generator-input").fill("𝐇𝐞𝐥𝐥𝐨 𝒲ℴ𝓇𝓁𝒹");
    await page.getByTestId("customize-menu").click();
    await page.getByTestId("toggle-text-tools").click();
    await expect(page.getByTestId("text-tools-panel")).toBeVisible();
    await expect(page.getByTestId("platform-limit-instagram")).toHaveAttribute(
      "data-fits",
      "true",
    );
    await page.getByTestId("text-tool-clean-fancy").click();
    await expect(page.getByTestId("generator-input")).toHaveValue("Hello World");
    await page.getByTestId("text-tool-upper").click();
    await expect(page.getByTestId("generator-input")).toHaveValue("HELLO WORLD");
    await page.getByTestId("text-tool-title").click();
    await expect(page.getByTestId("generator-input")).toHaveValue("Hello World");

    // Symbols & Kaomoji picker inserts symbol directly into input
    await page.getByTestId("customize-menu").click();
    await page.getByTestId("toggle-symbols-picker").click();
    await expect(page.getByTestId("symbols-picker-panel")).toBeVisible();
    await page.getByTestId("symbol-item-✦").click();
    await expect(page.getByTestId("generator-input")).toHaveValue("Hello World ✦");

    // Word-by-Word Multi-Style Mixer styles each word independently and copies cleanly
    await page.getByTestId("generator-input").fill("Ali Studio");
    await page.getByTestId("customize-menu").click();
    await page.getByTestId("toggle-word-mixer").click();
    await expect(page.getByTestId("word-mixer-panel")).toBeVisible();
    await page.getByTestId("word-mixer-select-0").selectOption("bold");
    await page.getByTestId("word-mixer-select-1").selectOption("script");
    await expect(page.getByTestId("word-mixer-output")).toHaveText(
      "𝐀𝐥𝐢 𝒮𝓉𝓊𝒹𝒾ℴ",
    );
    await page.getByTestId("word-mixer-copy").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "𝐀𝐥𝐢 𝒮𝓉𝓊𝒹𝒾ℴ",
    );
    await page.getByTestId("close-word-mixer").click();

    // Side-by-Side Compare tray pins up to 3 styles and clears cleanly
    await page.getByTestId("style-menu-button-bold").click();
    await page.getByTestId("compare-style-bold").click();
    await page.getByTestId("style-menu-button-script").click();
    await page.getByTestId("compare-style-script").click();
    await expect(page.getByTestId("compare-styles-tray")).toBeVisible();
    await expect(page.getByTestId("compare-output-bold")).toHaveText(
      "𝐀𝐥𝐢 𝐒𝐭𝐮𝐝𝐢𝐨",
    );
    await expect(page.getByTestId("compare-output-script")).toHaveText(
      "𝒜𝓁𝒾 𝒮𝓉𝓊𝒹𝒾ℴ",
    );
    await page.getByTestId("compare-clear-all").click();
    await expect(page.getByTestId("compare-styles-tray")).toHaveCount(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

  test("persists Aa font size slider, Grid/List toggle, and Favorites (+ header badge) in localStorage on /fancy-text-generator", async ({
    page,
  }) => {
    await page.goto("/fancy-text-generator");
    await expect(page.locator("#generator")).toHaveAttribute(
      "data-hydrated",
      "true",
    );

    await page.getByTestId("generator-input").fill("LingoJam");
    await expect(page.getByTestId("style-grid")).toBeVisible();

    await page.getByTestId("customize-menu").click();
    const slider = page.getByTestId("font-size-slider");
    await expect(page.getByTestId("font-size-value")).toHaveText("18px");
    await slider.fill("26");
    await expect(page.getByTestId("font-size-value")).toHaveText("26px");
    const boldFontSize = await page
      .getByTestId("style-output-bold")
      .evaluate((el) => getComputedStyle(el).fontSize);
    expect(boldFontSize).toBe("26px");

    await page.getByTestId("view-toggle-list").click();
    await page.keyboard.press("Escape");
    // Compact-card pages render list view as one-column compact cards
    await expect(page.getByTestId("style-grid")).toBeVisible();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(40); // Part4 first batch

    await page.getByTestId("style-menu-button-bold").click();
    await page.getByTestId("favorite-style-bold").click();
    await page.getByTestId("style-menu-button-script").click();
    await page.getByTestId("favorite-style-script").click();
    await expect(page.getByTestId("category-pill-favorites")).toContainText("2");

    await page.reload();
    await expect(page.locator("#generator")).toHaveAttribute(
      "data-hydrated",
      "true",
    );
    await expect(page.getByTestId("category-pill-favorites")).toContainText("2");
    await page.getByTestId("generator-input").fill("LingoJam");
    await page.getByTestId("customize-menu").click();
    await expect(page.getByTestId("font-size-value")).toHaveText("26px");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("style-grid")).toBeVisible();

    await page.getByTestId("category-pill-favorites").click();
    await expect(page.getByTestId("category-pill-favorites")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(2);

    await page.getByTestId("customize-menu").click();
    await page.getByTestId("view-toggle-grid").click();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("style-grid")).toBeVisible();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(2);
    await page.getByTestId("category-menu").click();
    await page.getByTestId("category-pill-all").click();
    await page.getByTestId("category-menu").click();
    await expect(page.getByTestId("category-pill-all")).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await page.keyboard.press("Escape");
  });

  test("guarantees ZERO horizontal page overflow across 320px, 390px, 768px, 1024px, 1440px, and 1920px viewports on homepage and generator", async ({
    page,
  }) => {
    const widths = [320, 390, 768, 1024, 1440, 1920] as const;

    await page.goto("/");
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(80);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(
        overflow,
        `Homepage horizontal overflow detected at ${width}px`,
      ).toBe(false);
    }

    await page.goto("/fancy-text-generator");
    await page.getByTestId("generator-input").fill("Stylish Name 2026 ✨");
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(80);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(
        overflow,
        `Generator horizontal overflow detected at ${width}px`,
      ).toBe(false);
    }
  });

  test("prevents XSS execution and survives blocked clipboard / blocked localStorage gracefully on /fancy-text-generator", async ({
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

    await page.goto("/fancy-text-generator");

    const payload = `<img src=x onerror="window.__xssRan=1"><script>window.__xssRan=2</script>`;
    await page.getByTestId("generator-input").fill(payload);

    const xssRan = await page.evaluate(
      () => (window as unknown as { __xssRan?: number }).__xssRan,
    );
    expect(xssRan).toBeUndefined();
    await expect(page.getByTestId("style-output-bold")).toContainText(
      "<𝐢𝐦𝐠 𝐬𝐫𝐜=𝐱",
    );

    // Part 1: Favorite lives in the card ⋯ menu — open it first (menu closes on toggle, reopen to assert)
    await page.getByTestId("style-menu-button-bold").click();
    await page.getByTestId("favorite-style-bold").click();
    await page.getByTestId("style-menu-button-bold").click();
    await expect(page.getByTestId("favorite-style-bold")).toHaveAttribute(
      "data-favorited",
      "true",
    );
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
    await expect(mobileNav.getByRole("link", { name: "About" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(mobileNav).toHaveCount(0);

    const heroCtaBox = await page
      .getByTestId("hero-all-tools")
      .boundingBox();
    expect(heroCtaBox && heroCtaBox.height >= 44).toBe(true);
  });

  test("verifies 301 redirects, 404 status, sitemap, robots.txt, assets, and security headers", async ({
    request,
  }) => {
    for (const redirectPath of [
      "/font-generator",
      "/stylish-text-generator",
    ]) {
      const redirectRes = await request.get(redirectPath, {
        maxRedirects: 0,
      });
      expect(redirectRes.status()).toBe(301);
      const location = redirectRes.headers()["location"] ?? "";
      expect(location).toContain("/fancy-text-generator");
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

    const genRes = await request.get("/fancy-text-generator");
    expect(genRes.status()).toBe(200);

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
    expect(sitemapXml).toContain("https://www.lingojam.online/");
    expect(sitemapXml).toContain("/fancy-text-generator");
    expect(sitemapXml).toContain("/cursive-font-generator");
    expect(sitemapXml).toContain("/instagram-fonts");
    expect(sitemapXml).toContain("/discord-fonts");
    expect(sitemapXml).toContain("/privacy-policy");
    expect(sitemapXml).toContain("/accessibility");
    expect(sitemapXml).not.toContain("/blog");
    expect((await request.get("/blog")).status()).toBe(404);

    expect((await request.get("/favicon.ico")).status()).toBe(200);
    expect((await request.get("/manifest.webmanifest")).status()).toBe(200);
    expect((await request.get("/og/default.png")).status()).toBe(200);
  });

  test("switches cleanly between Light and Dark Mode (persisting across reload) and saves Consent Mode v2 cookie preferences", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByTestId("theme-toggle")).toHaveAttribute(
      "data-theme-state",
      "light",
    );

    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const darkBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(darkBg).toBe("rgb(20, 11, 16)");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");

    // Cookie & Privacy Preferences modal from dark maroon footer
    await page.getByTestId("cookie-preferences-button").click();
    await expect(page.getByTestId("consent-modal")).toBeVisible();
    await page.getByTestId("consent-analytics-toggle").check();
    await page.getByTestId("consent-modal-save").click();
    await expect(page.getByTestId("consent-modal")).toHaveCount(0);

    await page.getByTestId("cookie-preferences-button").click();
    await expect(page.getByTestId("consent-analytics-toggle")).toBeChecked();
    await page.getByTestId("consent-modal-reject").click();
    await expect(page.getByTestId("consent-modal")).toHaveCount(0);
  });
});
