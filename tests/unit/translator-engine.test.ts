import { describe, expect, it } from "vitest";
import {
  PRESETS, decodeTranslator, emptyTranslator, encodeTranslator,
  pairsFromColumns, translate, type TranslatorDef,
} from "@/lib/translator/engine";

const def = (patch: Partial<TranslatorDef>): TranslatorDef => ({ ...emptyTranslator(), ...patch });

describe("translator engine", () => {
  it("phrases before words, priority top wins", () => {
    const d = def({
      words: [["thank", "fank"], ["you", "yuw"], ["hello", "hewwo"], ["hello", "second"]],
      phrases: [["thank you", "fank yuw very much"]],
    });
    expect(translate("thank you, hello!", d)).toBe("fank yuw very much, hewwo!");
  });

  it("case preservation and punctuation", () => {
    const d = def({ words: [["hello", "hewwo"], ["friend", "fwiend"]] });
    expect(translate("Hello, FRIEND... hello?", d)).toBe("Hewwo, FWIEND... hewwo?");
  });

  it("prefix suffix infix only when no word rule", () => {
    const d = def({
      words: [["running", "zooming"]],
      prefixes: [["un", "not-"]],
      suffixes: [["ing", "in'"]],
      infix: [["r", "w"]],
    });
    expect(translate("running walking unhappy carrot", d)).toBe("zooming walkin' not-happy cawrot");
  });

  it("reverse mapping", () => {
    const d = def({ words: [["hello", "hewwo"], ["friend", "fwiend"]],
      phrases: [["thank you", "fank yuw"]] });
    expect(translate("hewwo fwiend, fank yuw!", d, "reverse")).toBe("hello friend, thank you!");
  });

  it("presets work", () => {
    const uwu = PRESETS.find((p) => p.name === "UwU Speak")!;
    expect(translate("Hello friend, thank you!", uwu)).toBe("Hewwo fwiend, fank yuw!");
    const shake = PRESETS.find((p) => p.name === "Shakespeare Mini")!;
    expect(translate("Hello friend, you are welcome", shake)).toContain("Hail good fellow, thou art");
  });

  it("pairsFromColumns ignores blank and unmatched lines", () => {
    expect(pairsFromColumns("a\n\nb\nc", "1\n2\n3")).toEqual([["a", "1"], ["b", "3"]]);
  });

  it("encode/decode roundtrip incl unicode", async () => {
    const d = def({ name: "ٹیسٹ Translator", subtitle: "sub", lang1: "English", lang2: "اردو-ish",
      description: "desc 🎉", isPrivate: true, reverse: false,
      words: [["hello", "سلام"], ["friend", "دوست"]], phrases: [["thank you", "شکریہ"]] });
    const encoded = await encodeTranslator(d);
    const back = await decodeTranslator(encoded);
    expect(back).toMatchObject({ name: d.name, lang2: d.lang2, isPrivate: true, reverse: false });
    expect(back?.words).toEqual(d.words);
    expect(back?.phrases).toEqual(d.phrases);
    expect(await decodeTranslator("g.not-valid!!!")).toBeNull();
    expect(await decodeTranslator("")).toBeNull();
  });
});
