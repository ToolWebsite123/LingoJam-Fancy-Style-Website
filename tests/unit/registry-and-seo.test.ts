import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { getAllBlogPosts } from "@/content/blog/posts";
import {
  ALL_STYLE_TOOL_PAGES,
  ALL_STYLE_TOOL_SLUGS,
  getStyleToolConfig,
} from "@/content/tools";
import {
  getInputLengthBucket,
  sanitizeAnalyticsParams,
  trackAnalyticsEvent,
} from "@/lib/analytics/events";
import { BRAND_CONFIG } from "@/lib/config/brand";
import {
  getLiveNavigationItems,
  getLiveTools,
  getToolByUrl,
  IS_BLOG_LIVE,
  LIVE_STATIC_PAGES,
  MASTER_TOOL_REGISTRY,
} from "@/lib/constants/tools";
import { searchLocalCatalog } from "@/lib/search";
import { buildCanonicalUrl, safeJsonLdStringify } from "@/lib/seo/metadata";
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  buildWebApplicationSchema,
  buildWebSiteSchema,
} from "@/lib/seo/schema";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";
import { getStyleById } from "@/lib/unicode/registry";
import {
  applyTextCaseTransform,
  composeMixedStyleWords,
  evaluatePlatformLimits,
  normalizeFancyUnicodeToPlain,
  splitInputIntoWords,
  SYMBOL_PICKER_GROUPS,
} from "@/lib/unicode/utilities";
import { copyTextToClipboard, readTextFromClipboard } from "@/lib/utils/clipboard";
import {
  clampPreviewFontSize,
  clearRecentInputs,
  clearRecentlyCopiedStyles,
  DEFAULT_PREVIEW_FONT_SIZE,
  DEFAULT_VIEW_MODE,
  FAVORITES_STORAGE_KEY,
  FONT_SIZE_STORAGE_KEY,
  loadFavoriteStyleIds,
  loadPreviewFontSize,
  loadRecentInputs,
  loadRecentlyCopiedStyleIds,
  loadViewMode,
  MAX_PREVIEW_FONT_SIZE,
  MAX_RECENT_HISTORY_ITEMS,
  MAX_RECENTLY_COPIED_STYLES,
  MIN_PREVIEW_FONT_SIZE,
  RECENTLY_COPIED_STORAGE_KEY,
  recordRecentInput,
  recordRecentlyCopiedStyle,
  resetPreferencesCacheForTesting,
  saveFavoriteStyleIds,
  savePreviewFontSize,
  saveViewMode,
  VIEW_MODE_STORAGE_KEY,
} from "@/lib/utils/preferences";
import {
  applyQuickDecorator,
  buildShareStyleUrl,
  buildTelegramShareUrl,
  buildTwitterShareUrl,
  buildWhatsAppShareUrl,
  QUICK_DECORATORS,
} from "@/lib/utils/share";
import {
  isLocalStorageAvailable,
  safeGetStorageItem,
  safeRemoveStorageItem,
  safeSetStorageItem,
} from "@/lib/utils/storage";

afterEach(() => {
  vi.unstubAllGlobals();
  resetPreferencesCacheForTesting();
});

