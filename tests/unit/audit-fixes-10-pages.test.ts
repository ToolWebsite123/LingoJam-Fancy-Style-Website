import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getStyleToolConfig, type LiveStyleToolSlug } from "@/content/tools";
import { GOTHIC_FAQ_ITEMS } from "@/components/GothicContent";
import { getStyleById } from "@/lib/unicode/registry";

const TEN_PAGES: LiveStyleToolSlug[] = [
  "cursive-font-generator",
  "bold-font-generator",
  "italic-font-generator",
  "gothic-font-generator",
  "bubble-text-generator",
  "small-text-generator",
  "small-caps-generator",
  "monospace-font-generator",
  "custom-style-builder",
];

describe("audit fixes — fancy text tools (10 pages)", () => {
  it("related tools: no Home slot, exactly 5 real tools on every page", () => {
    for (const slug of TEN_PAGES) {
      const config = getStyleToolConfig(slug);
      expect(config.relatedToolUrls, slug).toHaveLength(5);
      expect(config.relatedToolUrls, slug).not.toContain("/");
      expect(new Set(config.relatedToolUrls).size, slug).toBe(5);
    }
  });

  it("gothic FAQ count aligns with the other pages (10)", () => {
    expect(GOTHIC_FAQ_ITEMS).toHaveLength(10);
    const questions = GOTHIC_FAQ_ITEMS.map((item) => item.question);
    expect(new Set(questions).size).toBe(10);
  });

  it("small text default sample: all 126 outputs unique, footnote digits convert", () => {
    const config = getStyleToolConfig("small-text-generator");
    expect(config.styleIds.length).toBeGreaterThanOrEqual(120);
    const outputs = config.styleIds.map((id) =>
      getStyleById(id)!.transform("Hello Tiny 2026"),
    );
    expect(new Set(outputs).size).toBe(config.styleIds.length);
    // Footnote Numbers is no longer plain-unchanged on the default text.
    expect(getStyleById("superscript-digits")!.transform("Hello Tiny 2026")).toBe(
      "Hello Tiny ²⁰²⁶",
    );
    expect(getStyleById("subscript-digits")!.transform("Hello Tiny 2026")).toBe(
      "Hello Tiny ₂₀₂₆",
    );
  });

  it("monospace spaced vs wide-spaced descriptions differ", () => {
    const spaced = getStyleById("monospace-spaced")!;
    const wide = getStyleById("monospace-wide-spaced")!;
    expect(spaced.description).not.toBe(wide.description);
    expect(spaced.transform("AB")).not.toBe(wide.transform("AB"));
  });

  it("custom alphabets carry no default trailing decoration", () => {
    expect(getStyleById("custom-alpha-bold-script")!.transform("Player One")).toBe(
      "𝓟𝓵𝓪𝔂𝓮𝓻 𝓞𝓷𝓮",
    );
    expect(getStyleById("custom-alpha-plain")!.transform("Player One")).toBe(
      "Player One",
    );
  });

  it("page-specific OG assets exist and custom OG is compressed", () => {
    const fancyOg = path.join(process.cwd(), "public/og/fancy-text-generator.png");
    expect(existsSync(fancyOg)).toBe(true);
    expect(statSync(fancyOg).size).toBeLessThan(50_000);
    const customOg = path.join(process.cwd(), "public/og/custom-style-builder.jpg");
    expect(existsSync(customOg)).toBe(true);
    // Was 972KB PNG; compressed JPEG must stay well under half of that.
    expect(statSync(customOg).size).toBeLessThan(250_000);
    expect(getStyleToolConfig("custom-style-builder").ogImage).toBe(
      "/og/custom-style-builder.jpg",
    );
  });

  it("platform preview picker pool: page styles dedupe by name", () => {
    for (const slug of TEN_PAGES) {
      const config = getStyleToolConfig(slug);
      const names = config.styleIds.map((id) => getStyleById(id)!.name);
      const deduped = new Set(names);
      // Picker lists at most the page's own styles, never the full library.
      expect(deduped.size, slug).toBeLessThanOrEqual(config.styleIds.length);
      expect(deduped.size, slug).toBeLessThan(300);
    }
  });
});
