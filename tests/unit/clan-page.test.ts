import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getGamingPageConfig } from "@/content/tools/phase4-gaming";
import { CLAN_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  CLAN_FILTER_GROUPS, CLAN_GAMES, CLAN_STYLE_IDS, clanFitsGames, generateClanIdeas,
  generateMottos, generatedClanPresets, ideasToCsv, rosterFormats, tagSuggestions,
} from "@/lib/clan/clan";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { countUnicodeCharacters } from "@/lib/unicode/limits";

describe("clan name generator page", () => {
  it("144 styles 6x24 registry 1795 unique outputs", () => {
    expect(CLAN_STYLE_IDS).toHaveLength(144);
    expect(new Set(CLAN_STYLE_IDS).size).toBe(144);
    for (const id of CLAN_STYLE_IDS) expect(getStyleById(id), id).toBeDefined();
    expect(TEXT_STYLES.length).toBe(1795);
    const groups = CLAN_FILTER_GROUPS.filter(g => g.id !== "all" && g.id !== "safe");
    expect(groups.map(g => g.id)).toEqual(["pro","gothic","bold","cute","aesthetic","framed"]);
    for (const g of groups) expect(g.styleIds, g.id).toHaveLength(24);
    expect(getGamingPageConfig("clan-name-generator").seoTitle).toBe("Clan Name Generator: Cool Gaming and Fantasy Clan Names");
    for (const sample of ["Shadow Wolves","Hello World 2026","Hi BHRZ egho 019!"]) {
      const out = CLAN_STYLE_IDS.map(id => getStyleById(id)!.transform(sample));
      expect(new Set(out).size, sample).toBe(144);
    }
  });
  it("safe 12 honest, risky enclosed/zalgo", () => {
    const safe = CLAN_FILTER_GROUPS.find(g => g.id === "safe")!;
    expect(safe.styleIds).toHaveLength(12);
    for (const id of safe.styleIds) expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
    for (const id of ["squared","negative-circle","regional-indicator","zalgo","upside-down"])
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
  });
  it("game budgets FF guild12 PUBG clan20 Discord100 generic32", () => {
    expect(CLAN_GAMES.map(g => [g.id, g.limit])).toEqual([
      ["free-fire-guild",12],["pubg-clan",20],["discord-server",100],["generic",32]]);
    expect(clanFitsGames("Shadow Wolves")).toEqual(["pubg-clan","discord-server","generic"]);
    expect(clanFitsGames("Wolves")).toContain("free-fire-guild");
  });
  it("initials tag suggestions Shadow Wolves -> SW first", () => {
    const s = tagSuggestions("Shadow Wolves");
    expect(s[0]).toBe("SW");
    expect(s).toContain("SHDW");
    for (const t of s) { expect(t.length).toBeGreaterThanOrEqual(2); expect(t.length).toBeLessThanOrEqual(5); }
    expect(tagSuggestions("Dark Legion")[0]).toBe("DL");
  });
  it("ideas 30 contain keyword all vibes; mottos 6; roster tag counted; csv", () => {
    for (const vibe of ["tactical","elite","dark","royal","funny","cute"] as const) {
      const ideas = generateClanIdeas({ keyword: "Shadow", vibe, seed: 42 });
      expect(ideas).toHaveLength(30);
      expect(new Set(ideas).size).toBe(30);
      for (const i of ideas) expect(i.toLowerCase()).toContain("shadow");
    }
    expect(generateMottos("Shadow Wolves","dark",1)).toHaveLength(6);
    const roster = rosterFormats("SW","Shadow");
    expect(roster).toHaveLength(8);
    expect(roster[0]!.text).toBe("[SW] Shadow");
    expect(roster[0]!.visible).toBe(countUnicodeCharacters("[SW] Shadow"));
    expect(roster[1]!.text).toBe("『SW』Shadow");
    const csv = ideasToCsv(["Shadow Wolves","Dark Legion"],"SW","Fear the dark");
    expect(csv.split("\n")).toHaveLength(3);
    expect(csv).toContain('"Shadow Wolves","SW"');
    expect(generatedClanPresets("Shadow Wolves")[0]).toBe("『Shadow Wolves』");
  });
  it("24 image fonts files exist clan dir", () => {
    expect(CLAN_IMAGE_FONTS).toHaveLength(24);
    for (const f of CLAN_IMAGE_FONTS)
      expect(existsSync(join(process.cwd(),"public/fonts/clan",`${f.slug}.woff2`)), f.slug).toBe(true);
  });
});
