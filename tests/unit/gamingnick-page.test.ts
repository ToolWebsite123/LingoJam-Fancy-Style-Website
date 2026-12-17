import { existsSync} from "node:fs";
import { join} from "node:path";
import { describe, expect, it} from "vitest";
import { getGamingPageConfig} from "@/content/tools/phase4-gaming";
import { GAMINGNICK_IMAGE_FONTS} from "@/components/CursiveImageFonts";
import {
buildClanTags,
countGn,
fitsGnGame,
generateNicknameIdeas,
generatedNicknamePresets,
GN_GAMES,
GN_SYMBOLS,
gnFitsGames,
GAMINGNICK_FILTER_GROUPS,
GAMINGNICK_STYLE_IDS,
} from "@/lib/gamingnick/gamingnick";
import { getStyleById, TEXT_STYLES} from "@/lib/unicode/registry";
import { getStyleCompatibility} from "@/lib/unicode/compatibility";
import { countUnicodeCharacters} from "@/lib/unicode/limits";

describe("gaming nickname generator page", () => {
it("144 curated styles in 6 groups of 24, registry unchanged, unique outputs", () => {
expect(GAMINGNICK_STYLE_IDS).toHaveLength(144);
expect(new Set(GAMINGNICK_STYLE_IDS).size).toBe(144);
for (const id of GAMINGNICK_STYLE_IDS) expect(getStyleById(id), id).toBeDefined();
expect(TEXT_STYLES.length).toBe(1795);
const groups = GAMINGNICK_FILTER_GROUPS.filter((g) => g.id!== "all" && g.id!== "safe");
expect(groups.map((g) => g.id)).toEqual(["pro", "gothic", "bold", "cute", "aesthetic", "framed"]);
for (const group of groups) expect(group.styleIds, group.id).toHaveLength(24);
const config = getGamingPageConfig("gaming-name-generator");
expect(config.seoTitle).toBe("Gaming Name Generator: Cool Gamertag and Fancy Names");
for (const sample of ["Shadow Wolf", "Hello World 2026", "Hi BHRZ egho 019!"]) {
const outputs = GAMINGNICK_STYLE_IDS.map((id) => getStyleById(id)!.transform(sample));
expect(new Set(outputs).size, sample).toBe(144);
}
});

it("safe set 12 honest; enclosed/zalgo/regional/upside-down risky", () => {
const safe = GAMINGNICK_FILTER_GROUPS.find((g) => g.id === "safe")!;
expect(safe.styleIds).toHaveLength(12);
for (const id of safe.styleIds) {
expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
}
for (const id of ["squared", "negative-circle", "negative-squared", "regional-indicator", "zalgo", "upside-down"]) {
expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
}
});

it("per-game budgets FF12 PUBG14 Roblox20 Discord32 Xbox12 Steam32", () => {
expect(GN_GAMES.map((g) => [g.id, g.limit])).toEqual([
["free-fire", 12],
["pubg-bgmi", 14],
["roblox", 20],
["discord", 32],
["xbox", 12],
["steam", 32],
]);
// 13 visible chars: too long for FF/Xbox, fits the rest
expect(fitsGnGame("ShadowWolf123", "free-fire")).toBe(false);
expect(fitsGnGame("ShadowWolf123", "xbox")).toBe(false);
expect(fitsGnGame("ShadowWolf123", "pubg-bgmi")).toBe(true);
expect(gnFitsGames("ShadowWolf123")).toEqual(["pubg-bgmi", "roblox", "discord", "steam"]);
expect(gnFitsGames("Shadow")).toHaveLength(6);
// Dual counting: 11 math letters + space = 11 visible, 21 UTF-16
const styled = getStyleById("bold-sans")!.transform("Shadow Wolf");
const count = countGn(styled, 12);
expect(count.visible).toBe(11);
expect(count.utf16).toBe(21);
expect(count.fitsVisible).toBe(true);
expect(count.fitsUtf16).toBe(false);
});

it("ideas: 30 per vibe, always contain keyword, unique, deterministic", () => {
for (const vibe of ["cool", "dark", "cute", "aesthetic", "pro", "royal"] as const) {
const ideas = generateNicknameIdeas({ keyword: "Shadow", vibe, numbers: true, seed: 42});
expect(ideas, vibe).toHaveLength(30);
expect(new Set(ideas).size).toBe(30);
for (const idea of ideas) {
expect(idea.toLowerCase(), idea).toContain("shadow");
expect(idea.length, idea).toBeLessThanOrEqual(32);
}
}
const noNumbers = generateNicknameIdeas({ keyword: "Nova", vibe: "cool", numbers: false, seed: 7});
expect(noNumbers).toHaveLength(30);
for (const idea of noNumbers) {
expect(idea.toLowerCase()).toContain("nova");
expect(idea).not.toMatch(/\d/);
}
const a = generateNicknameIdeas({ keyword: "Shadow", vibe: "dark", numbers: true, seed: 1});
const b = generateNicknameIdeas({ keyword: "Shadow", vibe: "dark", numbers: true, seed: 1});
expect(a).toEqual(b);
// Keyword with spaces still present (joined core)
const spaced = generateNicknameIdeas({ keyword: "Shadow Wolf", vibe: "pro", numbers: true, seed: 3});
expect(spaced).toHaveLength(30);
for (const idea of spaced) expect(idea.toLowerCase()).toContain("shadowwolf");
});

it("clan tag builder frames with visible cost", () => {
const tags = buildClanTags("OP");
expect(tags).toHaveLength(8);
expect(tags.find((t) => t.id === "lenticular")!.text).toBe("『OP』");
expect(tags.find((t) => t.id === "lenticular")!.visible).toBe(4);
expect(tags.find((t) => t.id === "heavy")!.text).toBe("\u3010OP\u3011");
expect(tags.find((t) => t.id === "emblem")!.text).toBe("亗OP");
expect(buildClanTags("")[0]!.text).toBe("『OP』");
expect(buildClanTags("VERYLONGTAGNAME")[0]!.text).toBe("『VERYLONG』");
});

it("symbol picker cost/risk and presets", () => {
expect(GN_SYMBOLS).toHaveLength(20);
for (const item of GN_SYMBOLS) {
expect(countUnicodeCharacters(item.symbol), item.label).toBe(1);
expect(["lower", "medium", "higher"]).toContain(item.risk);
}
expect(GN_SYMBOLS.find((s) => s.symbol === "꧁")!.risk).toBe("higher");
const presets = generatedNicknamePresets("Shadow Wolf");
expect(presets).toContain("『Shadow Wolf』");
expect(presets).toContain("\u3010Shadow Wolf\u3011");
expect(generatedNicknamePresets("")).toContain("『Shadow Wolf』");
});

it("24 gaming image fonts self-hosted in public/fonts/gamingnick", () => {
expect(GAMINGNICK_IMAGE_FONTS).toHaveLength(24);
for (const font of GAMINGNICK_IMAGE_FONTS) {
expect(existsSync(join(process.cwd(), "public", "fonts", "gamingnick", `${font.slug}.woff2`)), font.slug).toBe(true);
expect(["OFL", "Apache 2.0"]).toContain(font.licence);
}
});
});
