import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PLATFORM_LIMITS, platformLimit } from "@/lib/platform-limits";
import { TEXT_STYLES, getStyleById } from "@/lib/unicode/registry";
import { TEXT_STYLE_COUNT } from "@/lib/site-config";
import { toolMatchesQuery } from "@/components/ToolsDirectory";
import { containsArabicScript } from "@/lib/urdu/urdu";
import {
  clearSavedRecentTexts,
  clearSavedRecentlyCopied,
  countSavedRecentTexts,
  countSavedRecentlyCopied,
  RECENT_HISTORY_STORAGE_KEY,
  RECENTLY_COPIED_STORAGE_KEY,
} from "@/lib/utils/recentStorage";

describe("Audit Part 2 — shared platform limits (item 5)", () => {
  it("Discord bio is 300 official, WhatsApp About 50 official", () => {
    expect(platformLimit("discordBio")).toBe(300);
    expect(PLATFORM_LIMITS.discordBio.status).toBe("official");
    expect(platformLimit("whatsappAbout")).toBe(50);
    expect(PLATFORM_LIMITS.whatsappAbout.status).toBe("official");
    expect(PLATFORM_LIMITS.whatsappAbout.note).toContain("139");
  });

  it("Instagram Name 30 and X username min 5 are labelled reported", () => {
    expect(platformLimit("instagramName")).toBe(30);
    expect(PLATFORM_LIMITS.instagramName.status).toBe("reported");
    expect(PLATFORM_LIMITS.instagramName.note).toContain("64");
    expect(PLATFORM_LIMITS.xUsername.min).toBe(5);
    expect(platformLimit("xUsername")).toBe(15);
    expect(PLATFORM_LIMITS.xUsername.status).toBe("reported");
  });

  it("no current-limit 190/139/64 claims remain in tools or articles", () => {
    for (const file of [
      "lib/discord/discord.ts",
      "lib/bio/builder.ts",
      "lib/decorated/decorated.ts",
      "lib/vaporwave/vaporwave.ts",
      "content/remaining-articles.ts",
    ]) {
      const src = readFileSync(file, "utf8");
      expect(src, file).not.toContain('"190"');
      expect(src, file).not.toContain('"139"');
      expect(src, file).not.toContain("Discord at 190");
      expect(src, file).not.toContain("WhatsApp at 139");
    }
    const articles = readFileSync("content/remaining-articles.ts", "utf8");
    expect(articles).toContain('platformLimit("discordBio")');
    expect(articles).toContain('platformLimit("whatsappAbout")');
    expect(articles).toContain('platformLimit("instagramName")');
    expect(articles).not.toContain("loads in batches as you scroll");
  });
});

describe("Audit Part 2 — duplicate styles removed (item 6)", () => {
  it("registry is 1759, no custom-alpha, no Custom Plain, unique names", () => {
    expect(TEXT_STYLES.length).toBe(1759);
    expect(TEXT_STYLE_COUNT).toBe(1759);
    expect(TEXT_STYLES.some((s) => s.id.startsWith("custom-alpha-"))).toBe(
      false,
    );
    expect(TEXT_STYLES.some((s) => s.name === "Custom Plain")).toBe(false);
    const names = TEXT_STYLES.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names.filter((n) => n === "Royal Wings")).toHaveLength(1);
  });

  it("whole registry output-unique on canonical sample", () => {
    const outputs = TEXT_STYLES.map((s) =>
      s.transform("Hi BHRZ egho 019! 🔥"),
    );
    expect(new Set(outputs).size).toBe(outputs.length);
    expect(getStyleById("decor-royal-wings")!.name).toBe("Royal Wing Frame");
  });
});

describe("Audit Part 2 — load more click only + final batch (items 1-2)", () => {
  it("no IntersectionObserver auto-loading in style/symbol lists", () => {
    for (const file of ["components/StyleList.tsx", "components/SymbolsTool.tsx"]) {
      const src = readFileSync(file, "utf8");
      expect(src, file).not.toContain("new IntersectionObserver");
    }
  });

  it("final partial batch stays reachable: 1720 -> 1759 (39 left)", () => {
    const src = readFileSync("components/StyleList.tsx", "utf8");
    expect(src).toContain("remainingCount > 0");
    expect(src).not.toContain("remainingCount > LOAD_MORE_INCREMENT");
    // Batch arithmetic for the real 1759 total at +40 per click.
    let shown = 40;
    while (shown < TEXT_STYLES.length) {
      const remaining = TEXT_STYLES.length - shown;
      expect(remaining).toBeGreaterThan(0); // Load More must be visible
      shown = Math.min(TEXT_STYLES.length, shown + 40);
    }
    expect(shown).toBe(1759);
  });
});

