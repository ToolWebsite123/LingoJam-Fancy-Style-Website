import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { FACEBOOK_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  dualCount,
  facebookNameWarning,
  facebookPresets,
  FACEBOOK_BACKGROUNDS,
  FACEBOOK_BIO_LIMIT,
  FACEBOOK_NAME_LIMIT,
  limitStatus,
  wrapBigText,
} from "@/lib/facebook/facebook";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("facebook font generator page", () => {
  it("lists 132 curated styles, registry unchanged 1626, unique outputs", () => {
    const config = getStyleToolConfig("facebook-fonts");
    expect(config.styleIds).toHaveLength(132);
    expect(new Set(config.styleIds).size).toBe(132);
    for (const id of config.styleIds) expect(getStyleById(id), id).toBeDefined();
    expect(TEXT_STYLES.length).toBe(1626);
    expect(config.seoTitle).toContain("132 Copy & Paste");
    expect(config.relatedToolUrls).toContain("/whatsapp-fonts");
    expect(config.relatedToolUrls).toContain("/instagram-fonts");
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

  it("dual counting for bio 101 / name 50 limits", () => {
    expect(FACEBOOK_BIO_LIMIT).toBe(101);
    expect(FACEBOOK_NAME_LIMIT).toBe(50);
    expect(dualCount("𝗚𝗼𝗼𝗱")).toEqual({ visible: 4, utf16: 8 });
    expect(limitStatus("𝗚𝗼𝗼𝗱", 8)).toBe("fits");
    expect(limitStatus("𝗚𝗼𝗼𝗱", 6)).toBe("uncertain");
    expect(limitStatus("𝗚𝗼𝗼𝗱", 3)).toBe("over");
  });

  it("profile name warning for fancy text, none for plain names", () => {
    expect(facebookNameWarning("Ayesha Khan")).toBeNull();
    expect(facebookNameWarning("𝗔𝘆𝗲𝘀𝗵𝗮")).toContain("usually reject");
    expect(facebookNameWarning("★ King ★")).toContain("usually reject");
    expect(facebookNameWarning("")).toBeNull();
  });

  it("post presets generated from user text, 4 groups", () => {
    const presets = facebookPresets("Eid Mubarak");
    expect(presets).toHaveLength(12);
    expect(new Set(presets.map((p) => p.group))).toEqual(
      new Set(["Announcement", "Birthday", "Sale", "Question hooks"]),
    );
    for (const preset of presets) {
      expect(preset.output.length, preset.id).toBeGreaterThan(5);
    }
    expect(presets.find((p) => p.id === "question-poll")!.output).toContain("Eid Mubarak — Yes or No?");
    expect(presets.find((p) => p.id === "announce-bold")!.output).toContain("📢");
  });

  it("big-text backgrounds and wrapping", () => {
    expect(FACEBOOK_BACKGROUNDS).toHaveLength(12);
    expect(FACEBOOK_BACKGROUNDS[0]!.id).toBe("fb-blue");
    for (const bg of FACEBOOK_BACKGROUNDS) {
      expect(bg.colors.length).toBeGreaterThanOrEqual(1);
      expect(bg.textColor).toMatch(/^#/);
    }
    const measure = (line: string) => line.length * 10;
    expect(wrapBigText("one two three four", measure, 90)).toEqual(["one two", "three", "four"]);
    expect(wrapBigText("", measure, 900)).toEqual(["Big Announcement"]);
  });

  it("24 display/script image fonts self-hosted in public/fonts/facebook", () => {
    expect(FACEBOOK_IMAGE_FONTS).toHaveLength(24);
    for (const font of FACEBOOK_IMAGE_FONTS) {
      expect(existsSync(join(process.cwd(), "public", "fonts", "facebook", `${font.slug}.woff2`)), font.slug).toBe(true);
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
  });
});
