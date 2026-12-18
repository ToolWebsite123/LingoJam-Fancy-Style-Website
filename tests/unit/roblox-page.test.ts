import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getGamingPageConfig } from "@/content/tools/phase4-gaming";
import { ROBLOX_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  checkUsername,
  countRb,
  fitsRbDisplay,
  generateUsernames,
  generatedDisplayPresets,
  RB_MODES,
  RB_SYMBOLS,
  ROBLOX_FILTER_GROUPS,
  ROBLOX_STYLE_IDS,
  sanitizeUsername,
} from "@/lib/roblox/roblox";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { countUnicodeCharacters } from "@/lib/unicode/limits";

describe("roblox username generator page", () => {
  it("144 curated display styles in 6 groups of 24, registry unchanged, unique outputs", () => {
    expect(ROBLOX_STYLE_IDS).toHaveLength(144);
    expect(new Set(ROBLOX_STYLE_IDS).size).toBe(144);
    for (const id of ROBLOX_STYLE_IDS) expect(getStyleById(id), id).toBeDefined();
    expect(TEXT_STYLES.length).toBe(1759);
    const groups = ROBLOX_FILTER_GROUPS.filter((g) => g.id !== "all" && g.id !== "safe");
    expect(groups.map((g) => g.id)).toEqual(["pro", "gothic", "bold", "cute", "aesthetic", "framed"]);
    for (const group of groups) expect(group.styleIds, group.id).toHaveLength(24);
    const config = getGamingPageConfig("roblox-username-generator");
    expect(config.seoTitle).toBe("Roblox Username Generator: Rare Roblox Font Generator Text");
    for (const sample of ["Shadow Blox", "Hello World 2026", "Hi BHRZ egho 019!"]) {
      const outputs = ROBLOX_STYLE_IDS.map((id) => getStyleById(id)!.transform(sample));
      expect(new Set(outputs).size, sample).toBe(144);
    }
  });

  it("safe set 12 honest; enclosed/zalgo/regional/upside-down risky", () => {
    const safe = ROBLOX_FILTER_GROUPS.find((g) => g.id === "safe")!;
    expect(safe.styleIds).toHaveLength(12);
    for (const id of safe.styleIds) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
    }
    for (const id of ["squared", "negative-circle", "negative-squared", "regional-indicator", "zalgo", "upside-down"]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
    }
  });

  it("modes Username/Display20/Bio1000/Group with dual counting", () => {
    expect(RB_MODES.map((m) => [m.id, m.limit])).toEqual([
      ["username", 20],
      ["display", 20],
      ["bio", 1000],
      ["group", 50],
    ]);
    const styled = getStyleById("bold-sans")!.transform("ShadowBlox1234567890"); // 20 math chars
    const count = countRb(styled, 20);
    expect(count.visible).toBe(20);
    expect(count.utf16).toBe(40);
    expect(count.fitsVisible).toBe(true);
    expect(count.fitsUtf16).toBe(false);
    expect(fitsRbDisplay("『Shadow Blox』")).toBe(true);
    expect(fitsRbDisplay("Shadow Blox Legend 12345")).toBe(false);
  });

  it("username checker gives specific errors", () => {
    expect(checkUsername("ShadowBlox123")).toEqual({ valid: true, errors: [] });
    expect(checkUsername("@Shadow_Blox").valid).toBe(true);
    expect(checkUsername("ab").errors.join(" ")).toContain("Too short");
    expect(checkUsername("a".repeat(21)).errors.join(" ")).toContain("Too long");
    expect(checkUsername("Shadow Blox").errors.join(" ")).toContain("Spaces are not allowed");
    expect(checkUsername("𝗦𝗵𝗮𝗱𝗼𝘄").errors.join(" ")).toContain("Only plain letters");
    expect(checkUsername("a_b_c").errors.join(" ")).toContain("Only one underscore");
    expect(checkUsername("_Shadow").errors.join(" ")).toContain("cannot start with an underscore");
    expect(checkUsername("Shadow_").errors.join(" ")).toContain("cannot end with an underscore");
    expect(checkUsername("12345").errors.join(" ")).toContain("only numbers");
    expect(checkUsername("").errors.join(" ")).toContain("empty");
  });

  it("sanitize strips fancy/symbols to a plain candidate", () => {
    expect(sanitizeUsername("Shadow Blox!")).toBe("ShadowBlox");
    expect(sanitizeUsername("__a__b__")).toBe("a_b");
    expect(sanitizeUsername("Café")).toBe("Cafe");
  });

  it("generator: 30 valid ideas per vibe/length, toggles respected", () => {
    for (const vibe of ["cool", "cute", "dark", "aesthetic", "gaming", "minimal"] as const) {
      for (const length of ["short", "medium", "long"] as const) {
        const ideas = generateUsernames({
          keyword: "Shadow",
          vibe,
          length,
          numbers: true,
          underscore: true,
          seed: 42,
        });
        expect(ideas, `${vibe}/${length}`).toHaveLength(30);
        expect(new Set(ideas).size).toBe(30);
        for (const idea of ideas) {
          expect(checkUsername(idea).valid, idea).toBe(true);
          const [min, max] = length === "short" ? [3, 8] : length === "medium" ? [9, 14] : [15, 20];
          expect(idea.length, idea).toBeGreaterThanOrEqual(min);
          expect(idea.length, idea).toBeLessThanOrEqual(max);
        }
      }
    }
    const noNumbers = generateUsernames({
      keyword: "Nova",
      vibe: "cool",
      length: "medium",
      numbers: false,
      underscore: false,
      seed: 7,
    });
    for (const idea of noNumbers) {
      expect(idea).not.toMatch(/\d/);
      expect(idea).not.toContain("_");
    }
    // Deterministic for same seed, different after shuffle seed
    const a = generateUsernames({ keyword: "Shadow", vibe: "dark", length: "medium", numbers: true, underscore: false, seed: 1 });
    const b = generateUsernames({ keyword: "Shadow", vibe: "dark", length: "medium", numbers: true, underscore: false, seed: 1 });
    expect(a).toEqual(b);
  });

  it("symbol picker cost/risk and display presets fit 20", () => {
    for (const item of RB_SYMBOLS) {
      expect(countUnicodeCharacters(item.symbol)).toBe(1);
      expect(["lower", "medium", "higher"]).toContain(item.risk);
    }
    expect(RB_SYMBOLS.find((s) => s.symbol === "꧁")!.risk).toBe("higher");
    for (const preset of generatedDisplayPresets("Shadow Blox")) {
      expect(countUnicodeCharacters(preset), preset).toBeLessThanOrEqual(20);
    }
    expect(generatedDisplayPresets("")).toContain("『Shadow Blox』");
  });

  it("24 blocky/gaming image fonts self-hosted in public/fonts/roblox", () => {
    expect(ROBLOX_IMAGE_FONTS).toHaveLength(24);
    for (const font of ROBLOX_IMAGE_FONTS) {
      expect(existsSync(join(process.cwd(), "public", "fonts", "roblox", `${font.slug}.woff2`)), font.slug).toBe(true);
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
  });
});
