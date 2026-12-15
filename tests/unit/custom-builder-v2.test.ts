import { describe, expect, it } from "vitest";
import {
  ALL_CURSIVE_DECORATIONS,
} from "@/lib/cursive/cursiveOptions";
import {
  BUILDER_BASE_ALPHABET_IDS,
  BUILDER_MARKS,
  BUILDER_RECIPES,
  DEFAULT_BUILDER_SETTINGS,
  applyBuilderCase,
  applyBuilderDigits,
  applyBuilderMarks,
  applyBuilderSpacing,
  composeBuilderText,
  decodeBuilderShare,
  encodeBuilderShare,
  parseSavedStyles,
  randomBuilderSettings,
  serializeSavedStyles,
  xWeightedLength,
  type BuilderSettings,
} from "@/lib/generators/custom-builder";
import { TEXT_STYLES } from "@/lib/unicode/registry";

const base: BuilderSettings = { ...DEFAULT_BUILDER_SETTINGS };

describe("Custom Style Generator builder logic", () => {
  it("offers at least 30 base alphabets, all real registry styles (except plain), and 31 frames", () => {
    expect(BUILDER_BASE_ALPHABET_IDS.length).toBeGreaterThanOrEqual(30);
    for (const id of BUILDER_BASE_ALPHABET_IDS) {
      if (id === "plain") continue;
      expect(
        TEXT_STYLES.some((s) => s.id === id),
        `base ${id} exists in registry`,
      ).toBe(true);
    }
    expect(ALL_CURSIVE_DECORATIONS).toHaveLength(31);
  });

  it("spacing inserts 0–3 spaces between styled letters only", () => {
    expect(applyBuilderSpacing("𝐀𝐛", 0)).toBe("𝐀𝐛");
    expect(applyBuilderSpacing("𝐀𝐛 𝐂", 1)).toBe("𝐀 𝐛 𝐂");
    expect(applyBuilderSpacing("𝐀𝐛", 3)).toBe("𝐀   𝐛");
    expect(applyBuilderSpacing("𝐀𝐛", 9)).toBe("𝐀   𝐛"); // clamped
    // Urdu stays contiguous (joining script must not be spaced apart)
    expect(applyBuilderSpacing("علی", 2)).toBe("علی");
    expect(applyBuilderSpacing("A🔥B", 1)).toBe("A🔥B");
  });

  it("case transforms: upper/lower/title/alternating/keep", () => {
    expect(applyBuilderCase("Hello World", "uppercase")).toBe("HELLO WORLD");
    expect(applyBuilderCase("Hello World", "lowercase")).toBe("hello world");
    expect(applyBuilderCase("hELLO wORLD", "title")).toBe("Hello World");
    expect(applyBuilderCase("Hello 123", "alternating")).toBe("hElLo 123");
    expect(applyBuilderCase("Hello", "keep")).toBe("Hello");
  });

  it("combining marks stack and touch styled Latin only", () => {
    const out = applyBuilderMarks("𝐀𝐛 علی", ["underline", "strikethrough"]);
    expect(out).toBe("𝐀̶̲𝐛̶̲ علی");
    expect(applyBuilderMarks("𝐀", [])).toBe("𝐀");
    expect(applyBuilderMarks("𝐀", ["not-a-mark"])).toBe("𝐀");
    expect(BUILDER_MARKS.length).toBeGreaterThanOrEqual(8);
  });

  it("digits modes: base/plain/superscript/subscript/circled", () => {
    expect(applyBuilderDigits("𝐀𝟏𝟐", "base")).toBe("𝐀𝟏𝟐");
    expect(applyBuilderDigits("𝐀𝟏𝟐", "plain")).toBe("𝐀12");
    expect(applyBuilderDigits("A12", "superscript")).toBe("A¹²");
    expect(applyBuilderDigits("A12", "subscript")).toBe("A₁₂");
    expect(applyBuilderDigits("A12", "circled")).toBe("A①②");
  });

  it("compose combines base + case + spacing + marks + frame + symbols", () => {
    const out = composeBuilderText(
      {
        baseStyleId: "bold",
        frameId: "crown",
        spacing: 1,
        caseMode: "uppercase",
        markIds: ["underline"],
        prefix: "★ ",
        suffix: "",
        digitsMode: "superscript",
      },
      "Nova 7",
    );
    expect(out).toBe("♛ ★ 𝐍̲ 𝐎̲ 𝐕̲ 𝐀̲ ⁷̲ ♛");
    expect(composeBuilderText(base, "   ")).toBe("");
    // Urdu + emoji preserved inside frame
    expect(
      composeBuilderText({ ...base, baseStyleId: "bold", frameId: "hearts" }, "علی 🔥"),
    ).toBe("♡ علی 🔥 ♡");
  });

  it("share link encodes and decodes settings + text, rejects junk", () => {
    const settings: BuilderSettings = {
      baseStyleId: "gothic",
      frameId: "crown-frame",
      spacing: 2,
      caseMode: "title",
      markIds: ["underline", "slash"],
      prefix: "★ ",
      suffix: " ★",
      digitsMode: "circled",
    };
    const encoded = encodeBuilderShare(settings, "Dark Knight 7");
    const decoded = decodeBuilderShare(`#${encoded}`);
    expect(decoded).not.toBeNull();
    expect(decoded!.settings).toEqual(settings);
    expect(decoded!.text).toBe("Dark Knight 7");
    expect(decodeBuilderShare("")).toBeNull();
    expect(decodeBuilderShare("#b=not-a-style")).toBeNull();
    // invalid frame/marks/case fall back safely
    const messy = decodeBuilderShare("#b=bold&f=nope&s=99&c=nope&m=underline,bogus&d=nope");
    expect(messy!.settings.frameId).toBe("none");
    expect(messy!.settings.spacing).toBe(3);
    expect(messy!.settings.caseMode).toBe("keep");
    expect(messy!.settings.markIds).toEqual(["underline"]);
    expect(messy!.settings.digitsMode).toBe("base");
  });

  it("saved styles serialize/parse with validation", () => {
    const saved = [
      { id: "1", name: "My Royal", settings: { ...base, baseStyleId: "gothic" } },
    ];
    expect(parseSavedStyles(serializeSavedStyles(saved))).toEqual(saved);
    expect(parseSavedStyles(null)).toEqual([]);
    expect(parseSavedStyles("not json")).toEqual([]);
    expect(parseSavedStyles('[{"id":1}]')).toEqual([]);
  });

  it("recipes produce distinct non-empty output; random stays valid", () => {
    const outputs = new Set(
      BUILDER_RECIPES.map((r) => composeBuilderText(r.settings, r.text)),
    );
    expect(BUILDER_RECIPES).toHaveLength(6);
    expect(outputs.size).toBe(6);
    for (const out of outputs) expect(out.length).toBeGreaterThan(3);

    let seed = 42;
    const rng = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    for (let i = 0; i < 50; i += 1) {
      const s = randomBuilderSettings(rng);
      expect(composeBuilderText(s, "Hello 123").length).toBeGreaterThan(0);
      expect(s.spacing).toBeGreaterThanOrEqual(0);
      expect(s.spacing).toBeLessThanOrEqual(3);
    }
  });

  it("X weighted length counts fancy letters double", () => {
    expect(xWeightedLength("Hello")).toBe(5);
    expect(xWeightedLength("𝐇𝐞𝐥𝐥𝐨")).toBe(10);
    expect(xWeightedLength("♡ Hello")).toBe(8); // ♡ U+2661 weighs 2
  });
});