describe("Master Tool Registry Integrity (PRD Section 10.8)", () => {
  it("contains all 34 canonical live routes with unique root-level URLs and unique IDs", () => {
    expect(MASTER_TOOL_REGISTRY.length).toBe(34);

    const urls = new Set<string>();
    const ids = new Set<string>();

    for (const tool of MASTER_TOOL_REGISTRY) {
      expect(tool.url.startsWith("/")).toBe(true);
      // Route groups and nested /tools/ or /translators/ prefixes must never appear
      expect(tool.url).not.toMatch(/^\/(tools|translators|platforms|gaming)\//);
      expect(tool.url).not.toContain("(");
      expect(tool.url).toBe(tool.url.toLowerCase());
      expect(tool.primaryKeyword.trim().length).toBeGreaterThan(0);

      urls.add(tool.url);
      ids.add(tool.id);
    }

    expect(urls.size).toBe(MASTER_TOOL_REGISTRY.length);
    expect(ids.size).toBe(MASTER_TOOL_REGISTRY.length);
    // /fancy-text-generator is now the canonical full generator route while / is the minimal hub
    expect(urls.has("/fancy-text-generator")).toBe(true);
  });

  it("exposes all 34 live Phase 2–6 routes, all 7 navigation items, and Blog", () => {
    const liveTools = getLiveTools();
    expect(liveTools).toHaveLength(34);
    expect(liveTools.map((t) => t.url)).toContain("/fancy-text-generator");
    expect(liveTools.map((t) => t.url)).toContain("/custom-style-builder");
    expect(liveTools.map((t) => t.url)).not.toContain("/social-bio-previewer");
    expect(liveTools.map((t) => t.url)).not.toContain("/instagram-bio-fonts");
    expect(liveTools.map((t) => t.url)).toContain("/instagram-fonts");
    expect(liveTools.map((t) => t.url)).toContain("/gothic-font-generator");
    expect(liveTools.map((t) => t.url)).toContain("/tiktok-fonts");
    expect(liveTools.map((t) => t.url)).toContain("/free-fire-stylish-name");
    expect(liveTools.map((t) => t.url)).toContain("/clan-name-generator");
    expect(liveTools.map((t) => t.url)).toContain("/morse-code-translator");
    expect(liveTools.map((t) => t.url)).toContain("/text-repeater");

    // All 36 Master Tool Registry tools are now live
    const unbuiltTools = MASTER_TOOL_REGISTRY.filter((t) => !t.isLive);
    expect(unbuiltTools).toHaveLength(0);

    const liveNav = getLiveNavigationItems();
    expect(liveNav.map((n) => n.label)).toEqual([
      "Home",
      "Font Generator",
      "Text Styles",
      "Social Media",
      "Gaming Names",
      "Text Translators",
      "Blog",
    ]);
    expect(IS_BLOG_LIVE).toBe(true);
  });
});

describe("Phase 2–4 Dedicated Tool Configurations, Blog & Assets (PRD Section 10.7, 10.8 & 11.2)", () => {
  it("validates all 20 live style/platform tool pages against Master Tool Registry, TEXT_STYLES, unique SEO fields, and on-disk OG PNGs", () => {
    expect(ALL_STYLE_TOOL_SLUGS).toHaveLength(20);

    const seoTitles = new Set<string>();
    const seoDescriptions = new Set<string>();
    const h1s = new Set<string>();

    for (const slug of ALL_STYLE_TOOL_SLUGS) {
      const config = getStyleToolConfig(slug);
      expect(config).toBe(ALL_STYLE_TOOL_PAGES[slug]);
      expect(config.url).toBe(`/${slug}`);

      // Registered & live in Master Tool Registry
      const registryEntry = getToolByUrl(config.url);
      expect(registryEntry).toBeDefined();
      expect(registryEntry?.isLive).toBe(true);
      expect([2, 3, 4]).toContain(registryEntry?.phase);

      // Unique titles, descriptions, and H1s
      seoTitles.add(config.seoTitle);
      seoDescriptions.add(config.seoDescription);
      h1s.add(config.h1);

      // Every curated styleId resolves in the single central TEXT_STYLES registry
      expect(config.styleIds.length).toBeGreaterThanOrEqual(4);
      for (const styleId of config.styleIds) {
        const style = getStyleById(styleId);
        expect(style, `Missing style "${styleId}" in ${slug}`).toBeDefined();
      }

      // Every related tool link points to a distinct LIVE route
      expect(config.relatedToolUrls.length).toBeGreaterThanOrEqual(4);
      for (const relatedUrl of config.relatedToolUrls) {
        expect(relatedUrl).not.toBe(config.url);
        const related = getToolByUrl(relatedUrl);
        expect(related?.isLive, `Related link "${relatedUrl}" must be live`).toBe(
          true,
        );
      }

      // Substantial original content & FAQs
      expect(config.examplePhrases.length).toBeGreaterThanOrEqual(3);
      expect(config.howItWorks.length).toBeGreaterThanOrEqual(2);
      expect(config.howToUse.length).toBeGreaterThanOrEqual(3);
      expect(config.useCases.length).toBeGreaterThanOrEqual(3);
      expect(config.compatibility.length).toBeGreaterThanOrEqual(2);
      expect(config.limitations.length).toBeGreaterThanOrEqual(2);
      expect(config.faqs.length).toBeGreaterThanOrEqual(3);

      // Dedicated Open Graph PNG exists on disk under /public/og/
      const ogDiskPath = path.join(process.cwd(), "public", config.ogImage);
      expect(
        fs.existsSync(ogDiskPath),
        `Missing OG image on disk: ${ogDiskPath}`,
      ).toBe(true);

      // Metadata helper uses canonical path & dedicated OG image
      const metadata = buildToolMetadata(slug);
      expect(metadata.title).toBe(config.seoTitle);
      expect(metadata.alternates?.canonical).toBe(buildCanonicalUrl(config.url));
    }

    expect(seoTitles.size).toBe(20);
    expect(seoDescriptions.size).toBe(20);
    expect(h1s.size).toBe(20);
  });

  it("validates all 6 published Phase 3–6 blog articles, their OG PNGs, and related live tool links", () => {
    const posts = getAllBlogPosts();
    expect(posts).toHaveLength(6);

    for (const post of posts) {
      expect(post.title.length).toBeGreaterThan(20);
      expect(post.description.length).toBeGreaterThan(50);
      expect(post.sections.length).toBeGreaterThanOrEqual(3);
      expect(post.ogImage).toBeTruthy();

      if (post.ogImage) {
        const ogDiskPath = path.join(process.cwd(), "public", post.ogImage);
        expect(fs.existsSync(ogDiskPath), `Missing blog OG: ${ogDiskPath}`).toBe(
          true,
        );
      }

      for (const toolUrl of post.relatedToolUrls) {
        expect(getToolByUrl(toolUrl)?.isLive).toBe(true);
      }
    }
  });

  it("generates an accurate sitemap containing all live routes, static pages, and published blog posts", async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    const posts = getAllBlogPosts();

    expect(entries).toHaveLength(
      getLiveTools().length + LIVE_STATIC_PAGES.length + 1 + posts.length + 1, // + /tools
    );
    expect(urls).toContain(buildCanonicalUrl("/"));
    expect(urls).toContain(buildCanonicalUrl("/fancy-text-generator"));
    expect(urls).toContain(buildCanonicalUrl("/cursive-font-generator"));
    expect(urls).toContain(buildCanonicalUrl("/small-caps-generator"));
    expect(urls).toContain(buildCanonicalUrl("/tiktok-fonts"));
    expect(urls).toContain(buildCanonicalUrl("/free-fire-stylish-name"));
    expect(urls).toContain(buildCanonicalUrl("/clan-name-generator"));
    expect(urls).toContain(buildCanonicalUrl("/tools"));
    expect(urls).not.toContain(buildCanonicalUrl("/create-translator"));
    expect(urls).not.toContain(buildCanonicalUrl("/translators"));
    expect(urls).toContain(buildCanonicalUrl("/morse-code-translator"));
    expect(urls).toContain(buildCanonicalUrl("/binary-text-converter"));
    expect(urls).toContain(buildCanonicalUrl("/text-repeater"));
    expect(urls).toContain(buildCanonicalUrl("/custom-style-builder"));
    expect(urls).toContain(buildCanonicalUrl("/urdu-stylish-text"));
    expect(urls).toContain(buildCanonicalUrl("/bio-builder"));
    expect(urls).not.toContain(buildCanonicalUrl("/social-bio-previewer"));
    expect(urls).toContain(buildCanonicalUrl("/blog"));
    expect(urls).toContain(buildCanonicalUrl("/blog/free-fire-stylish-name-guide"));
    expect(urls).toContain(buildCanonicalUrl("/privacy-policy"));
  });
});

