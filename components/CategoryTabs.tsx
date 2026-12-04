"use client";

import type { KeyboardEvent } from "react";
import { STYLE_CATEGORIES } from "@/lib/constants/categories";
import { cn } from "@/lib/utils/cn";
import type { StyleCategoryId } from "@/types/style";

interface CategoryTabsProps {
  activeCategory: StyleCategoryId;
  counts: Record<StyleCategoryId, number>;
  onSelectCategory: (categoryId: StyleCategoryId) => void;
}

/**
 * PRD v1.3 Section 3.5 — Single horizontal scrollable row of category tabs.
 * Neutral inactive state with single-accent active pill and >= 44px mobile tap targets.
 */
export function CategoryTabs({
  activeCategory,
  counts,
  onSelectCategory,
}: CategoryTabsProps) {
  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % STYLE_CATEGORIES.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex =
        (currentIndex - 1 + STYLE_CATEGORIES.length) % STYLE_CATEGORIES.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = STYLE_CATEGORIES.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = STYLE_CATEGORIES[nextIndex];
      if (target) {
        onSelectCategory(target.id);
        const tabEl = document.getElementById(`category-tab-${target.id}`);
        tabEl?.focus();
      }
    }
  }

  return (
    <div className="min-w-0 scroll-mt-36">
      <div
        role="tablist"
        aria-label="Fancy text style categories"
        className="tabs-scroll flex items-center gap-1.5 overflow-x-auto pb-2"
      >
        {STYLE_CATEGORIES.map((category, index) => {
          const isSelected = category.id === activeCategory;
          const count = counts[category.id] ?? 0;

          return (
            <button
              key={category.id}
              id={`category-tab-${category.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="style-results-panel"
              tabIndex={isSelected ? 0 : -1}
              data-testid={`category-tab-${category.id}`}
              onClick={() => onSelectCategory(category.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                "inline-flex min-h-11 shrink-0 scroll-mt-36 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm",
                isSelected
                  ? "border-brand-primary bg-brand-primary-strong text-white"
                  : "border-transparent bg-transparent text-text-secondary hover:border-border-subtle hover:bg-bg-secondary hover:text-text-main",
              )}
            >
              <span>{category.label}</span>
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-[11px] tabular-nums",
                  isSelected
                    ? "bg-black/25 text-white"
                    : "text-text-secondary",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
