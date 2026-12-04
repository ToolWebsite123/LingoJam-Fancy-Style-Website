"use client";

import { StyleRow } from "@/components/StyleRow";
import { INITIAL_POPULAR_DISPLAY_COUNT } from "@/lib/unicode/registry";
import type { TextStyle } from "@/types/style";

export interface RenderedStyleItem {
  style: TextStyle;
  output: string;
}

interface StyleListProps {
  items: readonly RenderedStyleItem[];
  labelledById: string;
  showAll: boolean;
  canExpand: boolean;
  totalStylesCount: number;
  onShowAll: () => void;
  onStyleCopied?: (styleItem: TextStyle) => void;
}

/**
 * PRD v1.3 Section 3.2 — Clean Vertical Style Results List.
 * Displays the first 15 popular styles initially in "All", followed by a
 * "Show all styles (N)" button where N comes directly from the real style registry.
 */
export function StyleList({
  items,
  labelledById,
  showAll,
  canExpand,
  totalStylesCount,
  onShowAll,
  onStyleCopied,
}: StyleListProps) {
  const shouldSlice = canExpand && !showAll && items.length > INITIAL_POPULAR_DISPLAY_COUNT;
  const visibleItems = shouldSlice
    ? items.slice(0, INITIAL_POPULAR_DISPLAY_COUNT)
    : items;

  return (
    <div
      id="style-results-panel"
      role="tabpanel"
      aria-labelledby={labelledById}
      className="space-y-4"
    >
      <div
        data-testid="style-list"
        className="divide-y divide-border-subtle/60 border-y border-border-subtle/60"
      >
        {visibleItems.map(({ style, output }) => (
          <StyleRow
            key={style.id}
            styleItem={style}
            output={output}
            onStyleCopied={onStyleCopied}
          />
        ))}
      </div>

      {shouldSlice ? (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            data-testid="show-all-styles-button"
            onClick={onShowAll}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-border-subtle px-5 py-2.5 text-sm font-medium text-text-main transition-colors hover:border-brand-primary hover:text-brand-primary-soft"
          >
            Show all styles ({totalStylesCount})
          </button>
        </div>
      ) : null}
    </div>
  );
}