describe("Central Brand Config & SEO Helpers (PRD Section 11)", () => {
  it("normalizes canonical URLs cleanly without double slashes", () => {
    expect(buildCanonicalUrl("/")).toBe(`${BRAND_CONFIG.siteUrl}/`);
    expect(buildCanonicalUrl("/cursive-font-generator/")).toBe(
      `${BRAND_CONFIG.siteUrl}/cursive-font-generator`,
    );
  });

  it("escapes HTML/script breakout characters inside JSON-LD", () => {
    const dangerous = { text: "</script><script>alert('xss')</script>&" };
    const serialized = safeJsonLdStringify(dangerous);
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script\\u003e");
    expect(serialized).toContain("\\u0026");
  });

  it("produces honest Schema.org objects without fabricated ratings or unbuilt SearchAction", () => {
    const org = buildOrganizationSchema();
    const site = buildWebSiteSchema();
    const app = buildWebApplicationSchema({
      name: "Fancy Text Generator",
      description: "Test description",
      path: "/",
    });
    const faq = buildFaqSchema([{ question: "Q1?", answer: "A1." }]);
    const breadcrumbs = buildBreadcrumbSchema([
      { label: "Home", href: "/" },
      { label: "Cursive Font Generator", href: "/cursive-font-generator" },
    ]);
    const article = buildArticleSchema({
      headline: "How Unicode Fonts Work",
      description: "Plain-English guide to Unicode fancy text.",
      path: "/blog/how-unicode-fonts-work",
      datePublished: "2026-04-01",
    });

    expect(org["@type"]).toBe("Organization");
    expect(site["@type"]).toBe("WebSite");
    expect("potentialAction" in site).toBe(false);
    expect(app["@type"]).toBe("WebApplication");
    expect("aggregateRating" in app).toBe(false);
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity).toHaveLength(1);
    expect(breadcrumbs["@type"]).toBe("BreadcrumbList");
    expect(breadcrumbs.itemListElement).toHaveLength(2);
    expect(breadcrumbs.itemListElement[0]?.position).toBe(1);
    expect(breadcrumbs.itemListElement[1]?.item).toBe(
      buildCanonicalUrl("/cursive-font-generator"),
    );
    expect(article["@type"]).toBe("Article");
    expect(article.mainEntityOfPage).toBe(
      buildCanonicalUrl("/blog/how-unicode-fonts-work"),
    );
  });
});

