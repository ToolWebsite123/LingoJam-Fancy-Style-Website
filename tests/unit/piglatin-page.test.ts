import { describe, expect, it } from "vitest";
import {
  ALPHABET_EXAMPLES, decodePigLatin, decodeWord, encodePigLatin, encodeWord,
} from "@/lib/piglatin/piglatin";

describe("pig latin page", () => {
  it("encodes the audit reference phrase exactly (qu, caps, punctuation)", () => {
    expect(encodePigLatin("Hello world, string theory! Apple QUICK brown fox"))
      .toBe("Ellohay orldway, ingstray eorythay! Appleway ICKQUAY ownbray oxfay");
  });
  it("keeps qu together including squ, handles y", () => {
    expect(encodePigLatin("queen square rhythm yellow my fly"))
      .toBe("eenquay aresquay ythmrhay ellowyay ymay yflay");
  });
  it("dialects change vowel suffix only", () => {
    expect(encodePigLatin("apple eat", { dialect: "yay" })).toBe("appleyay eatyay");
    expect(encodePigLatin("apple", { dialect: "hay" })).toBe("applehay");
    expect(encodePigLatin("apple hello", { dialect: "ay" })).toBe("appleay ellohay");
  });
  it("first-letter mode and hyphens", () => {
    expect(encodePigLatin("string queen", { mode: "first-letter" })).toBe("tringsay ueenqay");
    expect(encodePigLatin("hello apple", { hyphens: true })).toBe("ello-hay apple-way");
  });
  it("preserves punctuation, digits, emoji, Urdu", () => {
    expect(encodePigLatin("Hi! 123 🎉 سلام")).toBe("Ihay! 123 🎉 سلام");
  });
  it("decodes reference back with ambiguity alternatives flagged", () => {
    const d = decodePigLatin("Ellohay orldway, ingstray eorythay! Appleway ICKQUAY ownbray oxfay");
    expect(d.output).toBe("Hello world, string theory! Apple QUICK brown fox");
    const theory = d.words.find((w) => w.word === "eorythay")!;
    expect(theory.primary).toBe("theory");
    expect(theory.alternatives).toContain("heoryt");
    expect(theory.ambiguous).toBe(true);
    const fox = d.words.find((w) => w.word === "oxfay")!;
    expect(fox.primary).toBe("fox");
    expect(fox.alternatives).toContain("oxf");
  });
  it("decodes hyphenated and qu words", () => {
    expect(decodePigLatin("ello-hay eenquay").output).toBe("hello queen");
    expect(decodeWord("appleway").primary).toBe("apple");
  });
  it("alphabet examples cover A-Z and encode", () => {
    expect(Object.keys(ALPHABET_EXAMPLES).length).toBe(26);
    expect(encodeWord("queen").rule).toBe("qu");
    expect(encodeWord("apple").rule).toBe("vowel");
  });
});
