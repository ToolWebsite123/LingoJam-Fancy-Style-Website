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
import { copyTextToClipboard, readTextFromClipboard } from "@/lib/utils/clipboard";
import {
  clampPreviewFontSize,
  clearRecentInputs,
  DEFAULT_PREVIEW_FONT_SIZE,
  DEFAULT_VIEW_MODE,
  FAVORITES_STORAGE_KEY,
  FONT_SIZE_STORAGE_KEY,
  loadFavoriteStyleIds,
  loadPreviewFontSize,
  loadRecentInputs,
  loadViewMode,
  MAX_PREVIEW_FONT_SIZE,
  MAX_RECENT_HISTORY_ITEMS,
  MIN_PREVIEW_FONT_SIZE,
  recordRecentInput,
  resetPreferencesCacheForTesting,
  saveFavoriteStyleIds,
  savePreviewFontSize,
  saveViewMode,
  VIEW_MODE_STORAGE_KEY,
} from "@/lib/utils/preferences";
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
  it("contains all 36 canonical tools with unique root-level URLs and unique IDs", () => {
    expect(MASTER_TOOL_REGISTRY.length).toBe(36);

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
    // /fancy-text-generator must NEVER be a published registry route (301 redirect only)
    expect(urls.has("/fancy-text-generator")).toBe(false);
  });

  it("exposes all 18 live Phase 2 + Phase 3 routes & Blog while hiding unbuilt Phase 4-5 sections", () => {
    const liveTools = getLiveTools();
    expect(liveTools.map((t) => t.url)).toEqual([
      "/",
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
      "/small-caps-generator",
      "/zalgo-text-generator",
      "/glitch-text-generator",
      "/vaporwave-text-generator",
      "/monospace-font-generator",
      "/mirror-text-generator",
      "/decorated-text-generator",
    ]);

    // Phase 4 and Phase 5 tools must remain inactive until their phases ship
    const unbuiltTools = MASTER_TOOL_REGISTRY.filter((t) => t.phase > 3);
    expect(unbuiltTools.length).toBe(18);
    expect(unbuiltTools.every((t) => !t.isLive)).toBe(true);

    const liveNav = getLiveNavigationItems();
    expect(liveNav.map((n) => n.label)).toEqual([
      "Home",
      "Font Generator",
      "Text Styles",
      "Social Media",
      "Blog",
    ]);
    // Unbuilt Phase 4-5 sections must remain hidden until their pages are live
    const labels = liveNav.map((n) => n.label);
    expect(labels).not.toContain("Gaming Names");
    expect(labels).not.toContain("Text Translators");
    expect(IS_BLOG_LIVE).toBe(true);
  });
});

describe("Phase 2 + Phase 3 Dedicated Tool Configurations, Blog & Assets (PRD Section 10.7, 10.8 & 11.2)", () => {
  it("validates all 17 live style/platform tool pages against Master Tool Registry, TEXT_STYLES, unique SEO fields, and on-disk OG PNGs", () => {
    expect(ALL_STYLE_TOOL_SLUGS).toHaveLength(17);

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
      expect([2, 3]).toContain(registryEntry?.phase);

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

    expect(seoTitles.size).toBe(17);
    expect(seoDescriptions.size).toBe(17);
    expect(h1s.size).toBe(17);
  });

  it("validates the first 3 published Phase 3 blog articles, their OG PNGs, and related live tool links", () => {
    const posts = getAllBlogPosts();
    expect(posts).toHaveLength(3);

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

  it("generates an accurate sitemap containing live Phase 2 + Phase 3 tools, static pages, and published blog posts (no Phase 4-5 URLs)", () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);
    const posts = getAllBlogPosts();

    expect(entries).toHaveLength(
      getLiveTools().length + LIVE_STATIC_PAGES.length + 1 + posts.length,
    );
    expect(urls).toContain(buildCanonicalUrl("/"));
    expect(urls).toContain(buildCanonicalUrl("/cursive-font-generator"));
    expect(urls).toContain(buildCanonicalUrl("/small-caps-generator"));
    expect(urls).toContain(buildCanonicalUrl("/zalgo-text-generator"));
    expect(urls).toContain(buildCanonicalUrl("/decorated-text-generator"));
    expect(urls).toContain(buildCanonicalUrl("/instagram-fonts"));
    expect(urls).toContain(buildCanonicalUrl("/discord-fonts"));
    expect(urls).toContain(buildCanonicalUrl("/blog"));
    expect(urls).toContain(buildCanonicalUrl("/blog/best-instagram-bio-fonts"));
    expect(urls).toContain(buildCanonicalUrl("/blog/how-unicode-fancy-text-works"));
    expect(urls).toContain(buildCanonicalUrl("/blog/why-fancy-text-shows-as-boxes"));
    expect(urls).toContain(buildCanonicalUrl("/privacy-policy"));
    expect(urls).toContain(buildCanonicalUrl("/accessibility"));

    expect(urls).not.toContain(buildCanonicalUrl("/fancy-text-generator"));
    expect(urls).not.toContain(buildCanonicalUrl("/free-fire-stylish-name"));
    expect(urls).not.toContain(buildCanonicalUrl("/morse-code-translator"));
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

    // Unbuilt Phase 4-5 tools must NEVER appear in live search results
    const unbuiltRes = searchLocalCatalog("free fire");
    expect(unbuiltRes.tools).toHaveLength(0);

    const noMatch = searchLocalCatalog("zzzz-nonexistent-query");
    expect(noMatch.tools).toHaveLength(0);
    expect(noMatch.styles).toHaveLength(0);
  });
});

