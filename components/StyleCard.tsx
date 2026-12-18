"use client";

import { memo, useEffect, useId, useRef, useState } from "react";
import { Check, Columns2, Copy, Heart, ImageDown, Info } from "lucide-react";
import { CompatibilityBadge } from "@/components/CompatibilityBadge";
import { ShareStyleMenu } from "@/components/ShareStyleMenu";
import { StyleCardCounts } from "@/components/StyleCardCounts";
import {
  clampedOutputFontSize,
  useExpandableOutput,
} from "@/components/useExpandableOutput";
import { getStyleCategoryLabel } from "@/lib/constants/categories";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { downloadStylePng } from "@/lib/utils/pngExport";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

interface StyleCardProps {
  styleItem: TextStyle;
  output: string;
  rawInput: string;
  plainText?: string;
  appLimit?: number;
  ffBudget?: number;
  ffBudgetLabel?: string;
  xWeightedCount?: boolean;
  toolPath: string;
  decoratorId?: string;
  fontSize: number;
  isFavorite: boolean;
  isCompared?: boolean;
  isHighlighted?: boolean;
  deferRender?: boolean;
  onToggleFavorite: (styleId: string) => void;
  onToggleCompare?: (styleId: string) => void;
  onStyleCopied?: (styleItem: TextStyle) => void;
  onShareFeedback?: (message: string) => void;
}

/**
 * Clean, Compact Grid View Style Card (3 cols desktop, 2 cols tablet, 1 col mobile).
 * - Header: readable Style name, small category label, (i) compatibility tooltip, Favorite ♡ button.
 * - Center: visually prominent transformed Unicode text in a calm soft-pink preview frame.
 * - Footer: consistent Copy button with crisp "Copied!" confirmation.
 * - Security: output rendered strictly as a React text node (never HTML).
 */
