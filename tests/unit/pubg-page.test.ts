import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getGamingPageConfig } from "@/content/tools/phase4-gaming";
import { PUBG_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  countPubg,
  fitsPubgNick,
  generatedPubgPresets,
  INVISIBLE_SPACES,
  PUBG_MODES,
  PUBG_NICK_LIMIT,
  PUBG_NICK_LIMIT_ALT,
  PUBG_PRESET_NICKS,
  PUBG_SYMBOLS,
  trimSuggestion,
} from "@/lib/pubg/pubg";
import { PUBG_FILTER_GROUPS, PUBG_STYLE_IDS } from "@/lib/pubg/pubg";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { countUnicodeCharacters } from "@/lib/unicode/limits";

describe("pubg bgmi stylish name page", () => {
  it("144 curated styles in 6 groups of 24, registry 1795, unique outputs", () => {
    expect(PUBG_STYLE_IDS).toHaveLength(144);
    expect(new Set(PUBG_STYLE_IDS).size).toBe(144);
    for (const id of PUBG_STYLE_IDS) expect(getStyleById(id), id).toBeDefined();
    expect(TEXT_STYLES.length).toBe(1795);
    const groups = PUBG_FILTER_GROUPS.filter((g) => g.id !== "all" && g.id !== "safe");
    expect(groups.map((g) => g.id)).toEqual(["pro", "gothic", "bold", "cute", "aesthetic", "framed"]);
    for (const group of groups) expect(group.styleIds, group.id).toHaveLength(24);
    const config = getGamingPageConfig("pubg-stylish-name");
    expect(config.seoTitle).toBe("PUBG Name Generator: Nickname Style, Symbols, BGMI Name");
    expect(config.seoDescription).toContain("pubg symbols");
    expect(config.relatedToolUrls).toContain("/free-fire-stylish-name");
    for (const sample of ["Shadow OP", "Hello World 2026", "Hi BHRZ egho 019!"]) {
      const outputs = PUBG_STYLE_IDS.map((id) => getStyleById(id)!.transform(sample));
      expect(new Set(outputs).size, sample).toBe(144);
    }
  });

  it("safe set 12 honest; enclosed/zalgo/regional/upside-down risky", () => {
    const safe = PUBG_FILTER_GROUPS.find((g) => g.id === "safe")!;
    expect(safe.styleIds).toHaveLength(12);
    for (const id of safe.styleIds) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
    }
    for (const id of ["squared", "negative-circle", "negative-squared", "regional-indicator", "zalgo", "upside-down"]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
    }
  });

  it("14-char budget (16 alt noted): dual visible/UTF-16 counting", () => {
    expect(PUBG_NICK_LIMIT).toBe(14);
    expect(PUBG_NICK_LIMIT_ALT).toBe(16);
    expect(countPubg("Shadow OP", 14)).toEqual({ visible: 9, utf16: 9, fitsVisible: true, fitsUtf16: true });
    const styled = getStyleById("bold-sans")!.transform("ShadowFox12345"); // 14 math letters
    const count = countPubg(styled, 14);
    expect(count.visible).toBe(14);
    expect(count.utf16).toBe(28);
    expect(count.fitsVisible).toBe(true);
    expect(count.fitsUtf16).toBe(false);
    expect(fitsPubgNick("『SHADOW』OP")).toBe(true);
    expect(fitsPubgNick("Shadow OP Legend 123")).toBe(false);
    expect(PUBG_MODES.map((m) => [m.id, m.limit])).toEqual([
      ["nickname", 14], ["clan", 20], ["clan-tag", 6], ["bio", 50],
    ]);
  });

  it("auto-trim suggestion fits visible 14, drops frames first", () => {
    expect(trimSuggestion("Shadow OP", 14)).toBe("Shadow OP");
    const trimmed = trimSuggestion("꧁꧂ShadowFox1234567꧁꧂", 14);
    expect(countUnicodeCharacters(trimmed)).toBeLessThanOrEqual(14);
    expect(trimmed).toContain("Shadow");
  });

  it("symbol picker cost + invisible spaces both offered", () => {
    const symbols = PUBG_SYMBOLS.map((s) => s.symbol);
    for (const expected of ["『", "』", "亗", "★", "꧁", "꧂"]) expect(symbols).toContain(expected);
    for (const item of PUBG_SYMBOLS) {
      expect(countUnicodeCharacters(item.symbol)).toBe(1);
      expect(["lower", "medium", "higher"]).toContain(item.risk);
    }
    expect(INVISIBLE_SPACES.map((s) => s.char.codePointAt(0))).toEqual([0x3164, 0x00a0]);
  });

  it("preset nicks fit 14 visible; generated presets from input", () => {
    for (const group of PUBG_PRESET_NICKS) {
      for (const name of group.names) expect(countUnicodeCharacters(name), name).toBeLessThanOrEqual(14);
    }
    expect(PUBG_PRESET_NICKS.map((g) => g.group)).toEqual(["Boys", "Girls", "Clan"]);
    expect(generatedPubgPresets("Shadow OP")).toContain("『Shadow OP』");
    expect(generatedPubgPresets("")).toContain("『Shadow OP』");
  });

  it("24 gaming image fonts self-hosted in public/fonts/pubg", () => {
    expect(PUBG_IMAGE_FONTS).toHaveLength(24);
    for (const font of PUBG_IMAGE_FONTS) {
      expect(existsSync(join(process.cwd(), "public", "fonts", "pubg", `${font.slug}.woff2`)), font.slug).toBe(true);
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
  });
});
