"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Plus,
  Trash2,
} from "lucide-react";
import { PlatformPreview, type PlatformPreviewMode } from "@/components/PlatformPreview";
import {
  BIO_BUILDER_STYLE_IDS,
  BIO_DIVIDERS,
  BIO_EMOJIS,
  BIO_PLATFORMS,
  BIO_PRESETS,
  BIO_SYMBOLS,
  PLAIN_STYLE_ID,
  composeBio,
  countBio,
  getBioPlatform,
  moveLine,
  styleBuilderLine,
  type BioBuilderLine,
  type BioPlatformId,
  type BioPreset,
} from "@/lib/bio/builder";
import { bioLineWarning } from "@/lib/instagram/bio";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

const PREVIEW_MODE: Record<BioPlatformId, PlatformPreviewMode> = {
  instagram: "instagram-bio",
  tiktok: "tiktok-bio",
  "free-fire": "free-fire",
  discord: "discord-profile",
  x: "x-profile",
  facebook: "facebook",
  whatsapp: "whatsapp",
};

let lineCounter = 0;
function nextLineId(): string {
  lineCounter += 1;
  return `bio-builder-line-${lineCounter}`;
}

const DEFAULT_LINES: BioBuilderLine[] = [
  { id: "bio-builder-default-1", kind: "text", text: "Digital Creator", styleId: "bold-script" },
  { id: "bio-builder-default-2", kind: "divider", text: "─ ✦ ─", styleId: PLAIN_STYLE_ID },
  { id: "bio-builder-default-3", kind: "text", text: "daily reels & tutorials", styleId: "sans-italic" },
  { id: "bio-builder-default-4", kind: "text", text: "dm for collabs", styleId: "small-text" },
];

/**
 * Multi-platform Bio Builder: line-by-line editor (add / remove / reorder,
 * per-line registry style, emoji & symbol picker, divider insert),
 * platform select with honest per-platform character counter, live
 * PlatformPreview mockup, presets, and copy-whole-bio.
 */
