import { describe, expect, it } from "vitest";
import { MVP_TOOL_PAGES } from "@/content/tools/mvp-tools";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";

const PAGES = {
  "cursive-font-generator": 128,
  "bold-font-generator": 132,
  "italic-font-generator": 126,
  "gothic-font-generator": 126,
  "bubble-text-generator": 126,
  "small-text-generator": 126,
} as const;

describe("curated pages expanded to 120+ styles", () => {
  it("each page lists 120-140 unique styles; registry is 1795", () => {
    expect(TEXT_STYLES.length).toBe(1795);
    for (const [slug, count] of Object.entries(PAGES)) {
      const ids = MVP_TOOL_PAGES[slug as keyof typeof PAGES].styleIds;
      expect(ids.length, slug).toBe(count);
      expect(new Set(ids).size, slug).toBe(count);
      for (const id of ids) expect(getStyleById(id), id).toBeDefined();
    }
  });

  it("page outputs are unique on varied samples", () => {
    for (const slug of Object.keys(PAGES)) {
      const ids = MVP_TOOL_PAGES[slug as keyof typeof PAGES].styleIds;
      for (const sample of ["Hello World 2026", "Hi BHRZ egho 019! 🔥"]) {
        const outputs = ids.map((id) => getStyleById(id)!.transform(sample));
        expect(new Set(outputs).size, `${slug} ${sample}`).toBe(ids.length);
      }
    }
  });

  it("Urdu and emoji survive every page style", () => {
    for (const slug of Object.keys(PAGES)) {
      for (const id of MVP_TOOL_PAGES[slug as keyof typeof PAGES].styleIds) {
        const out = getStyleById(id)!.transform("سلام دنیا 🔥");
        expect(out.normalize("NFD").replace(/[\u0300-\u036f\u20d0-\u20ff]/g, ""), id).toContain("سلام دنیا");
        expect(out, id).toContain("🔥");
      }
    }
  });
});
