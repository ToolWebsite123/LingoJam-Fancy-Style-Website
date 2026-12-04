import {
  countUnicodeCharacters,
  getMaxCombiningMarksPerCharacter,
} from "@/lib/unicode/limits";
import type {
  CompatibilityEvaluation,
  CompatibilityStatus,
  CompatibilityTargetId,
  CompatibilityTargetMeta,
} from "@/types/compatibility";

/**
 * PRD Section 5.2 — Compatibility data maintained strictly separately from the
 * Unicode transformation engine. Never claims universal support without testing;
 * classifies each check honestly into Supported, Partially supported,
 * Not verified, or Potentially unsupported.
 */
export const COMPATIBILITY_TARGETS: readonly CompatibilityTargetMeta[] = [
  {
    id: "android",
    label: "Android",
    kind: "os",
    caveat:
      "Modern Android (11+) bundles Noto Sans Math & Symbols; older devices vary by manufacturer font pack.",
  },
  {
    id: "iphone",
    label: "iPhone",
    kind: "os",
    caveat:
      "Modern iOS renders standard Mathematical Alphanumeric and common geometric symbols cleanly; extended script ornaments vary by iOS version.",
  },
  {
    id: "windows",
    label: "Windows",
    kind: "os",
    caveat:
      "Windows 10/11 uses Cambria Math and Segoe UI Symbol fallback; some enclosed or regional script brackets vary by browser.",
  },
  {
    id: "discord",
    label: "Discord",
    kind: "social",
    caveat:
      "Discord supports most Unicode in Display Names, Bios, and Channels; server AutoMod filters may block heavy combining marks.",
  },
  {
    id: "instagram",
    label: "Instagram",
    kind: "social",
    caveat:
      "Works in Name, Bio, Captions, and Comments (not @handles). Astral symbols may count as 2 characters toward the 150-character bio cap.",
  },
  {
    id: "free-fire",
    label: "Free Fire",
    kind: "game",
    caveat:
      "In-game bundled fonts omit several extended Unicode blocks, and rename fields enforce strict length limits and symbol policies.",
  },
  {
    id: "pubg-bgmi",
    label: "PUBG/BGMI",
    kind: "game",
    caveat:
      "In-game rename filters restrict several combining marks and rare Unicode blocks; always preview before consuming a Rename Card.",
  },
] as const;

const STATUS_LABELS: Record<CompatibilityStatus, string> = {
  supported: "Supported",
  "partially-supported": "Partially supported",
  "not-verified": "Not verified",
  "potentially-unsupported": "Potentially unsupported",
};

const COMBINING_MARK_REGEX = /\p{M}/u;
// Javanese (꧁ ꧂), Tibetan (༺ ༻), CJK ornament rare glyphs (亗), regional enclosed blocks
const EXTENDED_SCRIPT_ORNAMENT_REGEX = /[\u0F00-\u0FFF\uA980-\uA9DF\u4E00-\u9FFF\u{1F100}-\u{1F1FF}]/u;
const MATHEMATICAL_ALPHA_REGEX = /[\u{1D400}-\u{1D7FF}]/u;
const LETTERLIKE_EXCEPTION_REGEX = /[\u2100-\u214F]/u;
const NON_LATIN_SCRIPT_REGEX = /[\u0600-\u06FF\u0750-\u077F\u0900-\u097F]/u;
const FULLWIDTH_REGEX = /[\uFF01-\uFF60]/u;

export function getCompatibilityTarget(
  id: CompatibilityTargetId,
): CompatibilityTargetMeta {
  return (
    COMPATIBILITY_TARGETS.find((item) => item.id === id) ??
    COMPATIBILITY_TARGETS[0]!
  );
}

/**
 * Evaluates a rendered Unicode text string against a selected device/platform
 * using transparent Unicode block inspection (no fabricated guarantees).
 */