export function BioBuilder() {
  const [lines, setLines] = useState<BioBuilderLine[]>(DEFAULT_LINES);
  const [platformId, setPlatformId] = useState<BioPlatformId>("instagram");
  const [activeLineId, setActiveLineId] = useState<string>(DEFAULT_LINES[0]!.id);
  const [pendingPreset, setPendingPreset] = useState<BioPreset | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const platform = getBioPlatform(platformId);
  const bioText = useMemo(() => composeBio(lines), [lines]);
  const count = useMemo(() => countBio(lines, platformId), [lines, platformId]);

  const showFeedback = (message: string) => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setFeedback(message);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 2200);
  };

  const userEdited = useMemo(
    () =>
      JSON.stringify(lines.map((l) => [l.kind, l.text, l.styleId])) !==
      JSON.stringify(DEFAULT_LINES.map((l) => [l.kind, l.text, l.styleId])),
    [lines],
  );

  const applyPreset = (preset: BioPreset, keepText: boolean) => {
    setLines((prev) => {
      const prevText = prev.filter((l) => l.kind === "text");
      let textIndex = 0;
      return preset.lines.map((tpl) => {
        const kind = tpl.kind ?? "text";
        const kept =
          keepText && kind === "text" ? prevText[textIndex]?.text : undefined;
        if (kind === "text") textIndex += 1;
        return {
          id: nextLineId(),
          kind,
          text: kept ?? tpl.text,
          styleId: tpl.styleId,
        };
      });
    });
    setPlatformId(preset.platform);
    setPendingPreset(null);
    showFeedback(`${preset.label} preset applied ✓`);
  };

  const handlePresetClick = (preset: BioPreset) => {
    if (userEdited) {
      // Never silently overwrite the user's own bio text.
      setPendingPreset(preset);
    } else {
      applyPreset(preset, false);
    }
  };

  const updateLine = (id: string, patch: Partial<BioBuilderLine>) => {
    setLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    );
  };

  const insertAfterActive = (line: BioBuilderLine) => {
    setLines((prev) => {
      const index = prev.findIndex((l) => l.id === activeLineId);
      if (index === -1) return [...prev, line];
      const next = [...prev];
      next.splice(index + 1, 0, line);
      return next;
    });
    setActiveLineId(line.id);
  };

  const appendToActiveLine = (symbol: string) => {
    setLines((prev) => {
      const target =
        prev.find((l) => l.id === activeLineId && l.kind === "text") ??
        [...prev].reverse().find((l) => l.kind === "text");
      if (!target) return prev;
      return prev.map((line) =>
        line.id === target.id
          ? { ...line, text: line.text ? `${line.text} ${symbol}` : symbol }
          : line,
      );
    });
  };

  const copyBio = async () => {
    const result = await copyTextToClipboard(bioText);
    showFeedback(result.ok ? "Bio copied ✓" : "Copy blocked in this browser");
  };

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all",
      active
        ? "border-transparent bg-[#800F3A] text-white shadow hover:bg-[#52001F]"
        : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
    );
  const iconBtn =
    "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-40";
  const card =
    "rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5";

  return (
    <section
      aria-label="Bio builder"
      data-testid="bio-builder"
      className="space-y-5"
    >
      {/* Platform select */}
      <div className={card}>
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Bio platform"
          data-testid="bio-platforms"
        >
          <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
            Platform:
          </span>
          {BIO_PLATFORMS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={platformId === p.id}
              data-testid={`bio-platform-${p.id}`}
              onClick={() => setPlatformId(p.id)}
              className={chip(platformId === p.id)}
            >
              {p.label} · {p.limit}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-text-secondary">{platform.note}</p>

        {/* Presets */}
        <div
          className="mt-4 flex flex-wrap items-center gap-1.5"
          aria-label="Bio presets"
          data-testid="bio-presets"
        >
          <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
            Presets:
          </span>
          {BIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              data-testid={`bio-preset-${preset.id}`}
              onClick={() => handlePresetClick(preset)}
              className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-dashed border-brand-primary/40 bg-[#FFF8FB] px-3 text-xs font-semibold text-brand-primary transition-all hover:border-brand-primary sm:min-h-8"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {pendingPreset ? (
          <div
            role="alertdialog"
            aria-label="Preset overwrite choice"
            data-testid="bio-preset-confirm"
            className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-brand-primary/40 bg-[#FFF8FB] px-4 py-3 text-center text-[13px] text-text-main"
          >
            <span>
              Apply the {pendingPreset.label} preset? Your current bio text
              will not be lost unless you choose replace.
            </span>
            <button
              type="button"
              data-testid="bio-preset-keep"
              onClick={() => applyPreset(pendingPreset, true)}
              className="min-h-9 cursor-pointer rounded-full bg-[#800F3A] px-3 text-xs font-bold text-white hover:bg-[#52001F]"
            >
              Keep my text, use styles
            </button>
            <button
              type="button"
              data-testid="bio-preset-replace"
              onClick={() => applyPreset(pendingPreset, false)}
              className="min-h-9 cursor-pointer rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main"
            >
              Replace text
            </button>
            <button
              type="button"
              data-testid="bio-preset-cancel"
              onClick={() => setPendingPreset(null)}
              className="min-h-9 cursor-pointer rounded-full px-3 text-xs font-semibold text-text-secondary"
            >
              Cancel
            </button>
          </div>
        ) : null}
      </div>

      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
        {/* Editor column */}
        <div className={cn(card, "min-w-0")}>
          <h2 className="text-lg font-bold text-text-main">Build line by line</h2>
          <div className="mt-3 space-y-3">
            {lines.map((line, index) => {
              const warning =
                line.kind === "text" ? bioLineWarning(line.styleId) : null;
              return (
                <div key={line.id} data-testid={`bio-line-${index}`}>
                  <div className="flex min-w-0 items-center gap-1.5">
                    {line.kind === "divider" ? (
                      <p
                        data-testid={`bio-divider-${index}`}
                        className="min-h-11 min-w-0 flex-1 truncate rounded-xl border border-dashed border-border-subtle bg-bg-subtle px-3 py-2.5 text-center text-sm text-text-secondary"
                      >
                        {line.text}
                      </p>
                    ) : (
                      <>
                        <label htmlFor={`bio-text-${index}`} className="sr-only">
                          Bio line {index + 1}
                        </label>
                        <input
                          id={`bio-text-${index}`}
                          data-testid={`bio-text-${index}`}
                          type="text"
                          value={line.text}
                          onFocus={() => setActiveLineId(line.id)}
                          onChange={(e) =>
                            updateLine(line.id, { text: e.target.value })
                          }
                          placeholder={`Bio line ${index + 1}`}
                          className="min-h-11 min-w-0 flex-1 rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary"
                        />
                        <label htmlFor={`bio-style-${index}`} className="sr-only">
                          Style for bio line {index + 1}
                        </label>
                        <select
                          id={`bio-style-${index}`}
                          data-testid={`bio-style-${index}`}
                          value={line.styleId}
                          onFocus={() => setActiveLineId(line.id)}
                          onChange={(e) =>
                            updateLine(line.id, { styleId: e.target.value })
                          }
                          className="min-h-11 w-[34%] min-w-0 shrink cursor-pointer rounded-xl border border-border-subtle bg-bg-main px-2 text-[13px] text-text-main outline-none focus:border-brand-primary"
                        >
                          {BIO_BUILDER_STYLE_IDS.map((styleId) => (
                            <option key={styleId} value={styleId}>
                              {styleId === PLAIN_STYLE_ID
                                ? "Plain text"
                                : (getStyleById(styleId)?.name ?? styleId)}
                            </option>
                          ))}
                        </select>
                      </>
                    )}
                    <button
                      type="button"
                      aria-label={`Move line ${index + 1} up`}
                      data-testid={`bio-move-up-${index}`}
                      disabled={index === 0}
                      onClick={() => setLines((prev) => moveLine(prev, index, -1))}
                      className={iconBtn}
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move line ${index + 1} down`}
                      data-testid={`bio-move-down-${index}`}
                      disabled={index === lines.length - 1}
                      onClick={() => setLines((prev) => moveLine(prev, index, 1))}
                      className={iconBtn}
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete line ${index + 1}`}
                      data-testid={`bio-delete-${index}`}
                      disabled={lines.length <= 1}
                      onClick={() =>
                        setLines((prev) => prev.filter((l) => l.id !== line.id))
                      }
                      className={iconBtn}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  {line.kind === "text" ? (
                    <p className="mt-1 truncate px-1 text-[13px] text-text-secondary">
                      {styleBuilderLine(line) || " "}
                      {warning ? (
                        <span className="ml-2 font-medium text-[#B45309]">
                          {warning}
                        </span>
                      ) : null}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="bio-add-line"
              onClick={() =>
                insertAfterActive({
                  id: nextLineId(),
                  kind: "text",
                  text: "",
                  styleId: "small-text",
                })
              }
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add line
            </button>
          </div>

          {/* Dividers */}
          <div className="mt-4">
            <p className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Insert divider
            </p>
            <div
              className="mt-1.5 flex flex-wrap gap-1.5"
              data-testid="bio-dividers"
            >
              {BIO_DIVIDERS.map((divider) => (
                <button
                  key={divider}
                  type="button"
                  data-testid={`bio-divider-insert-${divider}`}
                  aria-label={`Insert divider ${divider}`}
                  onClick={() =>
                    insertAfterActive({
                      id: nextLineId(),
                      kind: "divider",
                      text: divider,
                      styleId: PLAIN_STYLE_ID,
                    })
                  }
                  className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-border-subtle bg-bg-card px-3 text-xs text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
                >
                  {divider}
                </button>
              ))}
            </div>
          </div>

          {/* Emoji + symbol picker */}
          <div className="mt-4">
            <p className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Emoji & symbols — tap to add to the selected line
            </p>
            <div
              className="mt-1.5 flex flex-wrap gap-1"
              data-testid="bio-emoji-picker"
            >
              {[...BIO_EMOJIS, ...BIO_SYMBOLS].map((symbol) => (
                <button
                  key={symbol}
                  type="button"
                  data-testid={`bio-symbol-${symbol}`}
                  aria-label={`Add ${symbol} to selected line`}
                  onClick={() => appendToActiveLine(symbol)}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-bg-card text-sm text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
                >
                  {symbol}
                </button>
              ))}
            </div>
          </div>

          {/* Counter + copy */}
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
            <button
              type="button"
              data-testid="bio-copy"
              disabled={!bioText}
              onClick={() => void copyBio()}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[#800F3A] px-4 text-sm font-bold text-white shadow transition-transform hover:scale-[1.03] hover:bg-[#52001F] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Copy className="h-4 w-4" aria-hidden="true" /> Copy Full Bio
            </button>
            <span
              data-testid="bio-counter"
              className={cn(
                "text-[13px] font-semibold tabular-nums",
                count.overLimit ? "text-[#DC2626]" : "text-text-secondary",
              )}
            >
              {count.primary} / {count.limit} characters · {platform.limitLabel}
              {count.overLimit
                ? ` · Too long by ${-count.remaining}`
                : ` · ✓ Fits (${count.remaining} left)`}
            </span>
          </div>
          <p
            data-testid="bio-counter-detail"
            className="mt-1.5 text-xs text-text-secondary"
          >
            Visible characters: {count.graphemes} · UTF-16 units: {count.utf16}
            {platform.countMode === "utf16"
              ? " — Instagram checks the UTF-16 count."
              : " — this platform is checked on visible characters."}
          </p>
        </div>

        {/* Preview column */}
        <div className="min-w-0">
          <PlatformPreview
            exactText={bioText}
            platform={PREVIEW_MODE[platformId]}
            hideControls
          />
          <div className={cn(card, "mt-4")}>
            <p className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Your bio (exact copy text)
            </p>
            <p
              data-testid="bio-output"
              className="mt-2 text-sm whitespace-pre-line text-text-main"
            >
              {bioText || "Add a line to start your bio."}
            </p>
          </div>
        </div>
      </div>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="bio-toast"
          data-floating-toast="true"
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#52001F] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#F294B4]" aria-hidden="true" />
          {feedback}
        </div>
      ) : null}
    </section>
  );
}
