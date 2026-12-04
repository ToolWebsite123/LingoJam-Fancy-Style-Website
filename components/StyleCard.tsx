"use client";

import { memo, useEffect, useId, useRef, useState } from "react";
import { Copy, Heart, Info } from "lucide-react";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

interface StyleCardProps {
  styleItem: TextStyle;
  output: string;
  fontSize: number;
  isFavorite: boolean;
  deferRender?: boolean;
  onToggleFavorite: (styleId: string) => void;
  onStyleCopied?: (styleItem: TextStyle) => void;
}

/**
 * PRD v1.6 Section 3.2 — Compact Grid Card (3 cols desktop, 2 cols tablet, 1 col mobile).
 * - Generated text centered and sized dynamically by the Aa slider (14–28px).
 * - Favorite ♡ toggle in the top-right corner (persisted in localStorage).
 * - Small Copy button + whole card clickable to copy with bottom-center "Copied ✓" toast.
 * - Security: output rendered strictly as a React text node (never HTML).
 */
export const StyleCard = memo(function StyleCard({
  styleItem,
  output,
  fontSize,
  isFavorite,
  deferRender = false,
  onToggleFavorite,
  onStyleCopied,
}: StyleCardProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);

  const infoOpen = hoverOpen || pinnedOpen;
  const tooltipId = useId();
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  function handleCardClick() {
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
      data-copy-state={copyState}
      onClick={handleCardClick}
      className={cn(
        "group relative flex min-w-0 cursor-pointer flex-col justify-between gap-2.5 rounded-2xl p-3.5 transition-colors duration-150 sm:p-4",
        deferRender && "style-card-perf",
        copyState === "copied"
          ? "bg-[#F3F1FF] ring-1 ring-brand-primary/45"
          : "bg-white ring-1 ring-[#0F0F14]/[0.08] hover:bg-[#F3F1FF] hover:ring-brand-primary/35",
      )}
    >
      {/* Top row: Muted style name + (i) tooltip on left; Favorite ♡ in corner */}
      <div className="flex items-center justify-between gap-1">
        <div className="flex min-w-0 items-center gap-1">
          <span className="truncate text-[11px] font-semibold tracking-[0.06em] text-text-secondary uppercase">
            {styleItem.name}
          </span>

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
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-text-secondary/65 transition-colors hover:text-brand-primary focus-visible:text-brand-primary"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {infoOpen ? (
              <div
                id={tooltipId}
                role="tooltip"
                className="absolute top-full left-0 z-30 mt-1.5 w-56 max-w-[calc(100vw-3rem)] rounded-xl border border-border-strong bg-white px-3 py-2 text-xs leading-relaxed font-normal tracking-normal text-text-main normal-case shadow-md"
              >
                {styleItem.compatibilityNotes}
              </div>
            ) : null}
          </div>
        </div>

        {/* Favorite ♡ icon button in top-right corner */}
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
            "-mt-2 -mr-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors",
            isFavorite
              ? "text-brand-primary hover:bg-brand-primary/10"
              : "text-text-secondary/65 hover:bg-white/80 hover:text-brand-primary",
          )}
        >
          <Heart
            className={cn("h-4 w-4", isFavorite ? "fill-current" : "")}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Center: Generated fancy text (centered and scaled via Aa slider) */}
      <div className="flex min-h-[3.75rem] items-center justify-center px-1 py-1.5">
        <p
          data-testid={`style-output-${styleItem.id}`}
          style={{ fontSize: `${fontSize}px` }}
          className="font-unicode-preview line-clamp-3 w-full text-center leading-snug text-text-main"
        >
          {output}
        </p>
      </div>

      {/* Bottom: Compact Copy button */}
      <div
        className="flex items-center justify-center pt-0.5"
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
            "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors",
            copyState === "copied"
              ? "border-brand-primary/45 bg-brand-primary text-white"
              : "border-border-subtle bg-white text-text-secondary group-hover:border-brand-primary/45 group-hover:text-text-main hover:border-brand-primary hover:text-brand-primary",
          )}
        >
          {copyState === "copied" ? (
            <span>Copied ✓</span>
          ) : copyState === "error" ? (
            <span>Copy blocked</span>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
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
