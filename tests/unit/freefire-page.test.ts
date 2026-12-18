import { existsSync} from "node:fs";
import { join} from "node:path";
import { describe, expect, it} from "vitest";
import { getGamingPageConfig} from "@/content/tools/phase4-gaming";
import { FREEFIRE_IMAGE_FONTS} from "@/components/CursiveImageFonts";
import {
countFf,
FF_MODES,
FF_PRESET_NICKS,
FF_SYMBOLS,
fitsFfNick,
generatedPresets,
INVISIBLE_SPACES,
trimSuggestion,
} from "@/lib/freefire/freefire";
import { FREEFIRE_FILTER_GROUPS, FREEFIRE_STYLE_IDS} from "@/lib/freefire/freefire";
import { getStyleById, TEXT_STYLES} from "@/lib/unicode/registry";
import { getStyleCompatibility} from "@/lib/unicode/compatibility";
import { countUnicodeCharacters} from "@/lib/unicode/limits";

describe("free fire stylish name page", () => {
it("144 curated styles in 6 groups of 24, registry 1759, unique outputs", () => {
expect(FREEFIRE_STYLE_IDS).toHaveLength(144);
expect(new Set(FREEFIRE_STYLE_IDS).size).toBe(144);
for (const id of FREEFIRE_STYLE_IDS) expect(getStyleById(id), id).toBeDefined();
expect(TEXT_STYLES.length).toBe(1759);
const groups = FREEFIRE_FILTER_GROUPS.filter((g) => g.id!== "all" && g.id!== "safe");
expect(groups.map((g) => g.id)).toEqual(["pro", "gothic", "bold", "cute", "aesthetic", "framed"]);
for (const group of groups) expect(group.styleIds, group.id).toHaveLength(24);
const config = getGamingPageConfig("free-fire-stylish-name");
expect(config.seoTitle).toBe("Free Fire Stylish Name Generator for Free Fire Nickname Style");
expect(config.relatedToolUrls).toContain("/pubg-stylish-name");
for (const sample of ["Shadow", "Hello World 2026", "Hi BHRZ egho 019!"]) {
const outputs = FREEFIRE_STYLE_IDS.map((id) => getStyleById(id)!.transform(sample));
expect(new Set(outputs).size, sample).toBe(144);
}
});

it("safe set 12 honest; enclosed/zalgo/regional/upside-down risky", () => {
const safe = FREEFIRE_FILTER_GROUPS.find((g) => g.id === "safe")!;
expect(safe.styleIds).toHaveLength(12);
for (const id of safe.styleIds) {
expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
}
for (const id of ["squared", "negative-circle", "negative-squared", "regional-indicator", "zalgo", "upside-down"]) {
expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
}
});

it("12-char budget: dual visible/UTF-16 counting", () => {
expect(countFf("Shadow", 12)).toEqual({
visible: 6, utf16: 6, fitsVisible: true, fitsUtf16: true,
});
const styled = getStyleById("bold-sans")!.transform("ShadowFox123"); // 12 math letters
const count = countFf(styled, 12);
expect(count.visible).toBe(12);
expect(count.utf16).toBe(24);
expect(count.fitsVisible).toBe(true);
expect(count.fitsUtf16).toBe(false);
expect(fitsFfNick("『SHADOW』")).toBe(true);
expect(fitsFfNick("Shadow FF 12345")).toBe(false);
expect(FF_MODES.map((m) => [m.id, m.limit])).toEqual([
["nickname", 12], ["guild", 12], ["guild-tag", 4], ["bio", 50],
]);
});

it("auto-trim suggestion fits visible 12, drops frames first", () => {
expect(trimSuggestion("Shadow")).toBe("Shadow");
const framed = "꧁꧂ShadowFox12345꧁꧂";
const trimmed = trimSuggestion(framed);
expect(countUnicodeCharacters(trimmed)).toBeLessThanOrEqual(12);
expect(trimmed).toContain("Shadow");
expect(trimSuggestion("A".repeat(20))).toBe("A".repeat(12));
});

it("symbol picker: FF symbols with risk labels and length cost", () => {
const symbols = FF_SYMBOLS.map((s) => s.symbol);
for (const expected of ["★", "彡", "『", "』", "\u3010", "\u3011", "꧁", "꧂"]) {
expect(symbols).toContain(expected);
}
for (const item of FF_SYMBOLS) {
expect(countUnicodeCharacters(item.symbol)).toBe(1);
expect(["lower", "medium", "higher"]).toContain(item.risk);
}
expect(FF_SYMBOLS.find((s) => s.symbol === "꧁")!.risk).toBe("higher");
});

it("invisible spaces: both U+3164 and U+00A0 offered", () => {
expect(INVISIBLE_SPACES.map((s) => s.char.codePointAt(0))).toEqual([0x3164, 0x00a0]);
});

it("preset nicks fit 12 visible; generated presets from input", () => {
for (const group of FF_PRESET_NICKS) {
for (const name of group.names) {
expect(countUnicodeCharacters(name), name).toBeLessThanOrEqual(12);
}
}
expect(FF_PRESET_NICKS.map((g) => g.group)).toEqual(["Boys", "Girls", "Guild"]);
const generated = generatedPresets("Shadow");
expect(generated).toContain("『Shadow』");
expect(generated).toContain("Shadow彡");
expect(generatedPresets("")).toContain("『Shadow』");
});

it("24 gaming image fonts self-hosted in public/fonts/freefire", () => {
expect(FREEFIRE_IMAGE_FONTS).toHaveLength(24);
for (const font of FREEFIRE_IMAGE_FONTS) {
expect(existsSync(join(process.cwd(), "public", "fonts", "freefire", `${font.slug}.woff2`)), font.slug).toBe(true);
expect(["OFL", "Apache 2.0"]).toContain(font.licence);
}
});
});
