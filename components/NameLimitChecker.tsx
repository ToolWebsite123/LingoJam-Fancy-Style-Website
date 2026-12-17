"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, CheckCircle2, Info, Ruler, X } from "lucide-react";
import { countUnicodeCharacters } from "@/lib/unicode/limits";
import { cn } from "@/lib/utils/cn";

/**
 * Name-limit checker for the limits users actually hit in games/apps.
 * Games commonly count UTF-16 code units, so most fancy Unicode letters
 * (surrogate pairs) count as 2 — a 12-letter styled name can use 24 units
 * and get rejected. We show BOTH the visible character count and the
 * UTF-16 unit count of the current input, and judge fit by UTF-16 units.
 */
export const NAME_LIMIT_PLATFORMS = [
  { id: "free-fire", label: "Free Fire name", limit: 12 },
  { id: "pubg-bgmi", label: "PUBG / BGMI name", limit: 14 },
  { id: "roblox-display", label: "Roblox display name", limit: 20 },
  { id: "discord", label: "Discord nickname", limit: 32 },
  { id: "whatsapp", label: "WhatsApp name", limit: 25 },
  { id: "instagram-bio", label: "Instagram bio", limit: 150 },
  { id: "tiktok-nickname", label: "TikTok nickname", limit: 30 },
  { id: "tiktok-bio", label: "TikTok bio", limit: 80 },
  { id: "facebook-bio", label: "Facebook bio", limit: 101 },
  { id: "x-bio", label: "X bio", limit: 160 },
  { id: "x-name", label: "X display name", limit: 50 },
] as const;

export type NameLimitPlatformId = (typeof NAME_LIMIT_PLATFORMS)[number]["id"];

export function evaluateNameLimit(text: string, limit: number) {
  const visibleCount = countUnicodeCharacters(text);
  const utf16Count = text.length;
  return { visibleCount, utf16Count, limit, fits: utf16Count <= limit };
}

export function NameLimitChecker({ text, compact = false, defaultPlatform = "free-fire" }: { text: string; compact?: boolean; defaultPlatform?: NameLimitPlatformId }) {
  const [platformId, setPlatformId] = useState<NameLimitPlatformId>(defaultPlatform);
  const platform =
    NAME_LIMIT_PLATFORMS.find((entry) => entry.id === platformId) ??
    NAME_LIMIT_PLATFORMS[0];
  const result = useMemo(
    () => evaluateNameLimit(text, platform.limit),
    [text, platform.limit],
  );


  if (compact) {
    const shortLabel = platform.id.startsWith("tiktok")
      ? platform.label
      : platform.label.replace(/ (name|nickname|bio)$/, "");
    const explanation = `Most fancy letters count double in games (UTF-16). Visible characters: ${result.visibleCount}. Counts as ${result.utf16Count} of ${result.limit} for ${platform.label}. Paste your styled name above to check its exact count before saving it in-game.`;
    return (
      <div
        data-testid="name-limit-checker"
        className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-text-secondary"
      >
        <span data-testid="name-limit-counts" className="tabular-nums">
          {result.utf16Count}/{result.limit}
        </span>
        <span aria-hidden="true">·</span>
        <label className="sr-only" htmlFor="name-limit-platform">
          Platform
        </label>
        <select
          id="name-limit-platform"
          data-testid="name-limit-platform"
          value={platformId}
          onChange={(event) =>
            setPlatformId(event.target.value as NameLimitPlatformId)
          }
          aria-label={`Name limit platform: ${shortLabel}`}
          className="h-7 max-w-[132px] cursor-pointer rounded-md border border-transparent bg-transparent px-1 text-[13px] font-medium text-text-secondary transition-colors [field-sizing:content] hover:bg-[#f5f5f5] focus:border-[#eee] focus:outline-none dark:hover:bg-white/5"
        >
          {NAME_LIMIT_PLATFORMS.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.id.startsWith("tiktok")
                ? entry.label
                : entry.label.replace(/ (name|nickname|bio)$/, "")}
            </option>
          ))}
        </select>
        <span aria-hidden="true">·</span>
        <span
          data-testid="name-limit-status"
          data-fits={result.fits ? "true" : "false"}
          className={cn(
            "inline-flex items-center gap-1 font-medium",
            result.fits ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400",
          )}
        >
          {result.fits ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {result.fits ? "Fits" : "Too long"}
        </span>
        <span
          tabIndex={0}
          role="img"
          aria-label={explanation}
          title={explanation}
          data-testid="name-limit-info"
          className="inline-flex h-6 w-6 cursor-help items-center justify-center rounded-full text-text-secondary hover:bg-[#f5f5f5] dark:hover:bg-white/5"
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid="name-limit-checker"
      className="mx-auto max-w-[1200px] px-4 pt-4 sm:px-6"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-3xl border border-brand-primary/20 bg-[linear-gradient(90deg,var(--bg-subtle),var(--bg-card)_60%,var(--bg-subtle))] px-4 py-3.5 shadow-[0_12px_28px_-18px_rgba(128,15,58,0.4)]">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-text-main uppercase">
          <Ruler className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
          Name limit checker
        </span>

        <label className="sr-only" htmlFor="name-limit-platform">
          Platform
        </label>
        <select
          id="name-limit-platform"
          data-testid="name-limit-platform"
          value={platformId}
          onChange={(event) =>
            setPlatformId(event.target.value as NameLimitPlatformId)
          }
          className="min-h-9 cursor-pointer rounded-full border border-border-subtle bg-[#FFF8FB] px-3 text-xs font-semibold text-text-main focus:border-brand-primary focus:outline-none"
        >
          {NAME_LIMIT_PLATFORMS.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.label} ({entry.limit})
            </option>
          ))}
        </select>

        <span
          data-testid="name-limit-counts"
          className="text-xs font-medium text-text-secondary tabular-nums"
        >
          Visible: <strong className="text-text-main">{result.visibleCount}</strong>
          {" · "}Counts as (UTF-16):{" "}
          <strong className="text-text-main">{result.utf16Count}</strong>
          {" / "}
          {result.limit}
        </span>

        <span
          data-testid="name-limit-status"
          data-fits={result.fits ? "true" : "false"}
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
            result.fits
              ? "bg-emerald-50 text-emerald-800"
              : "bg-rose-50 text-rose-800",
          )}
        >
          {result.fits ? (
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          )}
          {result.fits
            ? `Fits ${platform.label}`
            : `Too long for ${platform.label} — shorten it`}
        </span>

        <span className="w-full text-[11px] leading-relaxed text-text-secondary sm:w-auto sm:flex-1">
          Most fancy letters count double in games. Paste your styled name
          above to check its exact count before saving it in-game.
        </span>
      </div>
    </div>
  );
}
