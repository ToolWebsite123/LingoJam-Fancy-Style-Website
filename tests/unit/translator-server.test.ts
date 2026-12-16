import { describe, expect, it } from "vitest";
import {
  RESERVED_SLUGS, generateEditToken, hashToken, slugify, stripHtml,
  timingSafeEqual, validateTranslatorInput,
} from "@/lib/translator/server";

const base = {
  name: "UwU Speak!", lang1: "English", lang2: "UwU",
  words: [["hello", "hewwo"]],
};

describe("published translator validation", () => {
  it("accepts a valid translator and strips HTML", () => {
    const r = validateTranslatorInput({
      ...base, description: "<b>Cute</b><script>alert(1)</script> translator",
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.description).not.toContain("<");
      expect(r.value.def.words).toEqual([["hello", "hewwo"]]);
    }
  });
  it("rejects honeypot, missing name, long name, no rules, half rows", () => {
    expect(validateTranslatorInput({ ...base, website: "spam" }).ok).toBe(false);
    expect(validateTranslatorInput({ ...base, name: "" }).ok).toBe(false);
    expect(validateTranslatorInput({ ...base, name: "x".repeat(81) }).ok).toBe(false);
    expect(validateTranslatorInput({ ...base, words: [] }).ok).toBe(false);
    expect(validateTranslatorInput({ ...base, words: [["hello", ""]] }).ok).toBe(false);
    expect(validateTranslatorInput(null).ok).toBe(false);
  });
  it("rejects more than 2000 rule lines", () => {
    const words = Array.from({ length: 2001 }, (_, i) => [`w${i}`, `x${i}`]);
    expect(validateTranslatorInput({ ...base, words }).ok).toBe(false);
  });
  it("slugifies names and reserves existing routes", () => {
    expect(slugify("UwU Speak!")).toBe("uwu-speak");
    expect(slugify("English to Shakespearean")).toBe("english-to-shakespearean");
    expect(slugify("!!!")).toBe("translator");
    expect(RESERVED_SLUGS.has("fancy-text-generator")).toBe(true);
    expect(RESERVED_SLUGS.has("create-translator")).toBe(true);
    expect(RESERVED_SLUGS.has("api")).toBe(true);
  });
  it("edit tokens are random, hashed, and compared safely", async () => {
    const a = generateEditToken(), b = generateEditToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(40);
    const hash = await hashToken(a);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain(a);
    expect(timingSafeEqual(hash, await hashToken(a))).toBe(true);
    expect(timingSafeEqual(hash, await hashToken(b))).toBe(false);
    expect(stripHtml("<p>hi</p>")).toBe("hi");
  });
});

describe("regex/appearance/suggestion validation + official seeds", () => {
  it("rejects unsafe regex, accepts safe regex + appearance + ordering", async () => {
    const { validateSuggestionInput } = await import("@/lib/translator/server");
    expect(validateTranslatorInput({ ...base, regex: [["(a+)+$", "x"]] }).ok).toBe(false);
    expect(validateTranslatorInput({ ...base, regex: [["[bad", "x"]] }).ok).toBe(false);
    const ok = validateTranslatorInput({
      ...base, regex: [["rain", "cake"]],
      appearance: { theme: "ocean", fontSize: "xl" }, ordering: "{{2}} {{1}}",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.value.appearance).toEqual({ theme: "ocean", fontSize: "xl" });
      expect(ok.value.def.regex).toEqual([["rain", "cake"]]);
    }
    const badTheme = validateTranslatorInput({ ...base, appearance: { theme: "evil", fontSize: "99" } });
    expect(badTheme.ok && badTheme.value.appearance.theme).toBe("burgundy");
    expect(validateTranslatorInput({ ...base, ordering: "drop table" }).ok).toBe(false);
    expect(validateSuggestionInput({ fromWord: "cat", toWord: "kitty" }).ok).toBe(true);
    expect(validateSuggestionInput({ fromWord: "", toWord: "x" }).ok).toBe(false);
    expect(validateSuggestionInput({ fromWord: "a", toWord: "b", website: "spam" }).ok).toBe(false);
    expect(validateSuggestionInput({ fromWord: "x".repeat(81), toWord: "b" }).ok).toBe(false);
  });

  it("official seed data: 10 translators, 30+ words each, unique slugs", async () => {
    const officials = (await import("@/lib/translator/official.json")).default;
    expect(officials).toHaveLength(10);
    const slugs = new Set<string>();
    for (const t of officials) {
      expect(t.words.length).toBeGreaterThanOrEqual(30);
      expect(t.phrases.length).toBeGreaterThanOrEqual(4);
      expect(t.description.length).toBeGreaterThan(60);
      const slug = slugify(t.name);
      expect(slugs.has(slug)).toBe(false);
      slugs.add(slug);
      // every official passes publish validation
      expect(validateTranslatorInput(t).ok).toBe(true);
    }
  });
});
