"use client";

import { useEffect, useRef, useState } from "react";
import { StyleBox } from "@/components/StyleBox";
import type { TextStyle } from "@/types/style";

export interface RenderedStyleItem {
  style: TextStyle;
  output: string;
}

interface StyleListProps {
  items: readonly RenderedStyleItem[];
  labelledById: string;
  isTabPanel?: boolean;
  onStyleCopied?: (styleItem: TextStyle) => void;
}

/**
 * Even batch size (12 = 6 clean pairs of 2 boxes per line) so rows stay symmetrical
 * while more batches load smoothly as the user scrolls down.
 */
export const INITIAL_SCROLL_BATCH_SIZE = 12;
const SCROLL_BATCH_INCREMENT = 12;

/**
 * PRD v1.4 Section 3.2 — 2-Per-Line Animated Stylish Box Grid with Scroll-Triggered Loading.
 *
 * - Displays 2 stylish boxes per row on desktop/tablet (grid-cols-1 md:grid-cols-2).
 * - Automatically reveals the next batch of boxes as the user scrolls via IntersectionObserver.
 * - Includes an accessible fallback "Load more styles" button for keyboard users.
 */
export function StyleList({
  items,
  labelledById,
  isTabPanel = true,
  onStyleCopied,
}: StyleListProps) {
  const [visibleCount, setVisibleCount] = useState<number>(
    INITIAL_SCROLL_BATCH_SIZE,
  );
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const effectiveVisibleCount = Math.min(visibleCount, items.length);
  const hasMore = effectiveVisibleCount < items.length;
  const remainingCount = items.length - effectiveVisibleCount;

  useEffect(() => {
    if (!hasMore) {
      return;
    }

    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(prev + SCROLL_BATCH_INCREMENT, items.length),
          );
        }
      },
      { rootMargin: "180px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, items.length]);

  const visibleItems = items.slice(0, effectiveVisibleCount);

  return (
    <div
      id="style-results-panel"
      role={isTabPanel ? "tabpanel" : undefined}
      aria-labelledby={labelledById}
      className="space-y-6"
    >
      <div
        data-testid="style-grid"
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {visibleItems.map(({ style, output }, index) => (
          <StyleBox
            key={style.id}
            styleItem={style}
            output={output}
            index={index}
            onStyleCopied={onStyleCopied}
          />
        ))}
      </div>

      {hasMore ? (
        <div
          ref={sentinelRef}
          data-testid="scroll-load-sentinel"
          className="flex flex-col items-center justify-center gap-2 pt-2"
        >
          <button
            type="button"
            data-testid="load-more-styles-button"
            onClick={() =>
              setVisibleCount((prev) =>
                Math.min(prev + SCROLL_BATCH_INCREMENT, items.length),
              )
            }
            className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-bg-secondary px-5 py-2.5 text-sm font-medium text-text-main transition-colors hover:border-brand-primary hover:text-brand-primary-soft"
          >
            Show more styles ({remainingCount} remaining)
          </button>
        </div>
      ) : null}
    </div>
  );
}
