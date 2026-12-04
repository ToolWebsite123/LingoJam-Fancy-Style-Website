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
 * PRD Section 3.5 — Accessible, horizontally scrollable Category Tabs
 * with live counts derived strictly from the central Style Registry.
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
    <div className="min-w-0">
      <div
        role="tablist"
        aria-label="Fancy text style categories"
        className="tabs-scroll flex items-center gap-2 overflow-x-auto pb-2"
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
                "inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm",
                isSelected
                  ? "border-brand-primary bg-brand-primary-strong text-white shadow-sm shadow-brand-primary/25"
                  : "border-border-subtle bg-bg-secondary text-text-secondary hover:border-border-strong hover:bg-bg-card hover:text-text-main",
              )}
            >
              <span>{category.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] tabular-nums",
                  isSelected
                    ? "bg-white/20 text-white"
                    : "bg-bg-main/80 text-text-secondary",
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
