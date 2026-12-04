import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  PHASE5_TRANSLATOR_PAGES,
  PHASE5_TRANSLATOR_SLUGS,
  getTranslatorPageConfig,
} from "@/content/tools/phase5-translators";
import {
  MAX_REPEAT_COUNT,
  MAX_REPEATED_OUTPUT_CHARS,
  binaryToText,
  convertOldEnglishStyle,
  convertUnicodeRepresentations,
  morseToText,
  repeatTextSafely,
  reverseTextByMode,
  textToBinary,
  textToMorse,
  textToPigLatin,
} from "@/lib/converters";
import { getToolByUrl } from "@/lib/constants/tools";
import { buildCanonicalUrl } from "@/lib/seo/metadata";
import { buildTranslatorMetadata } from "@/lib/seo/tool-metadata";

describe("Phase 5 Converters & Translators Engine (PRD Section 6)", () => {
  it("encodes and decodes International Morse Code cleanly across words, digits, punctuation, and multiline input", () => {
    expect(textToMorse("")).toBe("");
    expect(textToMorse("   ")).toBe("");
    expect(textToMorse("SOS")).toBe("... --- ...");
    expect(textToMorse("Hello World 2026!")).toBe(
      ".... . .-.. .-.. --- / .-- --- .-. .-.. -.. / ..--- ----- ..--- -.... -.-.--",
    );

    expect(morseToText("")).toBe("");
    expect(morseToText("... --- ...")).toBe("SOS");
    expect(
      morseToText(".... . .-.. .-.. --- / .-- --- .-. .-.. -.."),
    ).toBe("HELLO WORLD");
    expect(morseToText(".... .. \n -... -.-- .")).toBe("HI\nBYE");
  });

  it("translates English words & sentences into Pig Latin preserving capitalization, qu-clusters, vowels, and punctuation", () => {
    expect(textToPigLatin("")).toBe("");
    expect(textToPigLatin("apple")).toBe("appleway");
    expect(textToPigLatin("Apple")).toBe("Appleway");
    expect(textToPigLatin("Hello, World!")).toBe("Ellohay, Orldway!");
    expect(textToPigLatin("Queen string")).toBe("Eenquay ingstray");
    expect(textToPigLatin("HELLO 2026 🔥")).toBe("ELLOHAY 2026 🔥");
    expect(textToPigLatin("rhythm")).toBe("ythmrhay");
  });

  it("converts Old English visual Blackletter styles (Fraktur, Bold Fraktur, Double-Struck) with Letterlike exceptions intact", () => {
    const empty = convertOldEnglishStyle("");
    expect(empty.fraktur).toBe("");
    expect(empty.boldFraktur).toBe("");
    expect(empty.doubleStruck).toBe("");

    const result = convertOldEnglishStyle("Old CHIRZ 1890");
    expect(result.fraktur).toBe("𝔒𝔩𝔡 ℭℌℑℜℨ 1890");
    expect(result.boldFraktur).toBe("𝕺𝖑𝖉 𝕮𝕳𝕴𝕽𝖅 1890");
    expect(result.doubleStruck).toBe("𝕆𝕝𝕕 ℂℍ𝕀ℝℤ 𝟙𝟠𝟡𝟘");
  });

  it("encodes and decodes UTF-8 Binary round-trip (including emoji) and validates malformed input cleanly", () => {
    expect(textToBinary("")).toBe("");
    expect(textToBinary("Hi")).toBe("01001000 01101001");
    expect(binaryToText("01001000 01101001")).toEqual({ text: "Hi" });

    // Round-trip UTF-8 emoji (4 bytes)
    const emojiBin = textToBinary("🔥");
    expect(emojiBin.split(" ")).toHaveLength(4);
    expect(binaryToText(emojiBin)).toEqual({ text: "🔥" });

    // Invalid binary token produces a clear error message
    const invalid = binaryToText("01001000 abc123");
    expect(invalid.text).toBe("");
    expect(invalid.error).toContain("Invalid binary byte");
  });

  it("reverses characters (grapheme-safe for emoji), words, and lines accurately", () => {
    expect(reverseTextByMode("", "characters")).toBe("");
    expect(reverseTextByMode("Hello 🔥!", "characters")).toBe("!🔥 olleH");
    expect(reverseTextByMode("One Two Three", "words")).toBe("Three Two One");
    expect(reverseTextByMode("First\nSecond\nThird", "lines")).toBe(
      "Third\nSecond\nFirst",
    );
  });

  it("inspects Unicode code points, JS escapes, HTML hex entities, grapheme count, UTF-16 units, and UTF-8 bytes", () => {
    const empty = convertUnicodeRepresentations("");
    expect(empty.codePoints).toBe("");
    expect(empty.characterCount).toBe(0);

    const ascii = convertUnicodeRepresentations("A");
    expect(ascii.codePoints).toBe("U+0041");
    expect(ascii.jsEscapes).toBe("\\u0041");
    expect(ascii.htmlEntities).toBe("&#x41;");
    expect(ascii.characterCount).toBe(1);
    expect(ascii.utf16Units).toBe(1);
    expect(ascii.utf8Bytes).toBe(1);

    const astral = convertUnicodeRepresentations("𝐀🔥");
    expect(astral.codePoints).toBe("U+1D400 U+1F525");
    expect(astral.jsEscapes).toBe("\\u{1D400}\\u{1F525}");
    expect(astral.htmlEntities).toBe("&#x1D400;&#x1F525;");
    expect(astral.characterCount).toBe(2);
    expect(astral.utf16Units).toBe(4);
    expect(astral.utf8Bytes).toBe(8);
  });

  it("repeats text safely with custom separators and enforces repetition & total character caps", () => {
    expect(repeatTextSafely("", 5, " ")).toEqual({
      output: "",
      clamped: false,
      effectiveCount: 0,
    });

    const simple = repeatTextSafely("Hi!", 3, " ");
    expect(simple.output).toBe("Hi! Hi! Hi!");
    expect(simple.clamped).toBe(false);
    expect(simple.effectiveCount).toBe(3);

    // Enforces MAX_REPEAT_COUNT
    const countCapped = repeatTextSafely("x", 999, "");
    expect(countCapped.clamped).toBe(true);
    expect(countCapped.effectiveCount).toBe(MAX_REPEAT_COUNT);
    expect(countCapped.output.length).toBe(MAX_REPEAT_COUNT);

    // Enforces MAX_REPEATED_OUTPUT_CHARS
    const longChunk = "A".repeat(500);
    const charCapped = repeatTextSafely(longChunk, 100, "\n");
    expect(charCapped.clamped).toBe(true);
    expect(charCapped.output.length).toBeLessThanOrEqual(
      MAX_REPEATED_OUTPUT_CHARS,
    );
  });
});

