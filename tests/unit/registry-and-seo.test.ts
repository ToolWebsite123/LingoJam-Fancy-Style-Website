import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getInputLengthBucket,
  sanitizeAnalyticsParams,
  trackAnalyticsEvent,
} from "@/lib/analytics/events";
import { BRAND_CONFIG } from "@/lib/config/brand";
import {
  getLiveNavigationItems,
  getLiveTools,
  MASTER_TOOL_REGISTRY,
} from "@/lib/constants/tools";
import { buildCanonicalUrl, safeJsonLdStringify } from "@/lib/seo/metadata";
import {
  buildFaqSchema,
  buildOrganizationSchema,
  buildWebApplicationSchema,
  buildWebSiteSchema,
} from "@/lib/seo/schema";
import { copyTextToClipboard, readTextFromClipboard } from "@/lib/utils/clipboard";
import {
  isLocalStorageAvailable,
  safeGetStorageItem,
  safeRemoveStorageItem,
  safeSetStorageItem,
} from "@/lib/utils/storage";
import {
  DEFAULT_THEME,
  readStoredTheme,
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
} from "@/lib/utils/theme";

afterEach(() => {
  vi.unstubAllGlobals();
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

  it("exposes only live Phase 1 routes in live tools and navigation", () => {
    const liveTools = getLiveTools();
    expect(liveTools.map((t) => t.url)).toEqual(["/"]);

    const liveNav = getLiveNavigationItems();
    expect(liveNav.map((n) => n.href)).toEqual(["/"]);
    // Later-phase sections must remain hidden until their pages are live
    const labels = liveNav.map((n) => n.label);
    expect(labels).not.toContain("Gaming Names");
    expect(labels).not.toContain("Text Translators");
    expect(labels).not.toContain("Blog");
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

    expect(org["@type"]).toBe("Organization");
    expect(site["@type"]).toBe("WebSite");
    expect("potentialAction" in site).toBe(false);
    expect(app["@type"]).toBe("WebApplication");
    expect("aggregateRating" in app).toBe(false);
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity).toHaveLength(1);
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

describe("Theme Mode Helpers (PRD v1.4 — Light Default + Dark Toggle)", () => {
  it("defaults to light mode and falls back safely when localStorage is blocked", () => {
    expect(DEFAULT_THEME).toBe("light");
    expect(THEME_INIT_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_INIT_SCRIPT).toContain("catch");

    // Blocked storage returns default light mode without throwing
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
    expect(readStoredTheme()).toBe("light");

    // Stored "dark" preference resolves cleanly
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => (key === THEME_STORAGE_KEY ? "dark" : null),
      },
    });
    expect(readStoredTheme()).toBe("dark");
  });
});