describe("Resilient Clipboard & Storage Fallbacks (Failure Edge Cases)", () => {
  it("handles missing window/clipboard gracefully without throwing", async () => {
    const copyRes = await copyTextToClipboard("hello");
    expect(copyRes.ok).toBe(false);
    expect(copyRes.method).toBe("unsupported");

    const pasteRes = await readTextFromClipboard();
    expect(pasteRes.ok).toBe(false);
    expect(pasteRes.errorMessage).toContain("Ctrl+V");
  });

  it("handles blocked localStorage (private browsing SecurityError) without throwing", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("SecurityError: storage blocked");
        },
        setItem: () => {
          throw new Error("QuotaExceededError");
        },
        removeItem: () => {
          throw new Error("SecurityError");
        },
      },
    });

    expect(isLocalStorageAvailable()).toBe(false);
    expect(safeGetStorageItem("favorites")).toBeNull();
    expect(safeSetStorageItem("favorites", "[]")).toBe(false);
    expect(safeRemoveStorageItem("favorites")).toBe(false);
  });
});

describe("Privacy-Safe Analytics Events (PRD v1.3 Section 15)", () => {
  it("dispatches generate_clicked via gtag while stripping any forbidden user-text parameters", () => {
    const gtagMock = vi.fn();
    vi.stubGlobal("window", { gtag: gtagMock });

    const sent = trackAnalyticsEvent("generate_clicked", {
      trigger: "button",
      input_length_bucket: getInputLengthBucket(18),
      text: "SECRET USER TEXT",
      output: "𝐒𝐄𝐂𝐑𝐄𝐓",
    });

    expect(sent).toBe(true);
    expect(gtagMock).toHaveBeenCalledTimes(1);
    expect(gtagMock).toHaveBeenCalledWith("event", "generate_clicked", {
      trigger: "button",
      input_length_bucket: "short",
    });

    const sanitized = sanitizeAnalyticsParams({
      category: "bold",
      input: "private",
      query: "private",
    });
    expect(sanitized).toEqual({ category: "bold" });
    expect(getInputLengthBucket(10)).toBe("short");
    expect(getInputLengthBucket(80)).toBe("medium");
    expect(getInputLengthBucket(400)).toBe("long");
  });

  it("fails silently when analytics is unavailable or blocked", () => {
    vi.stubGlobal("window", {
      gtag: () => {
        throw new Error("Blocked by privacy extension");
      },
    });
    expect(trackAnalyticsEvent("generate_clicked", { trigger: "enter" })).toBe(
      false,
    );

    vi.stubGlobal("window", {});
    expect(trackAnalyticsEvent("generate_clicked", { trigger: "button" })).toBe(
      false,
    );
  });
});

