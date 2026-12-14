"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { TEXT_STYLES } from "@/lib/unicode/registry";
import { cn } from "@/lib/utils/cn";

export type PlatformPreviewMode =
  | "instagram-bio"
  | "instagram-caption"
  | "discord-profile"
  | "whatsapp"
  | "tiktok-bio"
  | "facebook"
  | "x-profile";

const PLATFORM_MODES: readonly {
  id: PlatformPreviewMode;
  label: string;
  handle: string;
  meta: string;
}[] = [
  {
    id: "instagram-bio",
    label: "Instagram Bio",
    handle: "@lingojam.creator",
    meta: "150-char bio layout",
  },
  {
    id: "instagram-caption",
    label: "Instagram Caption",
    handle: "lingojam.creator",
    meta: "Feed caption preview",
  },
  {
    id: "discord-profile",
    label: "Discord Profile",
    handle: "lingojam_user",
    meta: "Display name & About Me",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    handle: "You",
    meta: "Chat bubble preview",
  },
  {
    id: "tiktok-bio",
    label: "TikTok Bio",
    handle: "@lingojam_edits",
    meta: "80-char bio layout",
  },
  {
    id: "facebook",
    label: "Facebook",
    handle: "LingoJam Studio",
    meta: "Feed post header",
  },
  {
    id: "x-profile",
    label: "X Profile",
    handle: "@lingojam_online",
    meta: "Profile & bio layout",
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
  /** Controlled text synced from a main generator input; hides the own input */
  text?: string;
  /** Controlled selected style id (e.g. set by clicking a style card) */
  selectedStyleId?: string;
  onSelectedStyleIdChange?: (styleId: string) => void;
}

/**
 * PRD Section 5.1 — Simulated Platform Preview (7 required modes).
 * Clearly labeled as a visual approximation, not an official third-party rendering.
 */
export function PlatformPreview({
  defaultPlatform = "instagram-bio",
  initialText = "Creative Studio · Est. 2026",
  text: controlledText,
  selectedStyleId: controlledStyleId,
  onSelectedStyleIdChange,
}: PlatformPreviewProps) {
  const [platform, setPlatform] =
    useState<PlatformPreviewMode>(defaultPlatform);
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

  // Synced mode: every registry style is selectable (card clicks land here).
  // Standalone mode keeps the short curated picker.
  const availableStyles = useMemo(
    () =>
      controlledText !== undefined
        ? [...TEXT_STYLES]
        : PREVIEW_STYLE_IDS.map((id) =>
            TEXT_STYLES.find((s) => s.id === id),
          ).filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [controlledText],
  );

  const activeStyle =
    availableStyles.find((s) => s.id === selectedStyleId) ?? availableStyles[0]!;
  const styledOutput = useMemo(
    () => (rawText.trim().length > 0 ? activeStyle.transform(rawText) : ""),
    [activeStyle, rawText],
  );

  const activeMode =
    PLATFORM_MODES.find((m) => m.id === platform) ?? PLATFORM_MODES[0]!;

  return (
    <section
      aria-labelledby="platform-preview-heading"
      data-testid="platform-preview"
      className="results-list-surface min-w-0 space-y-5 rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-5 sm:p-6"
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

      {/* 7 Platform Switcher Pills */}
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

      {/* Preview Input + Style Picker */}
      <div
        className={
          controlledText !== undefined
            ? "grid gap-3 sm:max-w-[260px]"
            : "grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px]"
        }
      >
        {controlledText === undefined ? (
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
            maxLength={200}
            onChange={(e) => setInternalText(e.target.value)}
            data-testid="platform-preview-input"
            placeholder="Type bio, caption, or message..."
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3.5 text-sm text-text-main focus:border-brand-primary focus:bg-white focus:outline-none"
          />
        </div>
        ) : null}

        <div>
          <label
            htmlFor="platform-preview-style"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Unicode style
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
      </div>

      {/* Simulated Platform Card */}
      <div
        data-testid="platform-preview-stage"
        className={cn(
          "rounded-2xl border p-4 sm:p-5",
          platform === "discord-profile"
            ? "border-[#2B2D31] bg-[#1E1F22] text-[#F2F3F5]"
            : platform === "whatsapp"
              ? "border-[#D7E8D4] bg-[#ECE5DD] text-[#111B21]"
              : "border-border-subtle bg-[#FAFAF7] text-text-main",
        )}
      >
        <div className="mb-3 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-primary text-xs font-bold text-white"
            >
              LJ
            </span>
            <div>
              <p className="font-semibold">{activeMode.handle}</p>
              <p className="text-[11px]">{activeMode.meta}</p>
            </div>
          </div>
          <span className="rounded-full border border-current/25 px-2.5 py-0.5 text-[11px] font-medium">
            {activeMode.label}
          </span>
        </div>

        <div
          className={cn(
            "rounded-xl p-3.5 text-sm leading-relaxed sm:text-base",
            platform === "whatsapp"
              ? "ml-auto max-w-md bg-[#D9FDD3] text-[#111B21] shadow-2xs"
              : platform === "discord-profile"
                ? "bg-[#2B2D31] text-[#F2F3F5]"
                : "bg-white text-text-main ring-1 ring-[#0F0F14]/[0.06]",
          )}
        >
          <p
            data-testid="platform-preview-output"
            className="font-unicode-preview break-words"
          >
            {styledOutput || "Type in the main box above to see a simulated preview."}
          </p>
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

