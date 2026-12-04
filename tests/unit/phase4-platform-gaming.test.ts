import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  getGamingPageConfig,
  PHASE4_GAMING_SLUGS,
} from "@/content/tools/phase4-gaming";
import {
  COMPATIBILITY_TARGETS,
  evaluateTextCompatibility,
} from "@/lib/compatibility/matrix";
import { getToolByUrl } from "@/lib/constants/tools";
import {
  GAMING_CATEGORIES,
  generateGamingNames,
} from "@/lib/generators/gaming";
import { toBoldSans, toZalgo } from "@/lib/unicode/transforms";

describe("Compatibility Checker Matrix (PRD Section 5.2)", () => {
  it("exposes all 7 required targets separated from the transform engine", () => {
    expect(COMPATIBILITY_TARGETS.map((t) => t.id)).toEqual([
      "android",
      "iphone",
      "windows",
      "discord",
      "instagram",
      "free-fire",
      "pubg-bgmi",
    ]);
  });

  it("classifies empty input as not-verified, plain text as supported, Zalgo on games as potentially-unsupported, and astral styles on games as not-verified", () => {
    const emptyRes = evaluateTextCompatibility("", "instagram");
    expect(emptyRes.status).toBe("not-verified");

    const plainRes = evaluateTextCompatibility("Hello World", "android");
    expect(plainRes.status).toBe("supported");

    const zalgoGame = evaluateTextCompatibility(toZalgo("Shadow"), "free-fire");
    expect(zalgoGame.status).toBe("potentially-unsupported");
    expect(zalgoGame.hasCombiningMarks).toBe(true);

    const boldGame = evaluateTextCompatibility(toBoldSans("Viper"), "pubg-bgmi");
    expect(boldGame.status).toBe("not-verified");
    expect(boldGame.hasAstralGlyphs).toBe(true);

    const longIgBio = evaluateTextCompatibility("A".repeat(160), "instagram");
    expect(longIgBio.status).toBe("partially-supported");
  });
});

describe("Gaming Name Generators & 6 Gaming Landing Pages (PRD Section 7)", () => {
  it("supports all 9 required gaming categories, prefixes, suffixes, symbols, shuffle, and Urdu/Arabic preservation", () => {
    expect(GAMING_CATEGORIES).toHaveLength(9);

    for (const cat of GAMING_CATEGORIES) {
      const generated = generateGamingNames("Shadow", { category: cat.id });
      expect(generated.length).toBeGreaterThanOrEqual(6);
      expect(generated.every((g) => g.category === cat.id)).toBe(true);
    }

    const custom = generateGamingNames("Viper", {
      category: "pro-player",
      prefix: "꧁ ",
      symbol: "⚡",
      suffix: " ꧂",
    });
    expect(custom[0]?.output.startsWith("꧁ ⚡")).toBe(true);
    expect(custom[0]?.output.endsWith("⚡ ꧂")).toBe(true);

    const shuffled = generateGamingNames("Viper", {
      category: "pro-player",
      shuffleOffset: 2,
    });
    expect(shuffled[0]?.id).not.toBe(custom[0]?.id);

    // Preserves Urdu/Arabic text inside decorative symbols
    const urdu = generateGamingNames("سلام", { category: "royal" });
    expect(urdu.every((u) => u.output.includes("سلام"))).toBe(true);

    // Empty returns empty array
    expect(generateGamingNames("   ", { category: "all" })).toEqual([]);
  });

  it("validates all 6 Phase 4 gaming page configs, live registry entries, and on-disk OG PNGs", () => {
    expect(PHASE4_GAMING_SLUGS).toHaveLength(6);

    for (const slug of PHASE4_GAMING_SLUGS) {
      const config = getGamingPageConfig(slug);
      const entry = getToolByUrl(config.url);
      expect(entry?.isLive).toBe(true);
      expect(entry?.phase).toBe(4);
      expect(config.faqs.length).toBeGreaterThanOrEqual(4);

      const ogPath = path.join(process.cwd(), "public", config.ogImage);
      expect(fs.existsSync(ogPath), `Missing gaming OG: ${ogPath}`).toBe(true);
    }
  });
});

