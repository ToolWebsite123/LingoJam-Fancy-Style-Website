"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCheck } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { TEXT_STYLES } from "@/lib/unicode/registry";
import { countUnicodeCharacters } from "@/lib/unicode/limits";
import { cn } from "@/lib/utils/cn";
import { BRAND_NAME } from "@/lib/site-config";

export type PlatformPreviewMode =
  | "instagram-bio"
  | "instagram-caption"
  | "discord-profile"
  | "whatsapp"
  | "tiktok-bio"
  | "facebook"
  | "x-profile"
  | "free-fire";

const PLATFORM_MODES: readonly {
  id: PlatformPreviewMode;
  label: string;
  handle: string;
  displayName: string;
  meta: string;
  /** Character limit for the field being previewed */
  limit: number;
  limitLabel: string;
}[] = [
  {
    id: "instagram-bio",
    label: "Instagram Bio",
    handle: "@lingojam.creator",
    displayName: `${BRAND_NAME} Creator`,
    meta: "150-char bio layout",
    limit: 150,
    limitLabel: "Instagram bio limit",
  },
  {
    id: "instagram-caption",
    label: "Instagram Caption",
    handle: "lingojam.creator",
    displayName: `${BRAND_NAME} Creator`,
    meta: "Feed caption preview",
    limit: 2200,
    limitLabel: "Instagram caption limit",
  },
  {
    id: "discord-profile",
    label: "Discord Profile",
    handle: "lingojam_user",
    displayName: BRAND_NAME,
    meta: "Display name & About Me",
    limit: 190,
    limitLabel: "Discord bio limit",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    handle: "You",
    displayName: "You",
    meta: "Chat bubble preview",
    limit: 139,
    limitLabel: "WhatsApp About limit",
  },
  {
    id: "tiktok-bio",
    label: "TikTok Bio",
    handle: "@lingojam_edits",
    displayName: `${BRAND_NAME} Edits`,
    meta: "80-char bio layout",
    limit: 80,
    limitLabel: "TikTok bio limit",
  },
  {
    id: "facebook",
    label: "Facebook",
    handle: `${BRAND_NAME} Studio`,
    displayName: `${BRAND_NAME} Studio`,
    meta: "Profile intro preview",
    limit: 101,
    limitLabel: "Facebook intro limit",
  },
  {
    id: "free-fire",
    label: "Free Fire",
    handle: "FF Player",
    displayName: "FF Player",
    meta: "Profile bio layout",
    limit: 50,
    limitLabel: "Free Fire bio budget (not verified in-game)",
  },
  {
    id: "x-profile",
    label: "X Profile",
    handle: "@lingojam_online",
    displayName: BRAND_NAME,
    meta: "Profile & bio layout",
    limit: 160,
    limitLabel: "X bio limit",
  },
] as const;

const PREVIEW_STYLE_IDS = [
  "bold-sans",
  "bold-script",
  "small-caps",
  "italic",
  "monospace",
  "bubble",
  "gothic",
  "vaporwave",
] as const;

interface PlatformPreviewProps {
  defaultPlatform?: PlatformPreviewMode;
  initialText?: string;
  /** Controlled text synced two-way with a main generator input */
  text?: string;
  /** Called when the user types in the preview input (controlled mode) */
  onTextChange?: (text: string) => void;
  /** Controlled selected style id (e.g. set by clicking a style card) */
  selectedStyleId?: string;
  onSelectedStyleIdChange?: (styleId: string) => void;
  /**
   * Exact styled output to preview (Custom Style Builder): shown as-is
   * instead of transforming the input with a registry style, and the
   * style picker is hidden. The preview input still edits the raw text.
   */
  exactText?: string;
  /** Controlled platform mode (Bio Builder drives it from its own select) */
  platform?: PlatformPreviewMode;
  onPlatformChange?: (platform: PlatformPreviewMode) => void;
  /** Hide the platform tabs + preview input (parent owns those controls) */
  hideControls?: boolean;
  /**
   * Page's own style ids for the style picker. When given, the dropdown
   * lists only this page's styles (deduped by display name) instead of
   * the full registry library.
   */
  styleIds?: readonly string[];
}

/**
 * Simulated Platform Preview (7 modes) with per-platform character limits.
 * Clearly labeled as a visual approximation, not an official third-party rendering.
 */