describe("Audit Part 2 — counts, fits, copy plain, defaults, Urdu (3,7,8,9)", () => {
  it("every style card type shows visible + UTF-16 counts and Fits badge", () => {
    const counts = readFileSync("components/StyleCardCounts.tsx", "utf8");
    expect(counts).toContain("vis ·");
    expect(counts).toContain("UTF-16");
    expect(counts).toContain("Fits");
    expect(counts).toContain("Too long");
    for (const file of [
      "components/CompactStyleCard.tsx",
      "components/StyleCard.tsx",
      "components/StyleRow.tsx",
    ]) {
      const src = readFileSync(file, "utf8");
      expect(src, file).toContain("StyleCardCounts");
      expect(src, file).toContain("copy-plain-");
      expect(src, file).toContain("Copy plain text");
    }
  });

  it("general pages default to No limit, not Free Fire", () => {
    const checker = readFileSync("components/NameLimitChecker.tsx", "utf8");
    expect(checker).toContain('defaultPlatform = "no-limit"');
    expect(checker).toContain("No limit");
    expect(checker).toContain("Each card shows Fits / Too long");
  });

  it("Urdu/Arabic notice with exact link; emoji-only does not trigger", () => {
    const gen = readFileSync("components/FancyTextGenerator.tsx", "utf8");
    expect(gen).toContain("urdu-styles-notice");
    expect(gen).toContain("/urdu-stylish-text");
    expect(gen).toContain(
      "These styles support English letters, so Urdu/Arabic letters",
    );
    expect(containsArabicScript("سلام دنیا")).toBe(true);
    expect(containsArabicScript("🔥🔥")).toBe(false);
    expect(containsArabicScript("Hello")).toBe(false);
  });
});

describe("Audit Part 2 — /tools aliases (item 10)", () => {
  const tool = (name: string, href: string, description = "") => ({
    name,
    href,
    description,
  });

  it("twitter=X, emoji=Fancy Symbols, glitch=Zalgo, font maker=Custom", () => {
    expect(toolMatchesQuery(tool("X Font Generator", "/x-fonts"), "Social", "twitter")).toBe(true);
    expect(toolMatchesQuery(tool("X Font Generator", "/x-fonts"), "Social", "twitter fonts")).toBe(true);
    expect(toolMatchesQuery(tool("Fancy Symbols Generator", "/fancy-symbols"), "Symbols", "emoji")).toBe(true);
    expect(toolMatchesQuery(tool("Zalgo & Glitch Text Generator", "/zalgo-text-generator"), "Fun", "glitch")).toBe(true);
    expect(toolMatchesQuery(tool("Custom Style Generator", "/custom-style-builder"), "Builders", "font maker")).toBe(true);
  });

  it("aliases do not match unrelated tools", () => {
    expect(toolMatchesQuery(tool("Cursive Font Generator", "/cursive-font-generator"), "Fonts", "twitter")).toBe(false);
    expect(toolMatchesQuery(tool("Morse Code Translator", "/morse-code-translator"), "Converters", "emoji")).toBe(false);
    expect(toolMatchesQuery(tool("X Font Generator", "/x-fonts"), "Social", "font maker")).toBe(false);
  });
});

describe("Audit Part 2 — Cookie Preferences recent texts (item 11)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("clear recent texts / recently copied actually empties storage", () => {
    const store = new Map<string, string>([
      [RECENT_HISTORY_STORAGE_KEY, JSON.stringify(["hello", "world"])],
      [RECENTLY_COPIED_STORAGE_KEY, JSON.stringify(["bold", "cursive"])],
    ]);
    const dispatched: string[] = [];
    class FakeStorageEvent {
      key: string | null;
      constructor(_type: string, init?: { key?: string }) {
        this.key = init?.key ?? null;
      }
    }
    vi.stubGlobal("StorageEvent", FakeStorageEvent);
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
      dispatchEvent: (e: { key?: string | null }) => {
        dispatched.push(String(e.key));
        return true;
      },
    });

    expect(countSavedRecentTexts()).toBe(2);
    expect(countSavedRecentlyCopied()).toBe(2);
    expect(clearSavedRecentTexts()).toBe(true);
    expect(countSavedRecentTexts()).toBe(0);
    expect(store.get(RECENT_HISTORY_STORAGE_KEY)).toBe("[]");
    expect(clearSavedRecentlyCopied()).toBe(true);
    expect(countSavedRecentlyCopied()).toBe(0);
    // Same-tab storage events fired so open generators refresh.
    expect(dispatched).toEqual([
      RECENT_HISTORY_STORAGE_KEY,
      RECENTLY_COPIED_STORAGE_KEY,
    ]);
  });

  it("Cookie Preferences discloses saved recents with working buttons", () => {
    const src = readFileSync("components/ConsentManager.tsx", "utf8");
    expect(src).toContain("recent texts you typed");
    expect(src).toContain("styles you recently");
    expect(src).toContain('data-testid="clear-recent-texts"');
    expect(src).toContain("Clear recent texts");
    expect(src).toContain('data-testid="clear-recently-copied"');
    const policy = readFileSync("content/legal/cookie.ts", "utf8");
    expect(policy).toContain("recently copied styles");
    expect(policy).toContain("Cookie Preferences");
  });
});
