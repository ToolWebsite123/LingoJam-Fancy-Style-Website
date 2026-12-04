export type CompatibilityTargetId =
  | "android"
  | "iphone"
  | "windows"
  | "discord"
  | "instagram"
  | "free-fire"
  | "pubg-bgmi";

export type CompatibilityStatus =
  | "supported"
  | "partially-supported"
  | "not-verified"
  | "potentially-unsupported";

export interface CompatibilityTargetMeta {
  id: CompatibilityTargetId;
  label: string;
  kind: "os" | "social" | "game";
  caveat: string;
}

export interface CompatibilityEvaluation {
  target: CompatibilityTargetMeta;
  status: CompatibilityStatus;
  statusLabel: string;
  summary: string;
  reasons: readonly string[];
  hasCombiningMarks: boolean;
  hasAstralGlyphs: boolean;
  hasExtendedSymbols: boolean;
  characterCount: number;
  utf16Length: number;
}
