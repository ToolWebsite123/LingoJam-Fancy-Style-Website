/**
 * PRD Section 5.2 — Compatibility data types (maintained separately from the
 * transformation engine). Full interactive Compatibility Checker ships in Phase 4.
 */
export type CompatibilityPlatform =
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

export interface PlatformCompatibilityRecord {
  platform: CompatibilityPlatform;
  status: CompatibilityStatus;
  note?: string;
}