export function PlatformPreview({
  defaultPlatform = "instagram-bio",
  initialText = "Creative Studio · Est. 2026",
  text: controlledText,
  onTextChange,
  selectedStyleId: controlledStyleId,
  onSelectedStyleIdChange,
  exactText,
  platform: controlledPlatform,
  onPlatformChange,
  hideControls = false,
  styleIds,
}: PlatformPreviewProps) {
  const [internalPlatform, setInternalPlatform] =
    useState<PlatformPreviewMode>(defaultPlatform);
  const platform = controlledPlatform ?? internalPlatform;
  const setPlatform = (next: PlatformPreviewMode) => {
    if (controlledPlatform === undefined) {
      setInternalPlatform(next);
    }
    onPlatformChange?.(next);
  };
  const [internalText, setInternalText] = useState<string>(initialText);
  const rawText = controlledText ?? internalText;
  const [internalStyleId, setInternalStyleId] = useState<string>("bold-sans");
  const selectedStyleId = controlledStyleId ?? internalStyleId;
  const setSelectedStyleId = (styleId: string) => {
    if (controlledStyleId === undefined) {
      setInternalStyleId(styleId);
    }
    onSelectedStyleIdChange?.(styleId);
  };

  // Page-filtered picker: only this page's styles, deduped by display
  // name (the registry reuses some names across families). The selected
  // style is always kept so a card click never leaves the select blank.
  // Standalone mode (no styleIds) keeps the short curated picker.
  const availableStyles = useMemo(() => {
    const pool =
      styleIds && styleIds.length > 0
        ? styleIds
            .map((id) => TEXT_STYLES.find((s) => s.id === id))
            .filter((s): s is NonNullable<typeof s> => Boolean(s))
        : controlledText !== undefined
          ? [...TEXT_STYLES]
          : PREVIEW_STYLE_IDS.map((id) =>
              TEXT_STYLES.find((s) => s.id === id),
            ).filter((s): s is NonNullable<typeof s> => Boolean(s));
    const seenNames = new Set<string>();
    const deduped = pool.filter((style) => {
      if (seenNames.has(style.name)) return false;
      seenNames.add(style.name);
      return true;
    });
    const selected = pool.find((s) => s.id === selectedStyleId);
    if (selected && !deduped.some((s) => s.id === selected.id)) {
      const clash = deduped.findIndex((s) => s.name === selected.name);
      if (clash >= 0) deduped[clash] = selected;
      else deduped.push(selected);
    }
    return deduped;
  }, [styleIds, controlledText, selectedStyleId]);

  const activeStyle =
    availableStyles.find((s) => s.id === selectedStyleId) ?? availableStyles[0]!;
  const styledOutput = useMemo(
    () =>
      exactText !== undefined
        ? exactText
        : rawText.trim().length > 0
          ? activeStyle.transform(rawText)
          : "",
    [activeStyle, rawText, exactText],
  );

  const activeMode =
    PLATFORM_MODES.find((m) => m.id === platform) ?? PLATFORM_MODES[0]!;
  const charCount = countUnicodeCharacters(styledOutput);
  const overLimit = charCount > activeMode.limit;

  const avatar = (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white",
        platform === "instagram-bio" || platform === "instagram-caption"
          ? "bg-gradient-to-tr from-[#F9CE34] via-[#EE2A7B] to-[#6228D7] ring-2 ring-white ring-offset-1 ring-offset-[#FAFAF7]"
          : platform === "discord-profile"
            ? "bg-[#5865F2]"
            : platform === "whatsapp"
              ? "bg-[#25D366]"
              : platform === "facebook"
                ? "bg-[#1877F2]"
                : platform === "x-profile"
                  ? "bg-black"
                  : "bg-brand-primary",
      )}
    >
      LJ
    </span>
  );

  return (
    <section
      aria-labelledby="platform-preview-heading"
      data-testid="platform-preview"
      className="results-list-surface min-w-0 space-y-4 rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2
            id="platform-preview-heading"
            className="font-heading text-lg font-bold tracking-tight text-text-main sm:text-xl"
          >
            Platform Preview
          </h2>
          <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
            Preview how your styled Unicode text looks in popular social
            layouts.
          </p>
        </div>

        <CopyButton
          text={styledOutput}
          label="Copy Preview"
          copiedLabel="Copied ✓"
          ariaLabel="Copy Preview text"
          size="sm"
          testId="copy-platform-preview"
        />
      </div>

      {/* Platform Switcher Pills */}
      {!hideControls ? (
      <div
        role="tablist"
        aria-label="Platform preview modes"
        className="flex flex-wrap gap-1.5"
      >
        {PLATFORM_MODES.map((mode) => {
          const isSelected = mode.id === platform;
          return (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`preview-tab-${mode.id}`}
              onClick={() => setPlatform(mode.id)}
              className={cn(
                "inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                isSelected
                  ? "bg-brand-primary text-white"
                  : "border border-border-subtle bg-[#FAFAF7] text-text-main hover:border-brand-primary/45 hover:bg-[#F3F1FF] hover:text-brand-primary",
              )}
            >
              {mode.label}
            </button>
          );
        })}
      </div>
      ) : null}

      {/* Preview Input + Style Picker */}
      {!hideControls ? (
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <label
            htmlFor="platform-preview-input"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Preview text
          </label>
          <input
            id="platform-preview-input"
            type="text"
            value={rawText}
            maxLength={controlledText !== undefined ? 1000 : 200}
            onChange={(e) => {
              if (controlledText !== undefined) {
                onTextChange?.(e.target.value);
              } else {
                setInternalText(e.target.value);
              }
            }}
            data-testid="platform-preview-input"
            placeholder="Type bio, caption, or message..."
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3.5 text-sm text-text-main focus:border-brand-primary focus:bg-white focus:outline-none"
          />
        </div>

        {exactText === undefined ? (
        <div>
          <label
            htmlFor="platform-preview-style"
            className="mb-1 flex items-center gap-2 text-xs font-semibold text-text-secondary"
          >
            Unicode style
            <span
              data-testid="platform-preview-style-name"
              className="rounded-full bg-[#F3F1FF] px-2 py-0.5 text-[11px] font-semibold text-brand-primary"
            >
              {activeStyle.name}
            </span>
          </label>
          <select
            id="platform-preview-style"
            value={selectedStyleId}
            onChange={(e) => setSelectedStyleId(e.target.value)}
            data-testid="platform-preview-style"
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3 text-sm text-text-main focus:border-brand-primary focus:bg-white focus:outline-none"
          >
            {availableStyles.map((style) => (
              <option key={style.id} value={style.id}>
                {style.name}
              </option>
            ))}
          </select>
        </div>
        ) : null}
      </div>

      ) : null}

      {/* Simulated Platform Card */}
      <div
        data-testid="platform-preview-stage"
        className={cn(
          "rounded-2xl border p-4 shadow-2xs sm:p-5",
          platform === "discord-profile"
            ? "border-[#2B2D31] bg-[#1E1F22] text-[#F2F3F5]"
            : platform === "whatsapp"
              ? "border-[#D7E8D4] bg-[#ECE5DD] text-[#111B21]"
              : "border-border-subtle bg-[#FAFAF7] text-text-main",
        )}
      >
        {platform === "tiktok-bio" ? (
          <div className="flex flex-col items-center gap-1.5 text-center">
            {avatar}
            <p className="text-sm font-bold">{activeMode.handle}</p>
            <p className="text-[11px] text-text-secondary">{activeMode.meta}</p>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              {avatar}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">
                  {platform === "x-profile" ||
                  platform === "facebook" ||
                  platform === "discord-profile"
                    ? activeMode.displayName
                    : activeMode.handle}
                  {platform === "discord-profile" ? (
                    <span className="ml-2 text-[11px] font-normal text-[#949BA4]">
                      Today at 12:00 PM
                    </span>
                  ) : null}
                </p>
                <p
                  className={cn(
                    "truncate text-[11px]",
                    platform === "discord-profile"
                      ? "text-[#949BA4]"
                      : "text-text-secondary",
                  )}
                >
                  {platform === "x-profile"
                    ? activeMode.handle
                    : platform === "facebook"
                      ? "Just now · Public"
                      : platform === "whatsapp"
                        ? "online"
                        : activeMode.meta}
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-current/25 px-2.5 py-0.5 text-[11px] font-medium">
              {activeMode.label}
            </span>
          </div>
        )}

        <div
          className={cn(
            "mt-3 rounded-xl p-3.5 text-sm leading-relaxed sm:text-base",
            platform === "whatsapp"
              ? "ml-auto max-w-md rounded-tr-sm bg-[#D9FDD3] text-[#111B21] shadow-2xs"
              : platform === "discord-profile"
                ? "bg-[#2B2D31] text-[#F2F3F5]"
                : platform === "tiktok-bio"
                  ? "bg-white text-center text-text-main ring-1 ring-[#0F0F14]/[0.06]"
                  : "bg-white text-text-main ring-1 ring-[#0F0F14]/[0.06]",
          )}
        >
          <p
            data-testid="platform-preview-output"
            className="font-unicode-preview break-words whitespace-pre-line"
          >
            {platform === "instagram-caption" && styledOutput ? (
              <>
                <span className="mr-1.5 font-sans text-sm font-bold">
                  {activeMode.handle}
                </span>
                {styledOutput}
              </>
            ) : (
              styledOutput ||
              "Type in the preview box above to see a simulated preview."
            )}
          </p>
          {platform === "whatsapp" && styledOutput ? (
            <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
              12:00 PM
              <CheckCheck className="h-3.5 w-3.5 text-[#53BDEB]" aria-hidden="true" />
            </p>
          ) : null}
        </div>

        {/* Per-platform character counter */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            data-testid="platform-preview-counter"
            className={cn(
              "font-semibold tabular-nums",
              overLimit
                ? "text-red-600"
                : platform === "discord-profile"
                  ? "text-[#B5BAC1]"
                  : "text-text-secondary",
            )}
          >
            {charCount} / {activeMode.limit} characters
          </span>
          {overLimit ? (
            <span
              data-testid="platform-preview-over-limit"
              role="alert"
              className="inline-flex items-center gap-1 font-semibold text-red-600"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Over the {activeMode.limitLabel} ({activeMode.limit}) — shorten
              your text
            </span>
          ) : (
            <span
              className={cn(
                platform === "discord-profile"
                  ? "text-[#949BA4]"
                  : "text-text-secondary",
              )}
            >
              {activeMode.limitLabel}: {activeMode.limit}
            </span>
          )}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-text-secondary">
        Approximation notice: This preview simulates layout spacing only and is
        not an official rendering of {activeMode.label}. Always verify pasted
        text inside the live app.
      </p>
    </section>
  );
}
