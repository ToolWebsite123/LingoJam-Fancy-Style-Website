"use client";

import { memo, useEffect, useId, useRef, useState } from "react";
import { Check, Copy, Info } from "lucide-react";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

interface StyleRowProps {
  styleItem: TextStyle;
  output: string;
  index: number;
  onStyleCopied?: (styleItem: TextStyle) => void;
}

/**
 * PRD v1.5 Section 3.2 — Clean Minimalist Style Row inside ONE rounded container.
 *
 * - Left: muted uppercase style name (11–12px, letter-spaced) + quiet (i) tooltip.
 * - Center: large generated text (22–26px), unmistakable focus of the row.
 * - Right: ghost copy icon that strengthens on hover.
 * - Hover background: #F3F1FF. Whole row clickable to copy with soft accent flash.
 * - Quick subtle stagger fade-in (150–250ms total, zero bounce).
 * - Security: output rendered strictly as a React text node (never HTML).
 */
export const StyleRow = memo(function StyleRow({
  styleItem,
  output,
  index,
  onStyleCopied,
}: StyleRowProps) {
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

  function handleRowClick() {
    const selection =
      typeof window !== "undefined" ? window.getSelection()?.toString() : "";
    if (selection && selection.length > 0) {
      return;
    }
    void triggerCopy();
  }

  // Total stagger completes cleanly inside ~240ms (180ms animation + <= 60ms delay)
  const delayMs = Math.min(index * 10, 60);

  return (
    <div
      data-testid={`style-row-${styleItem.id}`}
      data-copy-state={copyState}
      onClick={handleRowClick}
      style={{ animationDelay: `${delayMs}ms` }}
      className={cn(
        "style-row-enter group relative flex cursor-pointer items-center justify-between gap-3 px-4 py-4 transition-colors duration-150 first:rounded-t-[20px] last:rounded-b-[20px] sm:px-6 md:grid md:grid-cols-[164px_minmax(0,1fr)_auto] md:gap-6",
        copyState === "copied"
          ? "bg-[#F3F1FF] ring-1 ring-inset ring-brand-primary/35"
          : "bg-white hover:bg-[#F3F1FF]",
      )}
    >
      {/* Mobile stacked wrapper (Label + Output) / Desktop separated Left & Center columns */}
      <div className="min-w-0 flex-1 space-y-1.5 md:contents">
        {/* Left: Small muted uppercase style label + quiet (i) compatibility info */}
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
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
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-text-secondary/55 transition-colors hover:text-brand-primary focus-visible:text-brand-primary"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {infoOpen ? (
              <div
                id={tooltipId}
                role="tooltip"
                className="absolute top-full left-0 z-30 mt-1.5 w-60 max-w-[calc(100vw-3rem)] rounded-xl border border-border-strong bg-white px-3 py-2 text-xs leading-relaxed font-normal tracking-normal text-text-main normal-case shadow-md"
              >
                {styleItem.compatibilityNotes}
              </div>
            ) : null}
          </div>
        </div>

        {/* Center: Large generated fancy text (22–26px, primary visual focus) */}
        <p
          data-testid={`style-output-${styleItem.id}`}
          className="font-unicode-preview max-h-36 overflow-y-auto text-[22px] leading-snug text-text-main sm:text-[25px]"
        >
          {output}
        </p>
      </div>

      {/* Right: Ghost copy icon button (appears stronger on hover, accent on copied) */}
      <div
        className="shrink-0"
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
            "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition-all",
            copyState === "copied"
              ? "bg-brand-primary/12 text-brand-primary"
              : "bg-transparent text-text-secondary/55 group-hover:text-text-main hover:bg-white hover:text-brand-primary focus-visible:text-brand-primary",
          )}
        >
          {copyState === "copied" ? (
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : copyState === "error" ? (
            <span>Blocked</span>
          ) : (
            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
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
    </div>
  );
});

