"use client";

import { memo, useEffect, useId, useRef, useState } from "react";
import { Check, Copy, Info } from "lucide-react";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

interface StyleRowProps {
  styleItem: TextStyle;
  output: string;
  onStyleCopied?: (styleItem: TextStyle) => void;
}

/**
 * PRD v1.3 Section 3.2 — Minimal, High-Clarity Style Result Row.
 *
 * Design rules strictly enforced:
 * - One clean row per style (no big cards, no boxes inside boxes).
 * - Small muted style name + compact (i) compatibility info tooltip.
 * - LARGE generated fancy text as the primary visual focus.
 * - Neutral outline/ghost copy icon button on right; single accent ONLY on hover, focus, and Copied state.
 * - Entire row is clickable to copy, highlighting briefly and showing "Copied ✓".
 * - NO category chips, NO script badges, NO descriptions, NO "SAMPLE" labels.
 * - Security: output rendered strictly as React text node (never HTML).
 */
export const StyleRow = memo(function StyleRow({
  styleItem,
  output,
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
      resetTimerRef.current = setTimeout(() => setCopyState("idle"), 1800);
    } else {
      setCopyState("error");
      resetTimerRef.current = setTimeout(() => setCopyState("idle"), 3500);
    }
  }

  function handleRowClick() {
    // Allow users to drag-select text manually without forcing a copy click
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
      data-copy-state={copyState}
      onClick={handleRowClick}
      style={{
        contentVisibility: "auto",
        containIntrinsicSize: "auto 88px",
      }}
      className={cn(
        "group relative flex min-w-0 cursor-pointer items-center justify-between gap-4 px-2 py-4 transition-colors sm:px-3",
        copyState === "copied"
          ? "bg-brand-primary/12"
          : "hover:bg-bg-secondary/60",
      )}
    >
      {/* Left: Muted style name + (i) tooltip and LARGE generated output */}
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-text-secondary">
            {styleItem.name}
          </span>

          <div
            className="relative inline-flex"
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
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-text-secondary/70 transition-colors hover:text-brand-primary-soft focus-visible:text-brand-primary-soft"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {infoOpen ? (
              <div
                id={tooltipId}
                role="tooltip"
                className="absolute bottom-full left-0 z-20 mb-2 w-60 max-w-[calc(100vw-3rem)] rounded-lg border border-border-strong bg-bg-card px-3 py-2 text-xs leading-relaxed text-text-main shadow-md"
              >
                {styleItem.compatibilityNotes}
              </div>
            ) : null}
          </div>
        </div>

        <p
          data-testid={`style-output-${styleItem.id}`}
          className="font-unicode-preview max-h-40 overflow-y-auto text-xl leading-snug text-text-main sm:text-2xl"
        >
          {output}
        </p>
      </div>

      {/* Right: Single neutral ghost/outline Copy button (>= 44px tap target) */}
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
            "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
            copyState === "copied"
              ? "border-brand-primary bg-brand-primary/15 text-brand-primary-soft"
              : "border-border-subtle/70 bg-transparent text-text-secondary group-hover:border-brand-primary/60 hover:border-brand-primary hover:text-brand-primary-soft focus-visible:border-brand-primary focus-visible:text-brand-primary-soft",
          )}
        >
          {copyState === "copied" ? (
            <>
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Copied ✓</span>
            </>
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

