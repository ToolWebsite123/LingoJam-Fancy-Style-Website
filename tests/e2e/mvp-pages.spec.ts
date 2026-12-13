import { expect, test } from "@playwright/test";

const LIVE_TOOL_ROUTES = [
  // Phase 2 MVP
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
  // Phase 3 Core Enhancements
  "/small-caps-generator",
  "/zalgo-text-generator",
  "/glitch-text-generator",
  "/vaporwave-text-generator",
  "/monospace-font-generator",
  "/mirror-text-generator",
  "/decorated-text-generator",
  // Phase 4 Platforms & Gaming
  "/instagram-bio-fonts",
  "/tiktok-fonts",
  "/whatsapp-fonts",
  "/facebook-fonts",
  "/x-fonts",
  "/free-fire-stylish-name",
  "/pubg-stylish-name",
  "/bgmi-stylish-name",
  "/roblox-username-generator",
  "/gaming-name-generator",
  "/clan-name-generator",
  // Phase 5 Converters & Translators
  "/morse-code-translator",
  "/pig-latin-translator",
  "/old-english-text-generator",
  "/binary-text-converter",
  "/text-reverser",
  "/unicode-text-converter",
  "/text-repeater",
] as const;

const STUDIO_TOOL_ROUTES = [
  "/custom-style-builder",
  "/social-bio-previewer",
] as const;