export function evaluateTextCompatibility(
  text: string,
  targetId: CompatibilityTargetId,
): CompatibilityEvaluation {
  const target = getCompatibilityTarget(targetId);
  const trimmed = text.trim();
  const characterCount = countUnicodeCharacters(trimmed);
  const utf16Length = trimmed.length;

  const hasCombiningMarks = COMBINING_MARK_REGEX.test(trimmed);
  const maxCombining = getMaxCombiningMarksPerCharacter(trimmed);
  const hasAstralGlyphs =
    MATHEMATICAL_ALPHA_REGEX.test(trimmed) ||
    Array.from(trimmed).some((ch) => (ch.codePointAt(0) ?? 0) > 0xffff);
  const hasExtendedSymbols = EXTENDED_SCRIPT_ORNAMENT_REGEX.test(trimmed);
  const hasLetterlike = LETTERLIKE_EXCEPTION_REGEX.test(trimmed);
  const hasNonLatin = NON_LATIN_SCRIPT_REGEX.test(trimmed);
  const hasFullwidth = FULLWIDTH_REGEX.test(trimmed);

  const reasons: string[] = [];
  let status: CompatibilityStatus = "supported";

  if (trimmed.length === 0) {
    return {
      target,
      status: "not-verified",
      statusLabel: STATUS_LABELS["not-verified"],
      summary: "Enter or paste styled text above to inspect Unicode compatibility.",
      reasons: [target.caveat],
      hasCombiningMarks: false,
      hasAstralGlyphs: false,
      hasExtendedSymbols: false,
      characterCount: 0,
      utf16Length: 0,
    };
  }

  // Heavy combining marks (Zalgo / Glitch)
  if (hasCombiningMarks && maxCombining >= 2) {
    reasons.push(
      `Contains stacked Unicode combining marks (up to ${maxCombining} per character), which some apps clip or filter.`,
    );
    if (target.kind === "game") {
      status = "potentially-unsupported";
    } else if (target.id === "instagram" || target.id === "discord") {
      status = "partially-supported";
    } else {
      status = "partially-supported";
    }
  }

  // Extended script ornaments (Javanese wings, Tibetan marks, enclosed squares)
  if (hasExtendedSymbols) {
    reasons.push(
      "Uses extended script or enclosed Unicode symbols whose glyph coverage depends on installed system or game fonts.",
    );
    if (target.kind === "game") {
      status =
        status === "potentially-unsupported"
          ? "potentially-unsupported"
          : "not-verified";
    } else if (status === "supported") {
      status = "partially-supported";
    }
  }

  // Mathematical Alphanumeric Symbols (astral plane U+1D400+)
  if (hasAstralGlyphs) {
    reasons.push(
      "Contains astral-plane Unicode characters (2 UTF-16 code units each), which count double in some length-limited fields.",
    );
    if (target.kind === "game") {
      status =
        status === "potentially-unsupported"
          ? "potentially-unsupported"
          : "not-verified";
      reasons.push(
        `${target.label} uses custom in-game fonts and strict rename validation—verify directly inside the game client.`,
      );
    } else if (hasLetterlike && status === "supported") {
      status = "partially-supported";
      reasons.push(
        "Mixes Mathematical Alphanumeric and Letterlike Symbols (e.g., ℯ, ℊ, ℎ, ℛ); minor stroke weight differences can occur across fonts.",
      );
    }
  }

  // Game length checks (honest advisory without pretending fixed official rules never change)
  if (target.kind === "game" && characterCount > 14) {
    reasons.push(
      `Length is ${characterCount} characters; many mobile battle-royale username fields cap names around 12–14 characters.`,
    );
    if (status === "supported") {
      status = "partially-supported";
    }
  }

  if (target.id === "instagram" && utf16Length > 150) {
    reasons.push(
      `UTF-16 length is ${utf16Length} units, which exceeds Instagram's 150-character bio limit.`,
    );
    status = "partially-supported";
  }

  if (hasNonLatin) {
    reasons.push(
      "Contains non-Latin script characters (such as Urdu, Arabic, or Hindi), which are preserved untouched rather than mapped to Latin math alphabets.",
    );
  }

  if (hasFullwidth && status === "supported") {
    reasons.push(
      "Uses Basic Multilingual Plane Fullwidth forms (U+FF00 block), which have broad cross-platform font coverage.",
    );
  }

  if (reasons.length === 0) {
    reasons.push(
      "Uses standard widely bundled Unicode characters with no heavy combining marks detected.",
    );
  }

  reasons.push(target.caveat);

  const summaries: Record<CompatibilityStatus, string> = {
    supported: `Likely supported on modern ${target.label}, though exact glyph appearance varies by installed OS fonts.`,
    "partially-supported": `Partially supported on ${target.label} — some glyphs, line heights, or character limits may behave differently.`,
    "not-verified": `Not verified inside live ${target.label} client builds — preview inside ${target.label} before saving.`,
    "potentially-unsupported": `Potentially unsupported or blocked on ${target.label} due to stacked combining marks or restricted symbols.`,
  };

  return {
    target,
    status,
    statusLabel: STATUS_LABELS[status],
    summary: summaries[status],
    reasons,
    hasCombiningMarks,
    hasAstralGlyphs,
    hasExtendedSymbols,
    characterCount,
    utf16Length,
  };
}

