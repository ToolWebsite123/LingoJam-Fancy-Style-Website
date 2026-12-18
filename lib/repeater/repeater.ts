import { platformLimit } from "@/lib/platform-limits";
export type RepeatMode = "whole" | "line" | "word" | "char";
export type Numbering = "none" | "dot" | "paren" | "hash" | "suffix";
export type SeparatorId = "newline" | "space" | "comma" | "blank" | "none" | "custom";

export interface RepeaterOptions {
  count: number;
  mode: RepeatMode;
  separator: SeparatorId;
  customSeparator: string;
  numbering: Numbering;
  prefix: string;
  suffix: string;
  trim: boolean;
}

export const MAX_REPEATS = 50_000;
export const MAX_OUTPUT_CHARS = 5_000_000;
export const PREVIEW_CHARS = 5_000;

export const SEPARATORS: { id: SeparatorId; label: string; value: string }[] = [
  { id: "newline", label: "New line", value: "\n" },
  { id: "space", label: "Space", value: " " },
  { id: "comma", label: "Comma", value: ", " },
  { id: "blank", label: "Blank line", value: "\n\n" },
  { id: "none", label: "Nothing", value: "" },
  { id: "custom", label: "Custom", value: "" },
];

export const NUMBERING_OPTIONS: { id: Numbering; label: string }[] = [
  { id: "none", label: "No numbers" },
  { id: "dot", label: "1. text" },
  { id: "paren", label: "1) text" },
  { id: "hash", label: "#1 text" },
  { id: "suffix", label: "text 1" },
];

export const MODE_OPTIONS: { id: RepeatMode; label: string }[] = [
  { id: "whole", label: "Whole text" },
  { id: "line", label: "Each line" },
  { id: "word", label: "Each word" },
  { id: "char", label: "Each character" },
];

export const PLATFORMS: { id: string; label: string; limit: number }[] = [
  { id: "whatsapp", label: "WhatsApp message", limit: platformLimit("whatsappMessage") },
  { id: "x", label: "X post", limit: platformLimit("xPost") },
  { id: "instagram", label: "Instagram caption", limit: platformLimit("instagramCaption") },
  { id: "discord", label: "Discord message", limit: platformLimit("discordMessage") },
  { id: "tiktok", label: "TikTok caption", limit: 2_200 },
  { id: "sms", label: "SMS (single)", limit: platformLimit("smsSingle") },
];

export const PRESETS: { label: string; text: string; count: number }[] = [
  { label: "❤️ ×100", text: "❤️", count: 100 },
  { label: "🔥 ×50", text: "🔥", count: 50 },
  { label: "Good night 🌙", text: "Good night 🌙", count: 100 },
  { label: "Thank you 🙏", text: "Thank you 🙏", count: 50 },
  { label: "Happy Birthday 🎉", text: "Happy Birthday 🎉", count: 20 },
  { label: "GG", text: "GG", count: 100 },
  { label: "I love you", text: "I love you", count: 100 },
  { label: "★ ×500", text: "★", count: 500 },
];

/** Custom separator with \n / \t escapes; spaces are kept exactly. */
export function resolveSeparator(opts: RepeaterOptions): string {
  if (opts.separator === "custom") {
    return opts.customSeparator.replace(/\\n/g, "\n").replace(/\\t/g, "\t");
  }
  return SEPARATORS.find((s) => s.id === opts.separator)?.value ?? "\n";
}

export function repeatUnits(input: string, mode: RepeatMode, trim: boolean): string[] {
  const text = trim ? input.trim() : input;
  if (!text) return [];
  switch (mode) {
    case "line":
      return text.split("\n").map((l) => (trim ? l.trim() : l)).filter((l) => l.length > 0);
    case "word":
      return text.split(/\s+/).filter(Boolean);
    case "char": {
      try {
        return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)]
          .map((s) => s.segment)
          .filter((c) => !trim || c.trim().length > 0);
      } catch {
        return [...text].filter((c) => !trim || c.trim().length > 0);
      }
    }
    default:
      return [text];
  }
}

