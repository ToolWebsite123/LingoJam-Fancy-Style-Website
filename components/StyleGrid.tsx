"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { StyleCard } from "@/components/StyleCard";
import type { TextStyle } from "@/types/style";

export interface RenderedStyleItem {
  style: TextStyle;
  output: string;
}

interface StyleGridProps {
  items: readonly RenderedStyleItem[];
  isPreviewMode: boolean;
}

const INITIAL_BATCH_SIZE = 16;
const BATCH_INCREMENT = 16;

/**
 * PRD Section 3.4 & 12.5 — Progressive / lazy-rendered Style Card Grid.
 * Renders the initial visible batch first and loads additional cards on scroll
 * via IntersectionObserver (plus an accessible button fallback) so long inputs
 * and large style registries stay responsive with minimal DOM pressure.
 */
export function StyleGrid({ items, isPreviewMode }: StyleGridProps) {
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_BATCH_SIZE);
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
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(prev + BATCH_INCREMENT, items.length),
          );
        }
      },
      { rootMargin: "240px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, items.length]);

  const visibleItems = items.slice(0, effectiveVisibleCount);

  return (
    <div
      id="style-results-panel"
      role="tabpanel"
      aria-label="Generated fancy text styles"
      className="space-y-4"
    >
      <div
        data-testid="style-grid"
        className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-2"
      >
        {visibleItems.map(({ style, output }) => (
          <StyleCard
            key={style.id}
            styleItem={style}
            output={output}
            isPreviewMode={isPreviewMode}
          />
        ))}
      </div>

      {hasMore ? (
        <div
          ref={sentinelRef}
          className="flex flex-col items-center justify-center pt-2"
        >
          <button
            type="button"
            data-testid="load-more-styles-button"
            onClick={() =>
              setVisibleCount((prev) =>
                Math.min(prev + BATCH_INCREMENT, items.length),
              )
            }
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-bg-secondary px-5 py-2 text-sm font-medium text-text-main transition-colors hover:border-brand-primary hover:bg-bg-card"
          >
            <ChevronDown className="h-4 w-4 text-accent-blue" aria-hidden="true" />
            <span>Show more styles ({remainingCount} remaining)</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
