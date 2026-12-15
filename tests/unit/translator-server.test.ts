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