export const StyleCard = memo(function StyleCard({
  styleItem,
  output,
  rawInput,
  plainText,
  appLimit,
  ffBudget,
  ffBudgetLabel,
  xWeightedCount = false,
  toolPath,
  decoratorId = "none",
  fontSize,
  isFavorite,
  isCompared = false,
  isHighlighted = false,
  deferRender = false,
  onToggleFavorite,
  onToggleCompare,
  onStyleCopied,
  onShareFeedback,
}: StyleCardProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);

  const infoOpen = hoverOpen || pinnedOpen;
  const tooltipId = useId();
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { expanded, outputHandlers, shouldSuppressClick } =
    useExpandableOutput();
  const categoryLabel = getStyleCategoryLabel(styleItem.category);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  async function triggerCopy() {
    if (!output) {
      return;
    }

    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    const result = await copyTextToClipboard(output);
    if (result.ok) {
      setCopyState("copied");
      onStyleCopied?.(styleItem);
      resetTimerRef.current = setTimeout(() => setCopyState("idle"), 1600);
    } else {
      setCopyState("error");
      resetTimerRef.current = setTimeout(() => setCopyState("idle"), 3200);
    }
  }

  async function triggerCopyPlain() {
    const plain = plainText ?? rawInput;
    if (!plain) return;
    const result = await copyTextToClipboard(plain);
    if (result.ok) {
      setCopyState("copied");
      resetTimerRef.current = setTimeout(() => setCopyState("idle"), 1600);
      onShareFeedback?.("Plain text copied ✓");
    } else {
      setCopyState("error");
      resetTimerRef.current = setTimeout(() => setCopyState("idle"), 3200);
    }
  }

  function handleCardClick() {
    if (shouldSuppressClick()) return;
    const selection =
      typeof window !== "undefined" ? window.getSelection()?.toString() : "";
    if (selection && selection.length > 0) {
      return;
    }
    void triggerCopy();
  }

  return (
    <article
      data-testid={`style-card-${styleItem.id}`}
      data-style-id={styleItem.id}
      data-highlighted={isHighlighted ? "true" : undefined}
      data-copy-state={copyState}
      onClick={handleCardClick}
      className={cn(
        "group relative flex h-full min-h-[206px] min-w-0 cursor-pointer flex-col justify-between gap-3 overflow-hidden rounded-3xl border p-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_34px_-16px_rgba(128,15,58,0.35)]",
        deferRender && "style-card-perf",
        copyState === "copied"
          ? "border-brand-primary/50 bg-bg-subtle/80"
          : "border-border-subtle bg-bg-card hover:border-brand-primary/40",
        isHighlighted && "border-brand-primary ring-2 ring-brand-primary/40",
      )}
    >
      {/* Top row: Style name + subtle category label + (i) tooltip on left; Favorite ♡ top-right */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex min-w-0 items-center gap-1">
            <p
              title={styleItem.name}
              className="line-clamp-2 font-heading text-sm leading-snug font-semibold tracking-tight break-words text-text-main sm:line-clamp-1"
            >
              {styleItem.name}
            </p>

            <div
              className="relative inline-flex shrink-0"
              onClick={(event) => event.stopPropagation()}
              onMouseEnter={() => setHoverOpen(true)}
              onMouseLeave={() => setHoverOpen(false)}
            >
              <button
                type="button"
                aria-label={`Compatibility info for ${styleItem.name}`}
                aria-expanded={infoOpen}
                aria-describedby={infoOpen ? tooltipId : undefined}
                onClick={() => {
                  setPinnedOpen((prev) => {
                    const next = !prev;
                    if (!next) {
                      setHoverOpen(false);
                    }
                    return next;
                  });
                }}
                onBlur={() => {
                  setPinnedOpen(false);
                  setHoverOpen(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setPinnedOpen(false);
                    setHoverOpen(false);
                  }
                }}
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-text-secondary/70 transition-colors hover:bg-bg-subtle hover:text-brand-primary focus-visible:text-brand-primary"
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {infoOpen ? (
                <div
                  id={tooltipId}
                  role="tooltip"
                  className="absolute top-full left-0 z-30 mt-1.5 w-56 max-w-[calc(100vw-3rem)] rounded-xl border border-border-strong bg-bg-card px-3 py-2 text-xs leading-relaxed font-normal tracking-normal text-text-main normal-case shadow-md"
                >
                  {styleItem.compatibilityNotes}
                </div>
              ) : null}
            </div>
          </div>

          <span className="flex flex-wrap items-center gap-1">
            <span
              data-testid={`style-category-label-${styleItem.id}`}
              className="inline-block rounded-full bg-bg-subtle/75 px-2 py-0.5 text-[10.5px] font-medium text-text-secondary"
            >
              {categoryLabel}
            </span>
            <CompatibilityBadge styleItem={styleItem} />
          </span>
          <StyleCardCounts
            styleId={styleItem.id}
            output={output}
            appLimit={appLimit}
            ffBudget={ffBudget}
            ffBudgetLabel={ffBudgetLabel}
            xWeightedCount={xWeightedCount}
          />
        </div>

        {/* Compare + Share + Favorite ♡ icon buttons in top-right corner */}
        <div className="-mt-1.5 -mr-1.5 flex shrink-0 items-center">
          {onToggleCompare ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onToggleCompare(styleItem.id);
              }}
              aria-pressed={isCompared}
              aria-label={
                isCompared
                  ? `Remove ${styleItem.name} from compare`
                  : `Compare ${styleItem.name}`
              }
              title={isCompared ? "Pinned to compare" : "Compare side-by-side"}
              data-testid={`compare-style-${styleItem.id}`}
              data-compared={isCompared ? "true" : "false"}
              className={cn(
                "inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors",
                isCompared
                  ? "bg-bg-subtle text-brand-primary"
                  : "text-text-secondary/65 hover:bg-bg-subtle hover:text-brand-primary",
              )}
            >
              <Columns2 className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
          <ShareStyleMenu
            styleId={styleItem.id}
            styleName={styleItem.name}
            styledOutput={output}
            rawInput={rawInput}
            toolPath={toolPath}
            decoratorId={decoratorId}
            onShareFeedback={onShareFeedback}
          />
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleFavorite(styleItem.id);
            }}
            aria-pressed={isFavorite}
            aria-label={
              isFavorite
                ? `Remove ${styleItem.name} from favorites`
                : `Add ${styleItem.name} to favorites`
            }
            data-testid={`favorite-style-${styleItem.id}`}
            data-favorited={isFavorite ? "true" : "false"}
            className={cn(
              "inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors",
              isFavorite
                ? "text-brand-primary hover:bg-bg-subtle"
                : "text-text-secondary/65 hover:bg-bg-subtle hover:text-brand-primary",
            )}
          >
            <Heart
              className={cn("h-4 w-4", isFavorite ? "fill-current" : "")}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Center: Visually prominent transformed Unicode specimen preview */}
      <div className="flex min-h-[5.75rem] flex-1 items-center justify-center rounded-2xl border border-border-subtle/70 bg-[linear-gradient(135deg,var(--bg-subtle),var(--bg-card)_55%,var(--bg-subtle))] px-3.5 py-4 transition-all duration-200 group-hover:border-brand-primary/30">
        <p
          data-testid={`style-output-${styleItem.id}`}
          data-expanded={expanded ? "true" : "false"}
          title={output}
          {...outputHandlers}
          style={{ fontSize: `${clampedOutputFontSize(output, fontSize)}px` }}
          className="font-unicode-preview style-output-single w-full min-w-0 text-center leading-[1.45] font-medium text-text-main"
        >
          {output}
        </p>
      </div>

      {/* Bottom: Consistent full-width Copy button with "Copied!" feedback */}
      <div
        className="flex items-center justify-center gap-1.5"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => void triggerCopy()}
          aria-label={
            copyState === "copied"
              ? `Copied ${styleItem.name}`
              : `Copy ${styleItem.name}`
          }
          data-testid={`copy-style-${styleItem.id}`}
          data-copy-state={copyState}
          className={cn(
            "inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3.5 text-sm font-bold transition-all duration-150",
            copyState === "copied"
              ? "border-transparent bg-[#52001F] text-white"
              : "border-transparent bg-[#800F3A] hover:bg-[#52001F] text-white shadow-[0_10px_20px_-10px_rgba(128,15,58,0.6)] ",
          )}
        >
          {copyState === "copied" ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Copied!</span>
            </>
          ) : copyState === "error" ? (
            <span>Copy blocked</span>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => void triggerCopyPlain()}
          aria-label={`Copy plain text for ${styleItem.name}`}
          title="Copy plain text"
          data-testid={`copy-plain-${styleItem.id}`}
          className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border border-border-subtle bg-bg-card px-2.5 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
        >
          Plain
        </button>

        <button
          type="button"
          onClick={() => downloadStylePng(output, styleItem.name)}
          aria-label={`Download ${styleItem.name} as PNG image`}
          title="Download as PNG image"
          data-testid={`download-png-${styleItem.id}`}
          className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border border-border-subtle bg-bg-card px-2.5 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
        >
          <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
          PNG
        </button>

        <span className="sr-only" role="status" aria-live="polite">
          {copyState === "copied"
            ? `${styleItem.name} copied to clipboard.`
            : copyState === "error"
              ? "Automatic copy is blocked in this browser. Select the text and press Ctrl+C."
              : ""}
        </span>
      </div>
    </article>
  );
});
