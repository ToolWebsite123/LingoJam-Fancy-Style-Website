import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { getStyleToolConfig } from "@/content/tools";
import {
  getLiveTools,
  getLiveToolsBySection,
} from "@/lib/constants/tools";

/** v6 dedupe: merged duplicate pages, 301 redirects, navbar naming. */

const MERGED_REDIRECTS: Record<string, string> = {
  "/old-english-text-generator": "/gothic-font-generator",
  "/glitch-text-generator": "/zalgo-text-generator",
  "/text-reverser": "/mirror-text-generator",
  "/instagram-bio-fonts": "/instagram-fonts",
  "/bgmi-stylish-name": "/pubg-stylish-name",
  "/social-bio-previewer": "/fancy-text-generator",
  "/unicode-text-converter": "/fancy-text-generator",
};

describe("Merged duplicate pages (v6)", () => {
  it("permanently 301-redirects every removed URL to its merge target", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    for (const [source, destination] of Object.entries(MERGED_REDIRECTS)) {
      const rule = redirects.find((r) => r.source === source);
      expect(rule, `missing redirect for ${source}`).toBeDefined();
      expect(rule?.destination).toBe(destination);
      expect(rule && "statusCode" in rule ? rule.statusCode : undefined).toBe(
        301,
      );
    }
  });

  it("keeps removed URLs out of the live registry and sitemap source", () => {
    const liveUrls = getLiveTools().map((t) => t.url);
    for (const removed of Object.keys(MERGED_REDIRECTS)) {
      expect(liveUrls).not.toContain(removed);
    }
    for (const target of new Set(Object.values(MERGED_REDIRECTS))) {
      expect(liveUrls).toContain(target);
    }
  });

  it("names every navbar tool with Generator (converters/builder may keep Translator/Converter/Builder)", () => {
    const navbarTools = getLiveTools().filter((t) => t.url !== "/");
    expect(navbarTools).toHaveLength(33);
    for (const tool of navbarTools) {
      expect(
        /(Generator|Translator|Converter|Builder)$/.test(tool.name),
        `${tool.name} should end with Generator/Translator/Converter/Builder`,
      ).toBe(true);
    }
  });

  it("derives navbar category counts from the registry", () => {
    expect(getLiveToolsBySection("font-generator")).toHaveLength(10);
    expect(getLiveToolsBySection("social-media")).toHaveLength(7);
    expect(getLiveToolsBySection("gaming-names")).toHaveLength(5);
    expect(getLiveToolsBySection("text-translators")).toHaveLength(4);
    expect(getLiveToolsBySection("text-styles")).toHaveLength(7);
    // Custom Style Generator lives in Fancy Text Tools after Design Studio removal
    expect(
      getLiveToolsBySection("font-generator").map((t) => t.url),
    ).toContain("/custom-style-builder");
  });

  it("keeps Small Text and Small Caps style lists completely separate", () => {
    const smallText = getStyleToolConfig("small-text-generator").styleIds;
    const smallCaps = getStyleToolConfig("small-caps-generator").styleIds;
    expect(smallText.filter((id) => smallCaps.includes(id))).toEqual([]);
    expect(smallText).toContain("superscript");
    expect(smallText).toContain("subscript");
    expect(smallCaps).toContain("small-caps");
    expect(smallCaps).not.toContain("superscript");
  });

  it("renames merged pages and mentions the merged keyword", () => {
    const gothic = getStyleToolConfig("gothic-font-generator");
    expect(gothic.shortTitle).toBe("Gothic & Old English Font Generator");
    expect(gothic.seoTitle.toLowerCase()).toContain("old english text");
    expect(gothic.seoDescription.toLowerCase()).toContain("old english text");

    const zalgo = getStyleToolConfig("zalgo-text-generator");
    expect(zalgo.shortTitle).toBe("Zalgo & Glitch Text Generator");
    expect(zalgo.styleIds).toContain("glitch-text");

    const mirror = getStyleToolConfig("mirror-text-generator");
    expect(mirror.shortTitle).toBe("Mirror & Reverse Text Generator");
  });
});
