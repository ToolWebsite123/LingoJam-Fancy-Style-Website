import { describe, expect, it } from "vitest";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { MVP_TOOL_PAGES } from "@/content/tools/mvp-tools";

const NEW_IDS = [
  "double-underline-cursive","overline-cursive","wavy-cursive","dotted-cursive",
  "small-caps-cursive-mix","bold-cursive-underline","bold-cursive-strike",
  "flower-bold-cursive","star-bold-cursive","blossom-cursive","sparkles-cursive",
  "red-heart-cursive","soft-heart-cursive","leaf-cursive","music-cursive",
  "cloud-cursive","brackets-cursive","royal-cursive",
] as const;

describe("cursive v3 expansion", () => {
  it("adds 18 cursive styles; page lists 128, registry 1795", () => {
    for (const id of NEW_IDS) expect(getStyleById(id), id).toBeDefined();
    expect(MVP_TOOL_PAGES["cursive-font-generator"].styleIds).toHaveLength(128);
    expect(TEXT_STYLES.length).toBe(1795);
    // custom-alpha plain presets intentionally match their base alphabets
    const pool = TEXT_STYLES.filter((s) => !s.id.startsWith("custom-alpha-"));
    const outputs = pool.map((s) => s.transform("Hello World 2026"));
    expect(new Set(outputs).size).toBe(outputs.length);
  });

  it("line-mark styles use combining marks and are tagged risky", () => {
    expect(getStyleById("double-underline-cursive")!.transform("Hi")).toContain("̳");
    expect(getStyleById("overline-cursive")!.transform("Hi")).toContain("̅");
    expect(getStyleById("wavy-cursive")!.transform("Hi")).toContain("̰");
    for (const id of ["double-underline-cursive","overline-cursive","wavy-cursive","dotted-cursive","bold-cursive-underline","bold-cursive-strike"]) {
      expect(getStyleCompatibility(getStyleById(id)!).level).toBe("risky");
    }
  });

  it("preserves Urdu, emoji and numbers in new styles", () => {
    for (const id of NEW_IDS) {
      const out = getStyleById(id)!.transform("محمد 🔥 123");
      expect(out, id).toContain("محمد");
      expect(out, id).toContain("🔥");
      expect(out.replace(/[\u0300-\u036f]/g, ""), id).toContain("123");
    }
  });

  it("small-caps cursive mix: script capital + small caps tail", () => {
    const out = getStyleById("small-caps-cursive-mix")!.transform("Hello World");
    expect(out.startsWith("ℋ")).toBe(true);
    expect(out).toContain("ᴇʟʟᴏ");
  });
});