const PUBLISHED_BLOG_ROUTES = [
  "/blog/best-instagram-bio-fonts",
  "/blog/how-unicode-fancy-text-works",
  "/blog/why-fancy-text-shows-as-boxes",
  "/blog/free-fire-stylish-name-guide",
  "/blog/gothic-text-guide",
  "/blog/urdu-stylish-names",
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

test.describe("All Live Tool Pages (Phases 2–5), Studio Tools, Legal Pages & Published Blog", () => {
  test("all 35 dedicated tool pages, 35 tool OG PNGs, published blog guides, and 7 legal/static pages return 200 with unique titles and single H1", async ({
    request,
  }) => {
    const seenTitles = new Set<string>();
    const allRoutes = [
      ...LIVE_TOOL_ROUTES,
      ...STUDIO_TOOL_ROUTES,
      ...PUBLISHED_BLOG_ROUTES,
      "/blog",
      ...LEGAL_AND_STATIC_ROUTES,
    ];

    for (const route of allRoutes) {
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

      const canonicalMatches = html.match(/<link rel="canonical"[^>]+>/gi) ?? [];
      expect(
        canonicalMatches.length,
        `Expected exactly 1 canonical tag on SSR HTML for ${route}`,
      ).toBe(1);
      expect(canonicalMatches[0]).toContain(route);
    }

    expect(seenTitles.size).toBe(allRoutes.length);

    // Every live tool page has its own dedicated Open Graph PNG
    for (const route of LIVE_TOOL_ROUTES) {
      const slug = route.slice(1);
      const ogRes = await request.get(`/og/${slug}.png`);
      expect(ogRes.status(), `OG image for ${slug} should return 200`).toBe(200);
      expect(ogRes.headers()["content-type"]).toContain("image/png");
    }

    // Blog index is now indexable (no noindex) & blog OG PNGs exist; unknown slug returns 404
    const blogIndexRes = await request.get("/blog");
    expect(blogIndexRes.status()).toBe(200);
    const blogHtml = await blogIndexRes.text();
    expect(blogHtml).not.toMatch(/<meta name="robots" content="noindex/i);
    expect(blogHtml).toContain("/blog/best-instagram-bio-fonts");

    for (const blogRoute of PUBLISHED_BLOG_ROUTES) {
      const slug = blogRoute.replace("/blog/", "");
      const ogRes = await request.get(`/og/blog-${slug}.png`);
      expect(ogRes.status(), `Blog OG image for ${slug} should return 200`).toBe(
        200,
      );
      expect(ogRes.headers()["content-type"]).toContain("image/png");
    }

    const blogMissingRes = await request.get("/blog/nonexistent-phase-3-post");
    expect(blogMissingRes.status()).toBe(404);
  });

  test("navigates from homepage to /cursive-font-generator, validates breadcrumbs/JSON-LD, live-updates curated cards, and copies output with toast", async ({
    page,
    context,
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

    await expect(
      page.locator('link[rel="canonical"][href*="/cursive-font-generator"]'),
    ).toHaveCount(1);
    await expect(
      page.locator('meta[property="og:image"][content*="/og/cursive-font-generator.png"]'),
    ).toHaveCount(1);

    const jsonLdTypes = (
      await page
        .locator('script[type="application/ld+json"]')
        .allTextContents()
    ).map((raw) => JSON.parse(raw)["@type"]);
    expect(jsonLdTypes).toEqual(
      expect.arrayContaining(["BreadcrumbList", "WebApplication", "FAQPage"]),
    );

    // Empty input hides results until user types, then reveals curated cards live
    await expect(page.getByTestId("empty-input-state")).toBeVisible();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(0);

    // Typing updates live immediately with ONLY Cursive & Script styles (7 related styles)
    await page.getByTestId("generator-input").fill("Dream Big");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(7);
    await expect(page.getByTestId("style-output-script")).toHaveText(
      "𝒟𝓇ℯ𝒶𝓂 ℬ𝒾ℊ",
    );

    // Click copy button and confirm clipboard + bottom-center "Copied ✓" toast
    await page.getByTestId("copy-style-script").click();
    await expect(page.getByTestId("copy-style-script")).toHaveAttribute(
      "data-copy-state",
      "copied",
    );
    await expect(page.getByTestId("copy-toast")).toContainText("Copied ✓");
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
    await expect(page.getByTestId("empty-input-state")).toBeVisible();

    await page.getByTestId("generator-input").fill("Creator Bio");
    await expect(page.getByTestId("active-category-count")).toHaveText("14");
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(12);
    await page.getByTestId("show-all-styles-button").click();
    await expect(page.locator('[data-testid^="style-card-"]')).toHaveCount(14);
    await expect(page.getByTestId("style-output-bold-sans")).toHaveText(
      "𝗖𝗿𝗲𝗮𝘁𝗼𝗿 𝗕𝗶𝗼",
    );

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

  test("Phase 3 style page /zalgo-text-generator and published /blog article work end-to-end with Article JSON-LD", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/zalgo-text-generator");
    await expect(page.locator("h1")).toContainText("Zalgo Text Generator");
    await expect(page.getByTestId("empty-input-state")).toBeVisible();

    await page.getByTestId("generator-input").fill("Spooky");
    await expect(page.getByTestId("style-output-zalgo")).toBeVisible();
    await page.getByTestId("copy-style-zalgo").click();
    await expect(page.getByTestId("copy-toast")).toContainText("Copied ✓");

    // Visit /blog listing and open published guide
    await page.goto("/blog");
    await expect(page.locator("h1")).toContainText("Unicode Guides");
    await page.locator('main a[href="/blog/how-unicode-fancy-text-works"]').click();
    await expect(page).toHaveURL(/\/blog\/how-unicode-fancy-text-works$/);
    await expect(page.locator("h1")).toContainText("How Unicode Fancy Text Works");

    const jsonLdTypes = (
      await page
        .locator('script[type="application/ld+json"]')
        .allTextContents()
    ).map((raw) => JSON.parse(raw)["@type"]);
    expect(jsonLdTypes).toEqual(expect.arrayContaining(["Article"]));

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

  test("Phase 4 Platform Preview, Compatibility Checker, and Gaming Name Generator (/free-fire-stylish-name) work end-to-end", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    // Platform Preview & Compatibility Checker on /tiktok-fonts
    await page.goto("/tiktok-fonts");
    await expect(page.getByTestId("platform-preview")).toBeVisible();
    await page.getByTestId("preview-tab-discord-profile").click();
    await page.getByTestId("platform-preview-input").fill("Pro Gamer");
    await expect(page.getByTestId("platform-preview-output")).toContainText(
      "𝗣𝗿𝗼 𝗚𝗮𝗺𝗲𝗿",
    );

    await expect(page.getByTestId("compatibility-checker")).toBeVisible();
    await page.getByTestId("compat-target-free-fire").click();
    await expect(page.getByTestId("compat-status-badge")).toBeVisible();

    // Gaming Name Generator (/free-fire-stylish-name)
    await page.goto("/free-fire-stylish-name");
    await expect(page.locator("h1")).toContainText("Free Fire Stylish Name");
    await expect(page.getByTestId("gaming-empty-state")).toBeVisible();

    await page.getByTestId("gaming-name-input").fill("Shadow");
    await expect(page.getByTestId("gaming-results-grid")).toBeVisible();
    await page.getByTestId("gaming-cat-royal").click();
    await page.getByTestId("gaming-prefix-select").selectOption("★ ");
    await page.locator('[data-testid^="gaming-card-"]').first().click();
    await expect(page.getByTestId("copy-toast")).toContainText("Copied ✓");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

  test("Phase 5 Converters (/morse-code-translator, /old-english-text-generator, /binary-text-converter) work end-to-end", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    // Morse Code Translator encode + decode
    await page.goto("/morse-code-translator");
    await expect(page.locator("h1")).toContainText("Morse Code Translator");
    await page.getByTestId("converter-input").fill("SOS");
    await expect(page.getByTestId("converter-output")).toHaveText("... --- ...");
    await page.getByTestId("converter-dir-decode").click();
    await page.getByTestId("converter-input").fill("... --- ...");
    await expect(page.getByTestId("converter-output")).toHaveText("SOS");

    // Old English Style Converter honest disclaimer + Blackletter output
    await page.goto("/old-english-text-generator");
    await expect(page.getByTestId("old-english-disclaimer")).toContainText(
      "Anglo-Saxon",
    );
    await page.getByTestId("converter-input").fill("Gothic");
    await expect(page.getByTestId("converter-output-fraktur")).toHaveText(
      "𝔊𝔬𝔱𝔥𝔦𝔠",
    );

    // Binary Text Converter encode + invalid input handling
    await page.goto("/binary-text-converter");
    await page.getByTestId("converter-input").fill("Hi");
    await expect(page.getByTestId("converter-output")).toHaveText(
      "01001000 01101001",
    );
    await page.getByTestId("converter-dir-decode").click();
    await page.getByTestId("converter-input").fill("not-binary");
    await expect(page.getByTestId("converter-error")).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

  test("Dedicated Design Studio routes (/custom-style-builder & /social-bio-previewer) work end-to-end with line-break copy", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    // Custom Style Builder dedicated route
    await page.goto("/custom-style-builder");
    await expect(page.locator("h1")).toContainText("Custom Style Builder");
    await expect(page.getByTestId("custom-style-builder")).toBeVisible();
    await page.getByTestId("custom-builder-input").fill("Nova");
    await page.getByTestId("custom-builder-style").selectOption("bold");
    await expect(page.getByTestId("custom-builder-output")).toHaveText(
      "꧁ 𝐍𝐨𝐯𝐚 ꧂",
    );
    await page.getByTestId("builder-border-corner").click();
    await expect(page.getByTestId("custom-builder-output")).toHaveText(
      "『𝐍𝐨𝐯𝐚』",
    );
    await page.getByTestId("builder-preset-pro-gaming").click();
    await expect(page.getByTestId("custom-builder-output")).toContainText("亗");
    await expect(page.getByTestId("custom-builder-output")).toContainText("⚡");
    await page.getByTestId("custom-builder-copy").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "꧁",
    );
    await page.getByTestId("custom-builder-reset").click();
    await expect(page.getByTestId("custom-builder-input")).toHaveValue("Player");

    // Live Social Bio & Profile Previewer dedicated route
    await page.goto("/social-bio-previewer");
    await expect(page.locator("h1")).toContainText("Profile Previewer");
    await expect(page.getByTestId("png-export-tool")).toHaveCount(0);
    await expect(page.getByTestId("social-bio-previewer")).toBeVisible();
    await expect(page.getByTestId("social-preview-card-instagram")).toBeVisible();

    await page.getByTestId("social-preview-name-input").fill("Nova Creator");
    await page.getByTestId("social-preview-name-style").selectOption("bold");
    await expect(page.getByTestId("social-preview-name-output")).toHaveText(
      "𝐍𝐨𝐯𝐚 𝐂𝐫𝐞𝐚𝐭𝐨𝐫",
    );

    await page.getByTestId("social-preview-bio-style").selectOption("bold-sans");
    await page
      .getByTestId("social-preview-bio-input")
      .fill("Line One\nLine Two");
    await expect(page.getByTestId("social-preview-bio-output")).toHaveText(
      "𝗟𝗶𝗻𝗲 𝗢𝗻𝗲\n𝗟𝗶𝗻𝗲 𝗧𝘄𝗼",
    );

    await page.getByTestId("social-preview-copy-bio").click();
    await expect(page.getByTestId("social-preview-copy-bio")).toContainText(
      "Bio Copied ✓",
    );
    const copiedBio = (
      await page.evaluate(() => navigator.clipboard.readText())
    ).replace(/\r\n/g, "\n");
    expect(copiedBio).toBe("𝗟𝗶𝗻𝗲 𝗢𝗻𝗲\n𝗟𝗶𝗻𝗲 𝗧𝘄𝗼");

    await page.getByTestId("social-preview-tab-tiktok").click();
    await expect(page.getByTestId("social-preview-card-tiktok")).toBeVisible();
    await page.getByTestId("social-preview-tab-gaming").click();
    await expect(page.getByTestId("social-preview-card-gaming")).toBeVisible();
    await expect(page.getByTestId("social-preview-name-output")).toHaveText(
      "𝐍𝐨𝐯𝐚 𝐂𝐫𝐞𝐚𝐭𝐨𝐫",
    );

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });
});
