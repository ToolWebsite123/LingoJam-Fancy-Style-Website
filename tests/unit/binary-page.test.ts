import { describe, expect, it } from "vitest";
import {
  ASCII_CHART, byteBreakdown, decodeBinary, formatBytes, textToBytes,
} from "@/lib/binary/binary";

describe("binary page", () => {
  it("encodes Hello 123 as UTF-8 bytes", () => {
    expect(formatBytes(textToBytes("Hello 123"), "Hello 123").binary).toBe(
      "01001000 01100101 01101100 01101100 01101111 00100000 00110001 00110010 00110011",
    );
  });
  it("encodes emoji + Urdu as true UTF-8 (12 bytes), not truncated UTF-16", () => {
    const text = "😀سلام";
    expect(textToBytes(text).length).toBe(12);
    expect(formatBytes(textToBytes(text), text).binary).toBe(
      "11110000 10011111 10011000 10000000 11011000 10110011 11011001 10000100 11011000 10100111 11011001 10000101",
    );
    expect(decodeBinary(formatBytes(textToBytes(text), text).binary).text).toBe(text);
  });
  it("formats hex/octal/decimal/base64/codepoints", () => {
    const f = formatBytes(textToBytes("Hello 123"), "Hello 123");
    expect(f.hex).toBe("48 65 6C 6C 6F 20 31 32 33");
    expect(f.octal).toBe("110 145 154 154 157 040 061 062 063");
    expect(f.decimal).toBe("72 101 108 108 111 32 49 50 51");
    expect(f.base64).toBe("SGVsbG8gMTIz");
    expect(f.codepoints).toContain("U+0048");
  });
  it("separator options incl. 0b prefix and none", () => {
    expect(formatBytes(textToBytes("Hi"), "Hi", "prefix0b").binary).toBe("0b01001000 0b01101001");
    expect(formatBytes(textToBytes("Hi"), "Hi", "none").binary).toBe("0100100001101001");
    expect(formatBytes(textToBytes("Hi"), "Hi", "comma").binary).toContain(", ");
    expect(formatBytes(textToBytes("Hi"), "Hi", "newline").binary).toContain("\n");
  });
  it("decodes separated, continuous, comma and 0b forms", () => {
    expect(decodeBinary("01001000 01101001").text).toBe("Hi");
    expect(decodeBinary("0100100001101001").text).toBe("Hi");
    expect(decodeBinary("01001000, 01101001").text).toBe("Hi");
    expect(decodeBinary("0b01001000 0b01101001").text).toBe("Hi");
    expect(decodeBinary("01001000\n01101001").text).toBe("Hi");
  });
  it("validation reports bad group and position, no garbage output", () => {
    const d = decodeBinary("01001000 0110100 2");
    expect(d.text).toBe("");
    expect(d.errors.join(" ")).toContain("Group 2");
    expect(d.errors.join(" ")).toContain("7 bits");
    expect(d.errors.join(" ")).toContain("Group 3");
    expect(decodeBinary("010010000110100").errors.join(" ")).toContain("incomplete");
    expect(decodeBinary("01001002").errors.join(" ")).toContain("position 8");
  });
  it("invalid UTF-8 byte sequence is an error, bytes preserved", () => {
    const d = decodeBinary("11110000 10011111");
    expect(d.text).toBe("");
    expect(d.bytes.length).toBe(2);
    expect(d.errors.join(" ")).toContain("UTF-8");
  });
  it("byte breakdown shows multi-byte characters honestly", () => {
    const rows = byteBreakdown("A😀");
    expect(rows[0]!.bytes).toEqual([65]);
    expect(rows[1]!.bytes.length).toBe(4);
    expect(rows[1]!.codepoint).toBe("U+1F600");
  });
  it("ASCII chart covers 32-126 correctly", () => {
    expect(ASCII_CHART.length).toBe(95);
    expect(ASCII_CHART[0]).toMatchObject({ decimal: 32, binary: "00100000" });
    expect(ASCII_CHART.find((e) => e.char === "A")?.binary).toBe("01000001");
    expect(ASCII_CHART[94]!.decimal).toBe(126);
  });
});
