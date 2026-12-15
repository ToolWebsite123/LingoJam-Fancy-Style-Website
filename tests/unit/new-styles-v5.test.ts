import { describe, expect, it } from "vitest";
import { getStyleById, getStylesByCategory, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import {
  toDottedBelow,
  toHeartBetween,
  toLenticular,
  toTildeBelow,
  toUpsideDown,
} from "@/lib/unicode/transforms";

describe("v5 new styles", () => {
  it("adds 16 new styles with a Gaming Names category (163 total after cursive expansion)", () => {
    expect(TEXT_STYLES.length).toBe(1052);
    const gaming = getStylesByCategory("gaming-names").map((s) => s.id);
    expect(gaming).toEqual(
      expect.arrayContaining([
        "gaming-royal-frame",
        "gaming-warrior",
        "gaming-sniper",
        "gaming-thunder",
        "gaming-crown-frame",
        "gaming-god-tag",
        "gaming-pharaoh-wings",
        // pre-existing exact matches, categorized instead of duplicated
        "star-decorated",
        "symbol-crown",
        "symbol-kaomoji",
      ]),
    );
    expect(gaming).toHaveLength(10);
  });

  it("puts 5 new gaming styles in Popular", () => {
    const popular = getStylesByCategory("popular").map((s) => s.id);
    for (const id of [
      "gaming-royal-frame",
      "gaming-warrior",
      "gaming-sniper",
      "gaming-crown-frame",
      "gaming-god-tag",
    ]) {
      expect(popular).toContain(id);
    }
    expect(popular).toHaveLength(25);
  });

  it("gaming wraps contain the input and preserve Urdu/emoji/numbers", () => {
    expect(getStyleById("gaming-royal-frame")!.transform("Text")).toBe(
      "꧁༺ 𝐓𝐞𝐱𝐭 ༻꧂",
    );
    expect(getStyleById("gaming-pharaoh-wings")!.transform("محمد 🔥 123")).toBe(
      "𓆩 محمد 🔥 123 𓆪",
    );
    expect(getStyleById("gaming-god-tag")!.transform("Text")).toContain("ᴳᵒᵈ");
  });

  it("combining marks apply to letters/digits only, not spaces/punct/Urdu/emoji", () => {
    expect(toDottedBelow("A b!")).toBe("A\u0324 b\u0324!");
    expect(toTildeBelow("A1 محمد 🔥")).toBe("A\u03301\u0330 محمد 🔥");
    expect(toDottedBelow("")).toBe("");
  });

  it("joining styles preserve unmapped characters", () => {
    expect(toHeartBetween("Text")).toBe("T♥e♥x♥t");
    expect(toHeartBetween("محمد 🔥")).toContain("محمد");
    expect(toHeartBetween("محمد 🔥")).toContain("🔥");
    expect(toLenticular("A b")).toBe("【A】 【b】");
  });

  it("upside down flips and reverses (existing style, no duplicate added)", () => {
    expect(toUpsideDown("Text")).toBe("ʇxǝ⊥");
    expect(TEXT_STYLES.filter((s) => s.id === "upside-down")).toHaveLength(1);
  });

  it("compatibility: pharaoh/combining risky, thunder/god usually", () => {
    expect(getStyleCompatibility(getStyleById("gaming-pharaoh-wings")!).level).toBe("risky");
    expect(getStyleCompatibility(getStyleById("dotted-below")!).level).toBe("risky");
    expect(getStyleCompatibility(getStyleById("tilde-below")!).level).toBe("risky");
    expect(getStyleCompatibility(getStyleById("gaming-thunder")!).level).toBe("usually");
    expect(getStyleCompatibility(getStyleById("gaming-god-tag")!).level).toBe("usually");
  });
});
