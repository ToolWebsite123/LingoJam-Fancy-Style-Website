import { describe, expect, it } from "vitest";
import {
  GENERATOR_CATEGORY_TABS,
  GENERATOR_CATEGORY_TAB_IDS,
} from "@/lib/constants/categories";
import {
  BUILDER_BORDERS,
  BUILDER_DECORATION_PRESETS,
  composeCustomStyledText,
} from "@/lib/generators/custom-builder";
import { getStylesByCategory } from "@/lib/unicode/registry";

describe("Phase A — All 17 Horizontal Pill Category Tabs", () => {
  it("exposes all required Phase A style families with non-empty style collections", () => {
    expect(GENERATOR_CATEGORY_TAB_IDS).toHaveLength(17);
    expect(GENERATOR_CATEGORY_TABS).toHaveLength(17);

    const requiredIds = [
      "all",
      "popular",
      "bold",
      "italic",
      "cursive",
      "gothic",
      "bubble",
      "small-text",
      "superscript",
      "subscript",
      "double-struck",
      "monospace",
      "vaporwave",
      "glitch",
      "zalgo",
      "decorative",
      "symbols",
    ] as const;

    for (const id of requiredIds) {
      expect(GENERATOR_CATEGORY_TAB_IDS).toContain(id);
      const matches = getStylesByCategory(id);
      expect(
        matches.length,
        `Category tab "${id}" should resolve to >= 1 Unicode style`,
      ).toBeGreaterThan(0);
    }
  });
});

describe("Phase C — Custom Style Builder (Borders, Prefixes, Suffixes, Symbols & Decoration Combinations)", () => {
  it("composes borders, prefixes, suffixes, up to 3 symbols, and alphabets without mutating original text", () => {
    expect(
      composeCustomStyledText({
        baseText: "   ",
        baseStyleId: "bold",
        borderId: "wings",
        prefix: "★ ",
        suffix: " ★",
        selectedSymbols: ["✦"],
      }),
    ).toBe("");

    const output = composeCustomStyledText({
      baseText: "Nova",
      baseStyleId: "bold",
      borderId: "corner",
      prefix: "★ ",
      suffix: " ★",
      selectedSymbols: ["✦", "⚡", "♛", "✿"], // caps cleanly at 3
    });
    expect(output).toBe("『★ ✦⚡♛ 𝐍𝐨𝐯𝐚 ✦⚡♛ ★』");

    // Preserves Urdu/Arabic and emoji cleanly inside ornamental borders
    const urdu = composeCustomStyledText({
      baseText: "علی 🔥",
      baseStyleId: "bold",
      borderId: "floral",
      prefix: "",
      suffix: "",
      selectedSymbols: ["♡"],
    });
    expect(urdu).toBe("══✿ ♡ علی 🔥 ♡ ✿══");
  });

  it("validates every border option and one-click decoration preset produces non-empty distinct output", () => {
    expect(BUILDER_BORDERS.length).toBeGreaterThanOrEqual(8);
    expect(BUILDER_DECORATION_PRESETS.length).toBeGreaterThanOrEqual(6);

    const presetOutputs = new Set<string>();
    for (const preset of BUILDER_DECORATION_PRESETS) {
      const rendered = composeCustomStyledText({
        baseText: "Player",
        baseStyleId: preset.baseStyleId,
        borderId: preset.borderId,
        prefix: preset.prefix,
        suffix: preset.suffix,
        selectedSymbols: preset.symbols,
      });
      expect(rendered.length).toBeGreaterThan("Player".length);
      presetOutputs.add(rendered);
    }
    expect(presetOutputs.size).toBe(BUILDER_DECORATION_PRESETS.length);
  });
});

