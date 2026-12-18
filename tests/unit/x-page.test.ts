import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { X_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  checkXUsername,
  splitThread,
  xBreakWarnings,
  xPresets,
  xWeightedLength,
  X_BIO_LIMIT,
  X_NAME_LIMIT,
  X_POST_LIMIT,
} from "@/lib/x/x";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("x font generator page", () => {
  it("lists 132 curated styles, registry 1759, unique outputs", () => {
    const config = getStyleToolConfig("x-fonts");
    expect(config.styleIds).toHaveLength(132);
    expect(new Set(config.styleIds).size).toBe(132);
    for (const id of config.styleIds) expect(getStyleById(id), id).toBeDefined();
    expect(TEXT_STYLES.length).toBe(1759);
    expect(config.seoTitle).toContain("132 Copy & Paste");
    expect(config.relatedToolUrls).toContain("/facebook-fonts");
    expect(config.relatedToolUrls).toContain("/whatsapp-fonts");
    for (const sample of ["Hello World 2026", "Hi BHRZ egho 019! 🔥"]) {
      const outputs = config.styleIds.map((id) => getStyleById(id)!.transform(sample));
      expect(new Set(outputs).size, sample).toBe(132);
    }
  });

  it("safe set honest; enclosed/zalgo/regional/upside-down risky", () => {
    for (const id of ["bold","bold-sans","italic","bold-italic","sans-italic","sans-bold-italic","clean-sans","small-caps","small-text","aesthetic-spaced","monospace","fullwidth"]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
    }
    for (const id of ["squared","negative-circle","negative-squared","regional-indicator","zalgo","upside-down"]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
    }
  });

  it("weighted counting: Latin 1, math/CJK/emoji 2", () => {
    expect(X_POST_LIMIT).toBe(280);
    expect(X_NAME_LIMIT).toBe(50);
    expect(X_BIO_LIMIT).toBe(160);
    expect(xWeightedLength("Hello")).toBe(5);
    expect(xWeightedLength("𝗛𝗲𝗹𝗹𝗼")).toBe(10); // mathematical sans bold
    expect(xWeightedLength("你好")).toBe(4); // CJK
    expect(xWeightedLength("🔥")).toBe(2);
    expect(xWeightedLength("👨‍👩‍👧")).toBe(2); // ZWJ sequence = one emoji
    expect(xWeightedLength("🇵🇰")).toBe(2); // flag
    expect(xWeightedLength("Hi 🔥!")).toBe(6);
    expect(xWeightedLength("ᴮᴵᴼ")).toBe(6); // small caps are weight 2
    expect(xWeightedLength("")).toBe(0);
  });

  it("plain URL counts 23, styled URL counts letter by letter", () => {
    expect(xWeightedLength("https://example.com/a/very/long/path?x=1")).toBe(23);
    expect(xWeightedLength("see example.com now")).toBe(4 + 23 + 4);
    expect(xWeightedLength("Visit www.example.com.")).toBe(6 + 23 + 1);
    const styled = getStyleById("bold-sans")!.transform("example.com");
    // Styled letters break the link: 10 math letters x2 + dot = 21, not 23.
    expect(xWeightedLength(styled)).toBe(21);
    expect(xWeightedLength(`go ${styled}`)).toBe(3 + 21);
  });

  it("break warnings for hashtag, mention and URL in input", () => {
    const warnings = xBreakWarnings("Launch day #BuildInPublic thanks @lingojam see example.com");
    expect(warnings.map((w) => w.kind)).toEqual(["hashtag", "mention", "url"]);
    expect(warnings[0]!.message).toContain("breaks the clickable hashtag");
    expect(warnings[2]!.message).toContain("stops counting as 23");
    expect(xBreakWarnings("plain text only")).toEqual([]);
  });

  it("username validator 5-15 reported minimum, letters/numbers/underscore", () => {
    expect(checkXUsername("lingojam").valid).toBe(true);
    expect(checkXUsername("@max_builds2").valid).toBe(true);
    expect(checkXUsername("abc").valid).toBe(false);
    expect(checkXUsername("abcd").valid).toBe(false);
    expect(checkXUsername("abcde").valid).toBe(true);
    expect(checkXUsername("a".repeat(16)).valid).toBe(false);
    expect(checkXUsername("my name").valid).toBe(false);
    expect(checkXUsername("𝗺𝗮𝘅").valid).toBe(false);
    expect(checkXUsername("My Cool.Name!").sanitized).toBe("My_Cool_Name");
  });

  it("thread splitter: numbered posts each within weighted limit", () => {
    const long = Array.from({ length: 60 }, (_, i) => `word${i}`).join(" ");
    const posts = splitThread(long);
    expect(posts.length).toBeGreaterThan(1);
    posts.forEach((post, i) => {
      expect(xWeightedLength(post)).toBeLessThanOrEqual(280);
      expect(post.endsWith(`(${i + 1}/${posts.length})`)).toBe(true);
    });
    // Short text stays a single unnumbered post.
    expect(splitThread("hello world")).toEqual(["hello world"]);
    expect(splitThread("   ")).toEqual([]);
    // URLs stay intact and count as 23 inside a thread.
    const withUrl = splitThread(`${"filler ".repeat(50)}https://example.com/launch ${"more ".repeat(50)}`);
    expect(withUrl.some((p) => p.includes("https://example.com/launch"))).toBe(true);
    for (const post of withUrl) expect(xWeightedLength(post)).toBeLessThanOrEqual(280);
    // Styled text (weight 2/letter) splits sooner.
    const styledLong = getStyleById("bold-sans")!.transform("hello world ".repeat(30));
    for (const post of splitThread(styledLong)) {
      expect(xWeightedLength(post)).toBeLessThanOrEqual(280);
    }
  });

  it("thread/post presets generated from user text, 4 groups", () => {
    const presets = xPresets("Building in Public");
    expect(presets).toHaveLength(12);
    expect(new Set(presets.map((p) => p.group))).toEqual(
      new Set(["Thread hooks", "Post hooks", "Bio lines", "Name frames"]),
    );
    expect(presets.find((p) => p.id === "thread-bold")!.output).toContain("🧵");
    expect(presets.find((p) => p.id === "post-question")!.output).toContain("agree or disagree?");
  });

  it("24 bold/display image fonts self-hosted in public/fonts/x", () => {
    expect(X_IMAGE_FONTS).toHaveLength(24);
    for (const font of X_IMAGE_FONTS) {
      expect(existsSync(join(process.cwd(), "public", "fonts", "x", `${font.slug}.woff2`)), font.slug).toBe(true);
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
  });
});