describe("MVP User Preferences Persistence (PRD v1.6 — Favorites, Font Size & View Mode)", () => {
  it("clamps preview font sizes safely between 14px and 28px", () => {
    expect(clampPreviewFontSize(8)).toBe(MIN_PREVIEW_FONT_SIZE);
    expect(clampPreviewFontSize(40)).toBe(MAX_PREVIEW_FONT_SIZE);
    expect(clampPreviewFontSize(22)).toBe(22);
    expect(clampPreviewFontSize(Number.NaN)).toBe(DEFAULT_PREVIEW_FONT_SIZE);
  });

  it("saves and restores valid favorites, font size, and view mode while ignoring corrupted/unknown data", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, val: string) => store.set(key, val),
        removeItem: (key: string) => store.delete(key),
      },
    });

    expect(loadFavoriteStyleIds()).toEqual([]);
    expect(loadPreviewFontSize()).toBe(DEFAULT_PREVIEW_FONT_SIZE);
    expect(loadViewMode()).toBe(DEFAULT_VIEW_MODE);

    saveFavoriteStyleIds(["bold", "script"]);
    savePreviewFontSize(24);
    saveViewMode("list");

    expect(loadFavoriteStyleIds()).toEqual(["bold", "script"]);
    expect(loadPreviewFontSize()).toBe(24);
    expect(loadViewMode()).toBe("list");

    // Corrupted JSON or unknown style IDs are filtered out safely
    store.set(FAVORITES_STORAGE_KEY, '["bold", "unknown-id", 123, "bold"]');
    expect(loadFavoriteStyleIds()).toEqual(["bold"]);

    store.set(FONT_SIZE_STORAGE_KEY, "999");
    expect(loadPreviewFontSize()).toBe(MAX_PREVIEW_FONT_SIZE);

    store.set(VIEW_MODE_STORAGE_KEY, "invalid-mode");
    expect(loadViewMode()).toBe(DEFAULT_VIEW_MODE);
  });

  it("falls back safely when localStorage throws SecurityError", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("SecurityError");
        },
        setItem: () => {
          throw new Error("SecurityError");
        },
        removeItem: () => {
          throw new Error("SecurityError");
        },
      },
    });

    expect(loadFavoriteStyleIds()).toEqual([]);
    expect(loadRecentInputs()).toEqual([]);
    expect(loadPreviewFontSize()).toBe(DEFAULT_PREVIEW_FONT_SIZE);
    expect(loadViewMode()).toBe(DEFAULT_VIEW_MODE);
    expect(saveFavoriteStyleIds(["bold"])).toBe(false);
    expect(recordRecentInput("Test")).toBe(false);
    expect(savePreviewFontSize(22)).toBe(false);
    expect(saveViewMode("list")).toBe(false);
  });

  it("records, deduplicates, caps, and clears Recent History cleanly in localStorage", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, val: string) => store.set(key, val),
        removeItem: (key: string) => store.delete(key),
      },
    });

    for (let i = 1; i <= 8; i += 1) {
      recordRecentInput(`Entry ${i}`);
    }
    const recent = loadRecentInputs();
    expect(recent).toHaveLength(MAX_RECENT_HISTORY_ITEMS);
    expect(recent[0]).toBe("Entry 8");

    // Re-recording an older item moves it to the top without duplicating
    recordRecentInput("Entry 4");
    expect(loadRecentInputs()[0]).toBe("Entry 4");
    expect(
      loadRecentInputs().filter((entry) => entry === "Entry 4"),
    ).toHaveLength(1);

    clearRecentInputs();
    expect(loadRecentInputs()).toEqual([]);
  });

  it("tracks Recently Copied style IDs latest-first without duplicates, validates IDs, and survives blocked storage", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, val: string) => store.set(key, val),
        removeItem: (key: string) => store.delete(key),
      },
    });

    expect(loadRecentlyCopiedStyleIds()).toEqual([]);
    expect(recordRecentlyCopiedStyle("nonexistent-id")).toBe(false);

    expect(recordRecentlyCopiedStyle("bold")).toBe(true);
    expect(recordRecentlyCopiedStyle("script")).toBe(true);
    expect(recordRecentlyCopiedStyle("gothic")).toBe(true);
    expect(loadRecentlyCopiedStyleIds()).toEqual(["gothic", "script", "bold"]);

    // Re-copying moves style to front without duplicates
    expect(recordRecentlyCopiedStyle("bold")).toBe(true);
    expect(loadRecentlyCopiedStyleIds()).toEqual(["bold", "gothic", "script"]);

    // Corrupted or unknown entries are filtered cleanly
    store.set(
      RECENTLY_COPIED_STORAGE_KEY,
      '["bold", "unknown", 42, "bold", "bubble"]',
    );
    expect(loadRecentlyCopiedStyleIds()).toEqual(["bold", "bubble"]);
    expect(MAX_RECENTLY_COPIED_STYLES).toBeGreaterThanOrEqual(10);

    clearRecentlyCopiedStyles();
    expect(loadRecentlyCopiedStyleIds()).toEqual([]);
  });
});