function formatItem(unit: string, index: number, opts: RepeaterOptions): string {
  const core = `${opts.prefix}${unit}${opts.suffix}`;
  switch (opts.numbering) {
    case "dot": return `${index}. ${core}`;
    case "paren": return `${index}) ${core}`;
    case "hash": return `#${index} ${core}`;
    case "suffix": return `${core} ${index}`;
    default: return core;
  }
}

const numberingExtra = (n: Numbering) => (n === "none" ? 0 : n === "hash" ? 2 : 2);

/** Exact output length (UTF-16 units) for a repeat count, without building it. */
export function outputLength(input: string, opts: RepeaterOptions, count: number): number {
  const units = repeatUnits(input, opts.mode, opts.trim);
  if (units.length === 0 || count <= 0) return 0;
  const sep = resolveSeparator(opts).length;
  const items = units.length * count;
  const basePerCycle = units.reduce(
    (sum, u) => sum + opts.prefix.length + u.length + opts.suffix.length, 0,
  );
  let total = basePerCycle * count + sep * (items - 1);
  if (opts.numbering !== "none") {
    // sum of digit lengths 1..items + fixed extra chars per item
    let digits = 0;
    let start = 1;
    let len = 1;
    while (start <= items) {
      const end = Math.min(items, 10 ** len - 1);
      digits += (end - start + 1) * len;
      start = end + 1;
      len += 1;
    }
    total += digits + numberingExtra(opts.numbering) * items;
  }
  return total;
}

export interface RepeatResult {
  output: string;
  preview: string;
  truncatedPreview: boolean;
  requestedCount: number;
  effectiveCount: number;
  clamped: boolean;
  totalItems: number;
  stats: { chars: number; words: number; lines: number; bytes: number };
}

const WORD_RE = /[\p{L}\p{N}]+/gu;
const countWords = (s: string) => (s.match(WORD_RE) ?? []).length;

export function buildRepeat(input: string, opts: RepeaterOptions): RepeatResult {
  const requestedCount = Math.max(0, Math.floor(opts.count) || 0);
  let effectiveCount = Math.min(requestedCount, MAX_REPEATS);
  // Safety cap on total output size — explicit via `clamped`, never silent.
  while (effectiveCount > 0 && outputLength(input, opts, effectiveCount) > MAX_OUTPUT_CHARS) {
    effectiveCount = Math.floor(effectiveCount / 2);
  }
  const units = repeatUnits(input, opts.mode, opts.trim);
  const sep = resolveSeparator(opts);
  const parts: string[] = [];
  let index = 0;
  for (const unit of units) {
    for (let i = 0; i < effectiveCount; i += 1) {
      index += 1;
      parts.push(formatItem(unit, index, opts));
    }
  }
  const output = parts.join(sep);
  const wordsPerItem =
    units.reduce((sum, u) => sum + countWords(u), 0) * effectiveCount +
    (countWords(opts.prefix) + countWords(opts.suffix)) * index;
  return {
    output,
    preview: output.slice(0, PREVIEW_CHARS),
    truncatedPreview: output.length > PREVIEW_CHARS,
    requestedCount,
    effectiveCount,
    clamped: effectiveCount !== requestedCount,
    totalItems: index,
    stats: {
      chars: output.length,
      words: wordsPerItem,
      lines: output ? output.split("\n").length : 0,
      bytes: new TextEncoder().encode(output).length,
    },
  };
}

/** Largest repeat count whose output fits within `limit` characters. */
export function fitCount(input: string, opts: RepeaterOptions, limit: number): number {
  if (limit <= 0 || outputLength(input, opts, 1) > limit) return 0;
  let lo = 1;
  let hi = MAX_REPEATS;
  if (outputLength(input, opts, hi) <= limit) return hi;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (outputLength(input, opts, mid) <= limit) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
