"use client";

import { useMemo, useState } from "react";
import { Heart } from "lucide-react";
import { StyleCard } from "@/components/StyleCard";
import { StyleRow } from "@/components/StyleRow";
import type { GeneratorViewMode } from "@/lib/utils/preferences";
import type { TextStyle } from "@/types/style";

export interface RenderedStyleItem {
  style: TextStyle;
  output: string;
}

interface StyleListProps {
  styles: readonly TextStyle[];
  liveText: string;
  viewMode: GeneratorViewMode;
  fontSize: number;
  favoriteSet: ReadonlySet<string>;
  isFavoritesFilter?: boolean;
  /** True when rendered beside the desktop category sidebar (uses 3-col desktop grid) */
  hasSidebar?: boolean;
  onToggleFavorite: (styleId: string) => void;
  onStyleCopied?: (styleItem: TextStyle) => void;
  onBrowseAllClick?: () => void;
}

/**
 * PRD Section 3.4 & 11 — Progressive rendering for large full-width style grids.
 * Initial 12 cards = 3 full rows of 4 on xl desktop (4 rows of 3 on lg, 6 rows of 2 on sm),
 * keeping initial hydration and TBT ultra-fast while letting users reveal all
 * remaining styles on click without pushing How-to-Use / FAQ sections out of reach.
 */
export const INITIAL_LAZY_RENDER_COUNT = 12;

export function StyleList({
  styles,
  liveText,
  viewMode,
  fontSize,
  favoriteSet,
  isFavoritesFilter = false,
  hasSidebar = false,
  onToggleFavorite,
  onStyleCopied,
  onBrowseAllClick,
}: StyleListProps) {
  const [visibleCount, setVisibleCount] = useState<number>(
    INITIAL_LAZY_RENDER_COUNT,
  );

  const effectiveVisibleCount = Math.min(visibleCount, styles.length);
  const hasMore = effectiveVisibleCount < styles.length;

  // Transform only the visible slice so initial load never computes off-screen styles
  const visibleItems: RenderedStyleItem[] = useMemo(() => {
    const slice = hasMore ? styles.slice(0, effectiveVisibleCount) : styles;
    return slice.map((style) => ({
      style,
      output: style.transform(liveText),
    }));
  }, [styles, liveText, hasMore, effectiveVisibleCount]);

  if (styles.length === 0) {
    return (
      <div
        data-testid="empty-results-state"
        className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white px-6 py-12 text-center ring-1 ring-[#0F0F14]/[0.07]"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F3F1FF] text-brand-primary">
          <Heart className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="font-heading text-base font-bold text-text-main">
          {isFavoritesFilter ? "No favorite styles yet" : "No styles found"}
        </p>
        <p className="max-w-sm text-sm text-text-secondary">
          {isFavoritesFilter
            ? "Click the heart icon on any style card to save your go-to fonts here for quick access."
            : "Choose another category or clear your search filter to browse available Unicode styles."}
        </p>
        {onBrowseAllClick ? (
          <button
            type="button"
            onClick={onBrowseAllClick}
            className="mt-1 inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-strong"
          >
            Browse all styles
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div id="style-results-panel" className="space-y-4">
      {viewMode === "list" ? (
        <div
          data-testid="style-list"
          className="results-list-surface divide-y divide-border-subtle/80 rounded-[18px] bg-white ring-1 ring-[#0F0F14]/[0.07]"
        >
          {visibleItems.map(({ style, output }, index) => (
            <StyleRow
              key={style.id}
              styleItem={style}
              output={output}
              fontSize={fontSize}
              isFavorite={favoriteSet.has(style.id)}
              deferRender={index >= INITIAL_LAZY_RENDER_COUNT}
              onToggleFavorite={onToggleFavorite}
              onStyleCopied={onStyleCopied}
            />
          ))}
        </div>
      ) : (
        <div
          data-testid="style-grid"
          className={
            hasSidebar
              ? "grid grid-cols-1 items-stretch gap-4 min-[520px]:grid-cols-2 lg:grid-cols-3"
              : "grid grid-cols-1 items-stretch gap-4 min-[520px]:grid-cols-2 lg:grid-cols-4"
          }
        >
          {visibleItems.map(({ style, output }, index) => (
            <StyleCard
              key={style.id}
              styleItem={style}
              output={output}
              fontSize={fontSize}
              isFavorite={favoriteSet.has(style.id)}
              deferRender={index >= INITIAL_LAZY_RENDER_COUNT}
              onToggleFavorite={onToggleFavorite}
              onStyleCopied={onStyleCopied}
            />
          ))}
        </div>
      )}

      {hasMore ? (
        <div
          data-testid="lazy-load-sentinel"
          className="flex justify-center pt-1"
        >
          <button
            type="button"
            data-testid="show-all-styles-button"
            onClick={() => setVisibleCount(styles.length)}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-white px-6 py-2 text-sm font-medium text-text-main transition-colors hover:border-brand-primary hover:bg-[#F3F1FF] hover:text-brand-primary"
          >
            Show all {styles.length} styles
          </button>
        </div>
      ) : null}
    </div>
  );
}
