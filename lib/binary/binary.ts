export type BinarySeparatorId = "space" | "none" | "comma" | "newline" | "prefix0b";

export const BINARY_SEPARATORS: readonly { id: BinarySeparatorId; label: string }[] = [
  { id: "space", label: "Space" },
  { id: "none", label: "None (continuous)" },
  { id: "comma", label: "Comma" },
  { id: "newline", label: "New line" },
  { id: "prefix0b", label: "0b prefix" },
] as const;

export function textToBytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function joinParts(parts: string[], separator: BinarySeparatorId, prefix = ""): string {
  if (separator === "none") return parts.join("");
  if (separator === "comma") return parts.join(", ");
  if (separator === "newline") return parts.join("\n");
  if (separator === "prefix0b" && prefix) return parts.map((p) => prefix + p).join(" ");
  return parts.join(" ");
}

export interface BinaryFormats {
  binary: string;
  hex: string;
  octal: string;
  decimal: string;
  base64: string;
  codepoints: string;
}

export const FORMAT_DEFS: readonly { id: keyof BinaryFormats; name: string; hint: string }[] = [
  { id: "binary", name: "Binary (Base 2)", hint: "8 bits per UTF-8 byte" },
  { id: "hex", name: "Hexadecimal (Base 16)", hint: "2 hex digits per byte" },
  { id: "octal", name: "Octal (Base 8)", hint: "3 octal digits per byte" },
  { id: "decimal", name: "Decimal (Base 10)", hint: "Byte values 0–255" },
  { id: "base64", name: "Base64", hint: "Compact byte encoding" },
  { id: "codepoints", name: "Unicode Code Points", hint: "U+ value per character" },
] as const;

export function formatBytes(
  bytes: Uint8Array,
  text: string,
  separator: BinarySeparatorId = "space",
): BinaryFormats {
  const list = [...bytes];
  return {
    binary: joinParts(list.map((b) => b.toString(2).padStart(8, "0")), separator, "0b"),
    hex: joinParts(list.map((b) => b.toString(16).toUpperCase().padStart(2, "0")), separator === "prefix0b" ? "space" : separator),
    octal: joinParts(list.map((b) => b.toString(8).padStart(3, "0")), separator === "prefix0b" ? "space" : separator),
    decimal: joinParts(list.map((b) => String(b)), separator === "prefix0b" ? "space" : separator),
    base64: bytesToBase64(bytes),
    codepoints: joinParts(
      [...text].map((ch) => `U+${(ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`),
      separator === "prefix0b" ? "space" : separator,
    ),
  };
}

export interface DecodeResult {
  text: string;
  bytes: Uint8Array;
  errors: string[];
}

export function decodeBinary(input: string): DecodeResult {
  const raw = input.trim();
  if (!raw) return { text: "", bytes: new Uint8Array(), errors: [] };

  const errors: string[] = [];
  const bytes: number[] = [];
  const hasSeparator = /[\s,;]/.test(raw) || /0b/i.test(raw);

  if (!hasSeparator) {
    const badIndex = raw.search(/[^01]/);
    if (badIndex >= 0) {
      errors.push(
        `Invalid character "${raw[badIndex]}" at position ${badIndex + 1} — binary can only contain 0 and 1.`,
      );
      return { text: "", bytes: new Uint8Array(), errors };
    }
    if (raw.length % 8 !== 0) {
      const group = Math.floor(raw.length / 8) + 1;
      errors.push(
        `Group ${group} is incomplete: ${raw.length % 8} of 8 bits at the end (total ${raw.length} bits is not a multiple of 8).`,
      );
      return { text: "", bytes: new Uint8Array(), errors };
    }
    for (let i = 0; i < raw.length; i += 8) bytes.push(parseInt(raw.slice(i, i + 8), 2));
  } else {
    const tokens = raw.split(/[\s,;]+/).filter(Boolean);
    let searchFrom = 0;
    tokens.forEach((token, idx) => {
      const pos = input.indexOf(token, searchFrom);
      searchFrom = pos + token.length;
      const group = idx + 1;
      const bits = token.replace(/^0b/i, "");
      if (!/^[01]+$/.test(bits)) {
        const bad = bits.search(/[^01]/);
        errors.push(
          `Group ${group} ("${token}") has invalid character "${bits[bad] ?? ""}" at position ${pos + bad + 1} — only 0 and 1 are allowed.`,
        );
        return;
      }
      if (bits.length !== 8) {
        errors.push(
          `Group ${group} ("${token}") has ${bits.length} bits at position ${pos + 1} — each byte must be exactly 8 bits.`,
        );
        return;
      }
      bytes.push(parseInt(bits, 2));
    });
    if (errors.length > 0) return { text: "", bytes: new Uint8Array(bytes), errors };
  }

  const byteArray = new Uint8Array(bytes);
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(byteArray);
    return { text, bytes: byteArray, errors: [] };
  } catch {
    return {
      text: "",
      bytes: byteArray,
      errors: ["These bytes are not a valid UTF-8 sequence, so they cannot be shown as text. Check for a missing or extra byte."],
    };
  }
}

export interface ByteBreakdownRow {
  char: string;
  displayChar: string;
  codepoint: string;
  bytes: number[];
  binary: string;
  hex: string;
  octal: string;
  decimal: string;
}

export function byteBreakdown(text: string): ByteBreakdownRow[] {
  return [...text].map((char) => {
    const bytes = [...textToBytes(char)];
    return {
      char,
      displayChar: char === " " ? "␣" : char === "\n" ? "↵" : char === "\t" ? "⇥" : char,
      codepoint: `U+${(char.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`,
      bytes,
      binary: bytes.map((b) => b.toString(2).padStart(8, "0")).join(" "),
      hex: bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" "),
      octal: bytes.map((b) => b.toString(8).padStart(3, "0")).join(" "),
      decimal: bytes.join(" "),
    };
  });
}

export interface AsciiEntry {
  char: string;
  displayChar: string;
  decimal: number;
  hex: string;
  octal: string;
  binary: string;
}

export const ASCII_CHART: readonly AsciiEntry[] = Array.from({ length: 95 }, (_, i) => {
  const decimal = i + 32;
  const char = String.fromCharCode(decimal);
  return {
    char,
    displayChar: char === " " ? "Space" : char,
    decimal,
    hex: decimal.toString(16).toUpperCase().padStart(2, "0"),
    octal: decimal.toString(8).padStart(3, "0"),
    binary: decimal.toString(2).padStart(8, "0"),
  };
});
