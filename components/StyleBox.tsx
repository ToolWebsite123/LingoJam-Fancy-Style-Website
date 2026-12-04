"use client";

import { memo, useEffect, useId, useRef, useState } from "react";
import { Check, Copy, Info } from "lucide-react";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

interface StyleBoxProps {
  styleItem: TextStyle;
  output: string;
  index: number;
  onStyleCopied?: (styleItem: TextStyle) => void;
}

const IMMEDIATE_REVEAL_COUNT = 6;

/**
 * PRD v1.4 Section 3.2 — Stylish Animated Style Box (2 per row on desktop, 1 on mobile).
 *
 * - Clean interior: small muted style name + compact (i) compatibility tooltip,
 *   LARGE generated fancy text as primary focus, neutral outline copy icon button
 *   (accent purple only on hover, focus, and "Copied ✓" state).
 * - Whole box clickable to copy, with subtle accent highlight and "Copied ✓" feedback.
 * - Lightweight GPU-composited scroll-reveal animation (zero CLS, honors prefers-reduced-motion).
 * - Strictly NO category chips, NO script badges, NO descriptions, NO "SAMPLE" labels.
 * - Security: output rendered strictly as React text node (never HTML).
 */
export const StyleBox = memo(function StyleBox({
  styleItem,
  output,
  index,
  onStyleCopied,
}: StyleBoxProps) {
  const isInitiallyVisible = index < IMMEDIATE_REVEAL_COUNT;
  const [revealed, setRevealed] = useState<boolean>(
    () =>
      isInitiallyVisible || typeof IntersectionObserver === "undefined",
  );
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);

  const infoOpen = hoverOpen || pinnedOpen;
  const tooltipId = useId();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  // Scroll-reveal entrance for boxes below the initial fold
  useEffect(() => {
    if (revealed || isInitiallyVisible) {
      return;
    }

    const node = boxRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "40px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [revealed, isInitiallyVisible]);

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

  function handleBoxClick() {
    const selection =
      typeof window !== "undefined" ? window.getSelection()?.toString() : "";
    if (selection && selection.length > 0) {
      return;
    }
    void triggerCopy();
  }

  const staggerMs = isInitiallyVisible
    ? index * 45
    : (index % 2) * 65;

  return (
    <div
      ref={boxRef}
      data-testid={`style-box-${styleItem.id}`}
      data-copy-state={copyState}
      data-revealed={revealed ? "true" : "false"}
      onClick={handleBoxClick}
      style={{
        transitionDelay: isInitiallyVisible ? "0ms" : `${staggerMs}ms`,
        animationDelay: isInitiallyVisible ? `${staggerMs}ms` : "0ms",
      }}
      className={cn(
        "style-box-surface group relative flex min-w-0 cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-5 hover:-translate-y-0.5",
        isInitiallyVisible
          ? "style-box-enter"
          : revealed
            ? "style-box-visible"
            : "style-box-hidden",
        copyState === "copied"
          ? "border-brand-primary bg-brand-primary/10"
          : "border-border-subtle bg-bg-card hover:border-brand-primary/60",
      )}
    >
      {/* Top strip: Muted style name + (i) tooltip on left; neutral copy icon button on right */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-xs font-medium text-text-secondary">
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
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-text-secondary/75 transition-colors hover:text-brand-primary-soft focus-visible:text-brand-primary-soft"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {infoOpen ? (
              <div
                id={tooltipId}
                role="tooltip"
                className="absolute top-full left-0 z-20 mt-2 w-60 max-w-[calc(100vw-3rem)] rounded-lg border border-border-strong bg-bg-secondary px-3 py-2 text-xs leading-relaxed text-text-main shadow-md"
              >
                {styleItem.compatibilityNotes}
              </div>
            ) : null}
          </div>
        </div>

        {/* Single neutral ghost/outline Copy button (>= 44px tap target) */}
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
                : "border-border-subtle bg-transparent text-text-secondary group-hover:border-brand-primary/60 hover:border-brand-primary hover:text-brand-primary-soft focus-visible:border-brand-primary focus-visible:text-brand-primary-soft",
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

      {/* Main focus: LARGE generated fancy text */}
      <p
        data-testid={`style-output-${styleItem.id}`}
        className="font-unicode-preview max-h-36 overflow-y-auto text-xl leading-snug text-text-main sm:text-2xl"
      >
        {output}
      </p>
    </div>
  );
});

