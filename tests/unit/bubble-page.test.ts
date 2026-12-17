import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { BUBBLE_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { applyCursiveDigits } from "@/lib/cursive/cursiveOptions";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { normalizeFancyUnicodeToPlain } from "@/lib/unicode/utilities";

describe("bubble text generator page", () => {
  it("lists 126 bubble styles, registry 1795, all ids resolve, outputs unique", () => {
    const config = getStyleToolConfig("bubble-text-generator");
    expect(config.styleIds).toHaveLength(126);
    expect(new Set(config.styleIds).size).toBe(126);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1795);
    expect(config.seoTitle).toContain("126 Circled & Squared Styles");
    const outputs = config.styleIds.map((id) =>
      getStyleById(id)!.transform("Bubble Tea 10"),
    );
    expect(new Set(outputs).size).toBe(126);
  });

  it("caps-only alphabets force ALL-CAPS, no plain letters leak", () => {
    expect(getStyleById("negative-circle")!.transform("Hello")).toBe(
      "🅗🅔🅛🅛🅞",
    );
    expect(getStyleById("squared")!.transform("Hello")).toBe("🄷🄴🄻🄻🄾");
    expect(getStyleById("negative-squared")!.transform("Hello")).toBe(
      "🅷🅴🅻🅻🅾",
    );
    for (const id of [
      "negative-circle",
      "squared",
      "negative-squared",
      "negative-circle-spaced",
      "squared-spaced",
      "negative-squared-spaced",
      "wide-spaced-negative-circle",
      "wide-spaced-squared",
      "wide-spaced-negative-squared",
      "alternating-black-square",
      "black-square-initial",
      "regional-indicator",
    ]) {
      const out = getStyleById(id)!.transform("abcdefghijklmnopqrstuvwxyz");
      expect(out, id).not.toMatch(/[A-Za-z]/);
    }
    // Circled keeps case; caps/lowercase variants force it.
    expect(getStyleById("bubble")!.transform("Hello")).toBe("Ⓗⓔⓛⓛⓞ");
    expect(getStyleById("bubble-caps")!.transform("Hello")).toBe("ⒽⒺⓁⓁⓄ");
    expect(getStyleById("bubble-lowercase")!.transform("Hello")).toBe(
      "ⓗⓔⓛⓛⓞ",
    );
    expect(getStyleById("sentence-case-bubble")!.transform("Bubble Tea 10")).toBe(
      "Ⓑⓤⓑⓑⓛⓔ ⓣⓔⓐ ①⓪",
    );
    expect(getStyleById("halo-circled")!.transform("Hi 2")).toBe(
      "H\u20DDi\u20DD 2\u20DD",
    );
  });

  it("safe only = plain circled styles; squared/negative/framed are risky", () => {
    for (const id of [
      "bubble",
      "bubble-spaced",
      "wide-spaced-bubble",
      "bubble-caps",
      "bubble-lowercase",
      "bubble-alternating-case",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).not.toBe(
        "risky",
      );
    }
    for (const id of [
      "negative-circle",
      "squared",
      "negative-squared",
      "parenthesized",
      "halo-circled",
      "bubble-underline",
      "sparkle-bubble",
      "bubble-frame",
      "regional-indicator",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe(
        "risky",
      );
    }
  });

  it("Urdu/emoji preserved; combining marks only on enclosed Latin/digits", () => {
    const urdu = getStyleById("bubble-wavy")!.transform("محمد Hi 😀");
    expect(urdu).toContain("محمد");
    expect(urdu).toContain("😀");
    expect(urdu).not.toContain("م\u0330");
    expect(getStyleById("halo-circled")!.transform("محمد Hi")).toContain(
      "محمد",
    );
    expect(getStyleById("sparkle-bubble")!.transform("محمد")).toContain(
      "محمد",
    );
  });

  it("whole-numbers digits: 10 -> ⑩ per family, larger digit by digit", () => {
    // Circled family (bubble style output ①⓪), 0-20
    expect(applyCursiveDigits("Ⓣⓞⓟ ①⓪", "whole-numbers")).toBe("Ⓣⓞⓟ ⑩");
    expect(applyCursiveDigits("②⓪", "whole-numbers")).toBe("⑳");
    expect(applyCursiveDigits("②①", "whole-numbers")).toBe("②①");
    expect(applyCursiveDigits("②⓪②⑥", "whole-numbers")).toBe("②⓪②⑥");
    // Parenthesized 1-20 (0 plain in that style)
    expect(applyCursiveDigits("⑴0", "whole-numbers")).toBe("⑽");
    expect(applyCursiveDigits("⑵0", "whole-numbers")).toBe("⒇");
    expect(applyCursiveDigits("⑵⑴", "whole-numbers")).toBe("⑵⑴");
    // Negative circled 1-10
    expect(applyCursiveDigits("❶⓿", "whole-numbers")).toBe("❿");
    expect(applyCursiveDigits("❶❶", "whole-numbers")).toBe("❶❶");
    // Double-circled 1-10
    expect(applyCursiveDigits("⓵⓪", "whole-numbers")).toBe("⓾");
    expect(applyCursiveDigits("⓵⓵", "whole-numbers")).toBe("⓵⓵");
    // Plain digits (squared styles) become circled whole numbers
    expect(applyCursiveDigits("🄻🄴🅅🄴🄻 10", "whole-numbers")).toBe(
      "🄻🄴🅅🄴🄻 ⑩",
    );
    expect(applyCursiveDigits("Level 2026", "whole-numbers")).toBe(
      "Level ②⓪②⑥",
    );
    expect(applyCursiveDigits("007", "whole-numbers")).toBe("⓪⓪⑦");
    expect(applyCursiveDigits("5", "whole-numbers")).toBe("⑤");
    // Keycap brackets / enclosing marks are left alone
    expect(applyCursiveDigits("[1][0]", "whole-numbers")).toBe("[1][0]");
    expect(applyCursiveDigits("1\u20DD0\u20DD", "whole-numbers")).toBe(
      "1\u20DD0\u20DD",
    );
  });

  it("digit-by-digit expands whole glyphs; other digits modes unchanged", () => {
    expect(applyCursiveDigits("⑩", "digit-by-digit")).toBe("①⓪");
    expect(applyCursiveDigits("⑽", "digit-by-digit")).toBe("⑴0");
    expect(applyCursiveDigits("❿", "digit-by-digit")).toBe("❶⓿");
    expect(applyCursiveDigits("⓾", "digit-by-digit")).toBe("⓵⓪");
    expect(applyCursiveDigits("Top 10", "digit-by-digit")).toBe("Top ①⓪");
    expect(applyCursiveDigits("Top 10", "plain")).toBe("Top 10");
    expect(applyCursiveDigits("Top 10", "bold")).toBe("Top 𝟏𝟎");
    expect(applyCursiveDigits("Top 10", "double-struck")).toBe("Top 𝟙𝟘");
  });

  it("bubble -> plain decoder converts enclosed letters and digits", () => {
    expect(normalizeFancyUnicodeToPlain("Ⓗⓔⓛⓛⓞ ①⓪")).toBe("Hello 10");
    expect(normalizeFancyUnicodeToPlain("🅗🅔🅛🅛🅞 ❿")).toBe("HELLO 10");
    expect(normalizeFancyUnicodeToPlain("🄷🄴🄻🄻🄾")).toBe("HELLO");
    expect(normalizeFancyUnicodeToPlain("🅷🅴🅻🅻🅾 ⑩⑪⑳")).toBe(
      "HELLO 101120",
    );
    expect(normalizeFancyUnicodeToPlain("⒣⒠⒧⒧⒪ ⑴0 ⑽ ⒇")).toBe(
      "hello 10 10 20",
    );
    expect(normalizeFancyUnicodeToPlain("⓵⓪ ⓾ ⓿")).toBe("10 10 0");
    expect(normalizeFancyUnicodeToPlain("H\u20DDi\u20DD محمد 😀")).toBe(
      "Hi محمد 😀",
    );
    expect(normalizeFancyUnicodeToPlain("🇭 🇮")).toBe("H I");
  });

  it("has 24 bubble image fonts with OFL/Apache licences", () => {
    expect(BUBBLE_IMAGE_FONTS).toHaveLength(24);
    for (const font of BUBBLE_IMAGE_FONTS) {
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
    expect(BUBBLE_IMAGE_FONTS[0]!.name).toBe("Baloo 2");
    expect(
      BUBBLE_IMAGE_FONTS.find((f) => f.name === "Ultra")!.licence,
    ).toBe("Apache 2.0");
  });
});
