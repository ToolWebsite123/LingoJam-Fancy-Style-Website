import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { WHATSAPP_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  dualCount,
  limitStatus,
  whatsAppMarkup,
  whatsAppPresets,
  WHATSAPP_ABOUT_LIMIT,
  WHATSAPP_NAME_LIMIT,
} from "@/lib/whatsapp/whatsapp";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("whatsapp font generator page", () => {
  it("lists 132 curated styles, registry 1759, unique outputs", () => {
    const config = getStyleToolConfig("whatsapp-fonts");
    expect(config.styleIds).toHaveLength(132);
    expect(new Set(config.styleIds).size).toBe(132);
    for (const id of config.styleIds) expect(getStyleById(id), id).toBeDefined();
    expect(TEXT_STYLES.length).toBe(1759);
    expect(config.seoTitle).toContain("132 Copy & Paste");
    expect(config.relatedToolUrls).toContain("/instagram-fonts");
    expect(config.relatedToolUrls).toContain("/tiktok-fonts");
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

  it("native markup generator exact outputs incl combos", () => {
    const byId = Object.fromEntries(whatsAppMarkup("Good Morning").map((m) => [m.id, m.output]));
    expect(byId.bold).toBe("*Good Morning*");
    expect(byId.italic).toBe("_Good Morning_");
    expect(byId.strike).toBe("~Good Morning~");
    expect(byId.mono).toBe("```Good Morning```");
    expect(byId["bold-italic"]).toBe("*_Good Morning_*");
    expect(byId["bold-strike"]).toBe("*~Good Morning~*");
    expect(byId["italic-strike"]).toBe("_~Good Morning~_");
    expect(byId.all).toBe("*_~Good Morning~_*");
    expect(whatsAppMarkup("")[0]!.output).toBe("*Hello WhatsApp*");
  });

  it("dual counting for name 25 / about 50 limits (official; older builds 139)", () => {
    expect(WHATSAPP_NAME_LIMIT).toBe(25);
    expect(WHATSAPP_ABOUT_LIMIT).toBe(50);
    expect(dualCount("𝗚𝗼𝗼𝗱")).toEqual({ visible: 4, utf16: 8 });
    expect(limitStatus("𝗚𝗼𝗼𝗱", 8)).toBe("fits");
    expect(limitStatus("𝗚𝗼𝗼𝗱", 6)).toBe("uncertain");
    expect(limitStatus("𝗚𝗼𝗼𝗱", 3)).toBe("over");
  });

  it("presets generated from user text, 4 groups", () => {
    const presets = whatsAppPresets("Eid Mubarak");
    expect(presets).toHaveLength(12);
    expect(new Set(presets.map((p) => p.group))).toEqual(
      new Set(["Status ideas", "About lines", "Group name frames", "Wishes"]),
    );
    for (const preset of presets) {
      expect(preset.output.length, preset.id).toBeGreaterThan(5);
    }
    expect(presets.find((p) => p.id === "wish-bold")!.output).toBe("*Eid Mubarak* 🎉");
    expect(presets.find((p) => p.id === "group-crown")!.output).toContain("👑");
  });

  it("24 status image fonts self-hosted in public/fonts/whatsapp", () => {
    expect(WHATSAPP_IMAGE_FONTS).toHaveLength(24);
    for (const font of WHATSAPP_IMAGE_FONTS) {
      expect(existsSync(join(process.cwd(), "public", "fonts", "whatsapp", `${font.slug}.woff2`)), font.slug).toBe(true);
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
  });
});