describe("Phase 5 Translator Page Configs, Metadata & OG Assets", () => {
  it("validates all 7 canonical translator pages against Master Tool Registry, unique SEO fields, and on-disk OG PNGs", () => {
    expect(PHASE5_TRANSLATOR_SLUGS).toHaveLength(7);

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const h1s = new Set<string>();

    for (const slug of PHASE5_TRANSLATOR_SLUGS) {
      const config = getTranslatorPageConfig(slug);
      expect(config).toBe(PHASE5_TRANSLATOR_PAGES[slug]);
      expect(config.url).toBe(`/${slug}`);

      const registryEntry = getToolByUrl(config.url);
      expect(registryEntry?.isLive).toBe(true);
      expect(registryEntry?.phase).toBe(5);

      titles.add(config.seoTitle);
      descriptions.add(config.seoDescription);
      h1s.add(config.h1);

      expect(config.examples.length).toBeGreaterThanOrEqual(3);
      expect(config.howItWorks.length).toBeGreaterThanOrEqual(2);
      expect(config.faqs.length).toBeGreaterThanOrEqual(3);
      expect(config.relatedToolUrls.length).toBeGreaterThanOrEqual(4);

      for (const relatedUrl of config.relatedToolUrls) {
        expect(relatedUrl).not.toBe(config.url);
        expect(getToolByUrl(relatedUrl)?.isLive).toBe(true);
      }

      const ogDiskPath = path.join(process.cwd(), "public", config.ogImage);
      expect(
        fs.existsSync(ogDiskPath),
        `Missing translator OG PNG: ${ogDiskPath}`,
      ).toBe(true);

      const meta = buildTranslatorMetadata(slug);
      expect(meta.title).toBe(config.seoTitle);
      expect(meta.alternates?.canonical).toBe(buildCanonicalUrl(config.url));
    }

    expect(titles.size).toBe(7);
    expect(descriptions.size).toBe(7);
    expect(h1s.size).toBe(7);
  });
});

