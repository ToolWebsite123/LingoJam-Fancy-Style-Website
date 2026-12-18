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

interface StyleRowProps {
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
 * Clean Horizontal List View Style Row.
 * - Left: readable style name, small category label, (i) tooltip, and visually prominent Unicode output.
 * - Right: consistent Favorite ♡ icon button + Copy button with "Copied!" feedback.
 * - Responsive spacing and clean alignment from 320px mobile to desktop.
 */
export const StyleRow = memo(function StyleRow({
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
}: StyleRowProps) {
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

  function handleRowClick() {
    if (shouldSuppressClick()) return;
    const selection =
      typeof window !== "undefined" ? window.getSelection()?.toString() : "";
    if (selection && selection.length > 0) {
      return;
    }
    void triggerCopy();
  }

  return (
    <div
      data-testid={`style-row-${styleItem.id}`}
      data-style-id={styleItem.id}
      data-highlighted={isHighlighted ? "true" : undefined}
      data-copy-state={copyState}
      onClick={handleRowClick}
      className={cn(
        "group relative flex min-h-16 min-w-0 cursor-pointer flex-row items-center gap-2 px-3 py-2 transition-colors duration-150 first:rounded-t-2xl last:rounded-b-2xl sm:min-h-0 sm:justify-between sm:gap-5 sm:px-5 sm:py-4",
        deferRender && "style-row-perf",
        copyState === "copied"
          ? "bg-bg-subtle/85 ring-1 ring-inset ring-brand-primary/35"
          : "bg-bg-card hover:bg-bg-subtle/40",
        isHighlighted && "bg-bg-subtle ring-2 ring-inset ring-brand-primary",
      )}
    >
      {/* Left: Metadata row + Prominent transformed Unicode text */}
      <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <span
            title={styleItem.name}
            className="line-clamp-2 font-heading text-xs leading-snug font-semibold tracking-tight break-words text-text-main sm:line-clamp-1 sm:text-[13px]"
          >
            {styleItem.name}
          </span>

          <span
            data-testid={`style-category-label-${styleItem.id}`}
            className="hidden shrink-0 rounded-full bg-bg-subtle/75 px-2 py-0.5 text-[10.5px] font-medium text-text-secondary sm:inline-block"
          >
            {categoryLabel}
          </span>
          <span className="hidden sm:inline-block"><CompatibilityBadge styleItem={styleItem} /></span>

          <div
            className="relative hidden shrink-0 sm:inline-flex"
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
                className="absolute top-full left-0 z-30 mt-1.5 w-60 max-w-[calc(100vw-3rem)] rounded-xl border border-border-strong bg-bg-card px-3 py-2 text-xs leading-relaxed font-normal tracking-normal text-text-main normal-case shadow-md"
              >
                {styleItem.compatibilityNotes}
              </div>
            ) : null}
          </div>
        </div>

        <p
          data-testid={`style-output-${styleItem.id}`}
          data-expanded={expanded ? "true" : "false"}
          title={output}
          {...outputHandlers}
          style={{ fontSize: `${clampedOutputFontSize(output, fontSize)}px` }}
          className="font-unicode-preview style-output-single min-w-0 text-left leading-[1.45] font-medium text-text-main"
        >
          {output}
        </p>
        <StyleCardCounts
          styleId={styleItem.id}
          output={output}
          appLimit={appLimit}
          ffBudget={ffBudget}
          ffBudgetLabel={ffBudgetLabel}
          xWeightedCount={xWeightedCount}
        />
      </div>

      {/* Right: Consistent Compare + Share + Favorite ♡ + Copy button */}
      <div
        className="flex shrink-0 items-center justify-end gap-1"
        onClick={(event) => event.stopPropagation()}
      >
        {onToggleCompare ? (
          <button
            type="button"
            onClick={() => onToggleCompare(styleItem.id)}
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
              "hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors sm:inline-flex",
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
          onClick={() => onToggleFavorite(styleItem.id)}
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
            "inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors duration-150 sm:min-w-[92px] sm:px-3.5",
            copyState === "copied"
              ? "border-[#52001F] bg-[#52001F] text-white"
              : "border-border-subtle bg-bg-subtle/80 text-brand-primary group-hover:border-[#800F3A] group-hover:bg-[#800F3A] group-hover:text-white hover:border-[#52001F] hover:bg-[#52001F] hover:text-white",
          )}
        >
          {copyState === "copied" ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Copied!</span>
            </>
          ) : copyState === "error" ? (
            <span>Blocked</span>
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
          className="hidden min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border border-border-subtle bg-bg-card px-2.5 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary sm:inline-flex"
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
    </div>
  );
});
