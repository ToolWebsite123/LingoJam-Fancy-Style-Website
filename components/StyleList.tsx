"use client";

import { useState } from "react";
import { StyleRow } from "@/components/StyleRow";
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
 * PRD v1.5 Section 3.2 — Show the 15 Popular styles first, with a "Show all N styles"
 * button below instead of dumping all 45 styles at once.
 */
export const INITIAL_VISIBLE_STYLES = 15;

/**
 * Single rounded white container of hairline-divided rows (no big empty cards).
 */
export function StyleList({
  items,
  labelledById,
  isTabPanel = true,
  onStyleCopied,
}: StyleListProps) {
  const [showAll, setShowAll] = useState(false);

  const hasHiddenStyles = !showAll && items.length > INITIAL_VISIBLE_STYLES;
  const visibleItems = hasHiddenStyles
    ? items.slice(0, INITIAL_VISIBLE_STYLES)
    : items;

  return (
    <div
      id="style-results-panel"
      role={isTabPanel ? "tabpanel" : undefined}
      aria-labelledby={labelledById}
      className="space-y-5"
    >
      <div
        data-testid="style-list"
        className="results-list-surface divide-y divide-border-subtle/80 rounded-[20px] bg-white ring-1 ring-[#0F0F14]/[0.07]"
      >
        {visibleItems.map(({ style, output }, index) => (
          <StyleRow
            key={style.id}
            styleItem={style}
            output={output}
            index={index}
            onStyleCopied={onStyleCopied}
          />
        ))}
      </div>

      {hasHiddenStyles ? (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            data-testid="show-all-styles-button"
            onClick={() => setShowAll(true)}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-white px-6 py-2.5 text-sm font-medium text-text-main transition-colors hover:border-brand-primary hover:bg-[#F3F1FF] hover:text-brand-primary"
          >
            Show all {items.length} styles
          </button>
        </div>
      ) : null}
    </div>
  );
}
