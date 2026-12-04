import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getAllBlogPosts, getBlogPostBySlug } from "@/content/blog/posts";
import {
  applyGoogleConsentMode,
  CONSENT_STORAGE_KEY,
  DEFAULT_DENIED_CONSENT,
  loadSavedConsent,
  resetConsentCacheForTesting,
  saveConsentPreferences,
} from "@/lib/utils/consent";
import {
  DEFAULT_THEME,
  getThemeSnapshot,
  loadStoredTheme,
  resetThemeCacheForTesting,
  setThemeMode,
  THEME_INIT_INLINE_SCRIPT,
  THEME_STORAGE_KEY,
  toggleThemeMode,
} from "@/lib/utils/theme";

afterEach(() => {
  vi.unstubAllGlobals();
  resetThemeCacheForTesting();
  resetConsentCacheForTesting();
});

describe("Phase 6 Light/Dark Theme Persistence (PRD Section 16.2 & Phase 6)", () => {
  it("defaults to light mode, toggles cleanly to dark and back, and persists in localStorage", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
    });

    expect(DEFAULT_THEME).toBe("light");
    expect(loadStoredTheme()).toBe("light");
    expect(getThemeSnapshot()).toBe("light");

    expect(toggleThemeMode()).toBe("dark");
    expect(store.get(THEME_STORAGE_KEY)).toBe("dark");
    expect(loadStoredTheme()).toBe("dark");

    expect(setThemeMode("light")).toBe(true);
    expect(store.get(THEME_STORAGE_KEY)).toBe("light");
    expect(THEME_INIT_INLINE_SCRIPT).toContain(THEME_STORAGE_KEY);
  });

  it("falls back cleanly to in-memory toggle when localStorage throws SecurityError", () => {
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

    expect(loadStoredTheme()).toBe("light");
    expect(setThemeMode("dark")).toBe(false);
    expect(getThemeSnapshot()).toBe("dark");
  });
});

describe("Phase 6 Google Consent Mode v2 & Privacy Controls (PRD Section 13.2 & 14.3)", () => {
  it("defaults to denied non-essential storage and dispatches Consent Mode v2 signals via gtag or dataLayer", () => {
    const gtagMock = vi.fn();
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      gtag: gtagMock,
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
    });

    expect(DEFAULT_DENIED_CONSENT.analyticsStorage).toBe("denied");
    expect(DEFAULT_DENIED_CONSENT.adStorage).toBe("denied");
    expect(loadSavedConsent()).toBeNull();

    expect(applyGoogleConsentMode(DEFAULT_DENIED_CONSENT, "default")).toBe(true);
    expect(gtagMock).toHaveBeenCalledWith("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });

    const res = saveConsentPreferences({
      analyticsStorage: "granted",
      adStorage: "denied",
      adUserData: "denied",
      adPersonalization: "denied",
    });
    expect(res.saved).toBe(true);
    expect(gtagMock).toHaveBeenCalledWith("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });

    const restored = loadSavedConsent();
    expect(restored?.analyticsStorage).toBe("granted");
    expect(restored?.adStorage).toBe("denied");

    // Corrupted JSON is safely ignored
    store.set(CONSENT_STORAGE_KEY, "{broken-json");
    expect(loadSavedConsent()).toBeNull();
  });

  it("pushes Consent Mode v2 signals to window.dataLayer when gtag is not yet loaded", () => {
    const dataLayer: unknown[] = [];
    vi.stubGlobal("window", { dataLayer });

    expect(applyGoogleConsentMode(DEFAULT_DENIED_CONSENT, "default")).toBe(true);
    expect(dataLayer).toHaveLength(1);
    expect(dataLayer[0]).toEqual([
      "consent",
      "default",
      {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      },
    ]);
  });
});

describe("Phase 6 Complete Blog Catalog (All 6 PRD Section 10.7 Guides)", () => {
  it("publishes all 6 English blog guides including /blog/urdu-stylish-names with on-disk OG PNGs", () => {
    const posts = getAllBlogPosts();
    expect(posts).toHaveLength(6);

    const urduGuide = getBlogPostBySlug("urdu-stylish-names");
    expect(urduGuide).toBeDefined();
    expect(urduGuide?.title).toContain("Urdu");
    expect(urduGuide?.ogImage).toBe("/og/blog-urdu-stylish-names.png");

    if (urduGuide?.ogImage) {
      const ogDiskPath = path.join(process.cwd(), "public", urduGuide.ogImage);
      expect(fs.existsSync(ogDiskPath)).toBe(true);
    }
  });
});

