"use client";

import { useMemo, useState } from "react";
import { Info, Ruler } from "lucide-react";
import { PLATFORM_LIMITS, platformLimit } from "@/lib/platform-limits";
import { countUnicodeCharacters } from "@/lib/unicode/limits";

/**
 * App/game limit picker. The default on general pages is "No limit" —
 * never a game the visitor did not choose. Picking an app does not judge
 * the plain input text: every style card shows its own styled result's
 * visible + UTF-16 counts and its Fits / Too long verdict for that limit.
 * Limits come from the shared lib/platform-limits.ts data file.
 */
export const NAME_LIMIT_PLATFORMS = [
  { id: "free-fire", label: "Free Fire name", limit: platformLimit("freeFireName"), kind: "game" },
  { id: "pubg-bgmi", label: "PUBG / BGMI name", limit: platformLimit("pubgName"), kind: "game" },
  { id: "roblox-display", label: "Roblox display name", limit: platformLimit("robloxDisplayName"), kind: "game" },
  { id: "discord", label: "Discord nickname", limit: platformLimit("discordNickname"), kind: "app" },
  { id: "discord-bio", label: "Discord bio", limit: platformLimit("discordBio"), kind: "app" },
  { id: "whatsapp", label: "WhatsApp name", limit: platformLimit("whatsappName"), kind: "app" },
  { id: "whatsapp-about", label: "WhatsApp About", limit: platformLimit("whatsappAbout"), kind: "app" },
  { id: "instagram-name", label: "Instagram name (reported)", limit: platformLimit("instagramName"), kind: "app" },
  { id: "instagram-bio", label: "Instagram bio", limit: platformLimit("instagramBio"), kind: "app" },
  { id: "tiktok-nickname", label: "TikTok nickname", limit: platformLimit("tiktokNickname"), kind: "app" },
  { id: "tiktok-bio", label: "TikTok bio", limit: platformLimit("tiktokBio"), kind: "app" },
  { id: "facebook-bio", label: "Facebook bio", limit: platformLimit("facebookBio"), kind: "app" },
  { id: "x-bio", label: "X bio", limit: platformLimit("xBio"), kind: "app" },
  { id: "x-name", label: "X display name", limit: platformLimit("xDisplayName"), kind: "app" },
] as const;

export type NameLimitPlatformId =
  | (typeof NAME_LIMIT_PLATFORMS)[number]["id"]
  | "no-limit";

export function getNameLimitPlatform(id: NameLimitPlatformId) {
  return NAME_LIMIT_PLATFORMS.find((entry) => entry.id === id);
}

export function evaluateNameLimit(text: string, limit: number) {
  const visibleCount = countUnicodeCharacters(text);
  const utf16Count = text.length;
  return { visibleCount, utf16Count, limit, fits: utf16Count <= limit };
}

export function NameLimitChecker({
  text,
  compact = false,
  defaultPlatform = "no-limit",
  value,
  onValueChange,
  gameAppsOnly = false,
}: {
  text: string;
  compact?: boolean;
  defaultPlatform?: NameLimitPlatformId;
  value?: NameLimitPlatformId;
  onValueChange?: (next: NameLimitPlatformId) => void;
  gameAppsOnly?: boolean;
}) {
  const [internalPlatformId, setInternalPlatformId] =
    useState<NameLimitPlatformId>(defaultPlatform);
  const platformId = value ?? internalPlatformId;
  const setPlatformId = (next: NameLimitPlatformId) => {
    setInternalPlatformId(next);
    onValueChange?.(next);
  };
  const platform = getNameLimitPlatform(platformId);
  const counts = useMemo(
    () => ({
      visibleCount: countUnicodeCharacters(text),
      utf16Count: text.length,
    }),
    [text],
  );
  const options = gameAppsOnly
    ? NAME_LIMIT_PLATFORMS.filter((entry) => entry.kind === "game")
    : NAME_LIMIT_PLATFORMS;
  const statusText =
    platformId === "no-limit" || !platform
      ? gameAppsOnly
        ? "Choose a game to check each card"
        : "No limit — choose an app to check each card"
      : `Each card shows Fits / Too long for ${platform.label} (${platform.limit})`;
  const explanation =
    platformId === "no-limit" || !platform
      ? "No app limit is applied. Choose an app and each style card will show that styled result's visible and UTF-16 counts with a Fits or Too long verdict."
      : `Each style card judges its own styled result against the ${platform.label} limit of ${platform.limit}, using the UTF-16 count (most fancy letters count double). The plain input is ${counts.visibleCount} visible / ${counts.utf16Count} UTF-16 and is not judged. Instagram name ${PLATFORM_LIMITS.instagramName.limit} is reported, not published by Instagram.`;

  if (compact) {
    const shortLabel = platform ? platform.label : "No limit";
    return (
      <div
        data-testid="name-limit-checker"
        className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-text-secondary"
      >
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
          className="h-7 max-w-[180px] cursor-pointer rounded-md border border-transparent bg-transparent px-1 text-[13px] font-medium text-text-secondary transition-colors [field-sizing:content] hover:bg-[#f5f5f5] focus:border-[#eee] focus:outline-none dark:hover:bg-white/5"
        >
          <option value="no-limit">No limit</option>
          {options.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.label}
            </option>
          ))}
        </select>
        <span aria-hidden="true">·</span>
        <span data-testid="name-limit-status" className="font-medium">
          {statusText}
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
          <option value="no-limit">No limit</option>
          {options.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.label} ({entry.limit})
            </option>
          ))}
        </select>
        <span
          data-testid="name-limit-counts"
          className="text-xs font-medium text-text-secondary tabular-nums"
        >
          Plain input: {counts.visibleCount} visible · {counts.utf16Count}{" "}
          UTF-16
          {platform ? ` · limit ${platform.limit}` : ""}
        </span>
        <span
          data-testid="name-limit-status"
          className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800"
        >
          {statusText}
        </span>
        <span className="w-full text-[11px] leading-relaxed text-text-secondary sm:w-auto sm:flex-1">
          {explanation}
        </span>
      </div>
    </div>
  );
}