describe("Local Client-Side Search Index & LingoJam Brand Config (PRD v1.7)", () => {
  it("uses approved LingoJam.online brand metadata and searches only live tools + styles", () => {
    expect(BRAND_CONFIG.name).toBe("LingoJam");
    expect(BRAND_CONFIG.siteUrl).toBe("https://lingojam.online");
    expect(BRAND_CONFIG.contactEmail).toBe("hello@lingojam.online");

    const cursiveRes = searchLocalCatalog("cursive");
    expect(cursiveRes.tools.some((t) => t.href === "/cursive-font-generator")).toBe(
      true,
    );
    expect(cursiveRes.styles.some((s) => s.id === "script")).toBe(true);

    const zalgoRes = searchLocalCatalog("zalgo");
    expect(zalgoRes.styles.some((s) => s.id === "zalgo")).toBe(true);

    // Phase 4 & Phase 5 tools are now live in the local search index
    const ffRes = searchLocalCatalog("free fire");
    expect(ffRes.tools.some((t) => t.href === "/free-fire-stylish-name")).toBe(
      true,
    );

    const morseRes = searchLocalCatalog("morse code");
    expect(morseRes.tools.some((t) => t.href === "/morse-code-translator")).toBe(
      true,
    );

    const noMatch = searchLocalCatalog("zzzz-nonexistent-query");
    expect(noMatch.tools).toHaveLength(0);
    expect(noMatch.styles).toHaveLength(0);
  });

  it("builds safe Share URLs (WhatsApp, X, Telegram, direct share link) and applies Quick Decorators cleanly", () => {
    const shareLink = buildShareStyleUrl({
      origin: "https://lingojam.online",
      toolPath: "/fancy-text-generator",
      inputText: "Ali 2026",
      styleId: "bold",
      decoratorId: "wings",
    });
    expect(shareLink).toBe(
      "https://lingojam.online/fancy-text-generator?text=Ali+2026&style=bold&decor=wings#results-anchor",
    );

    expect(buildWhatsAppShareUrl("𝐀𝐥𝐢")).toBe(
      "https://wa.me/?text=%F0%9D%90%80%F0%9D%90%A5%F0%9D%90%A2",
    );
    expect(buildTwitterShareUrl("𝐀𝐥𝐢")).toContain(
      "https://twitter.com/intent/tweet?text=",
    );
    expect(buildTelegramShareUrl("𝐀𝐥𝐢", shareLink)).toContain(
      "https://t.me/share/url?url=",
    );

    expect(QUICK_DECORATORS.length).toBeGreaterThanOrEqual(6);
    expect(applyQuickDecorator("𝐀𝐥𝐢", "none")).toBe("𝐀𝐥𝐢");
    expect(applyQuickDecorator("𝐀𝐥𝐢", "wings")).toBe("꧁ 𝐀𝐥𝐢 ꧂");
    expect(applyQuickDecorator("𝐀𝐥𝐢", "sparkles")).toBe("✨ 𝐀𝐥𝐢 ✨");
    expect(applyQuickDecorator("", "wings")).toBe("");
  });

  it("normalizes fancy Unicode back to plain text, applies text case helpers, checks platform limits, and mixes word styles", () => {
    // Fancy Unicode -> Normal Plain Text Cleaner
    expect(normalizeFancyUnicodeToPlain("𝐇𝐞𝐥𝐥𝐨 𝒞𝓊𝓇𝓈𝒾𝓋ℯ 𝔊𝔬𝔱𝔥𝔦𝔠 2026 🔥")).toBe(
      "Hello Cursive Gothic 2026 🔥",
    );
    expect(normalizeFancyUnicodeToPlain("H\u0332i\u0332 سلام")).toBe("Hi سلام");
    expect(normalizeFancyUnicodeToPlain("Ⓗⓘ")).toBe("Hi");

    // Case & cleanup helpers
    expect(applyTextCaseTransform("hello world", "upper")).toBe("HELLO WORLD");
    expect(applyTextCaseTransform("HELLO WORLD", "lower")).toBe("hello world");
    expect(applyTextCaseTransform("hElLo wOrLd", "title")).toBe("Hello World");
    expect(applyTextCaseTransform("hello", "alternating")).toBe("hElLo");
    expect(applyTextCaseTransform("  hello   world  ", "trim")).toBe(
      "hello world",
    );
    expect(applyTextCaseTransform("𝐇𝐞𝐥𝐥𝐨", "clean-fancy")).toBe("Hello");

    // Platform character limits
    const shortLimits = evaluatePlatformLimits("Ali Pro");
    expect(shortLimits.every((item) => item.fits)).toBe(true);
    const longLimits = evaluatePlatformLimits("A".repeat(90));
    expect(longLimits.find((l) => l.id === "instagram")?.fits).toBe(true);
    expect(longLimits.find((l) => l.id === "tiktok")?.fits).toBe(false);
    expect(longLimits.find((l) => l.id === "gaming")?.fits).toBe(false);

    // Symbols catalog & Word-by-Word Mixer
    expect(SYMBOL_PICKER_GROUPS.length).toBeGreaterThanOrEqual(6);
    const words = splitInputIntoWords("Ali Creator Studio");
    expect(words).toEqual(["Ali", "Creator", "Studio"]);
    expect(
      composeMixedStyleWords(words, ["bold", "script", "plain"]),
    ).toBe("𝐀𝐥𝐢 𝒞𝓇ℯ𝒶𝓉ℴ𝓇 Studio");
  });
});

