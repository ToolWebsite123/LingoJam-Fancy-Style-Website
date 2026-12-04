"use client";

import type { KeyboardEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { STYLE_CATEGORIES } from "@/lib/constants/categories";
import { cn } from "@/lib/utils/cn";
import type { StyleCategoryId } from "@/types/style";

interface CategoryTabsProps {
  activeCategory: StyleCategoryId;
  counts: Record<StyleCategoryId, number>;
  onSelectCategory: (categoryId: StyleCategoryId) => void;
}

/**
 * PRD v1.5 Section 3.5 — Pill-style horizontal category tabs.
 * Accent color (#6D4AFF) ONLY on the active tab, hidden scrollbar,
 * and smooth CSS mask fade edges whenever horizontal overflow exists.
 */
export function CategoryTabs({
  activeCategory,
  counts,
  onSelectCategory,
}: CategoryTabsProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [fadeState, setFadeState] = useState<{ left: boolean; right: boolean }>(
    { left: false, right: false },
  );

  const updateFades = useCallback(() => {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    const maxScroll = el.scrollWidth - el.clientWidth;
    const left = el.scrollLeft > 4;
    const right = maxScroll > 4 && el.scrollLeft < maxScroll - 4;
    setFadeState((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right },
    );
  }, []);

  useEffect(() => {
    updateFades();
    const el = scrollRef.current;
    if (!el) {
      return;
    }

    el.addEventListener("scroll", updateFades, { passive: true });
    window.addEventListener("resize", updateFades);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateFades);
      resizeObserver.observe(el);
    }

    return () => {
      el.removeEventListener("scroll", updateFades);
      window.removeEventListener("resize", updateFades);
      resizeObserver?.disconnect();
    };
  }, [updateFades]);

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

  const maskImage =
    fadeState.left && fadeState.right
      ? "linear-gradient(to right, transparent 0px, black 28px, black calc(100% - 28px), transparent 100%)"
      : fadeState.right
        ? "linear-gradient(to right, black calc(100% - 32px), transparent 100%)"
        : fadeState.left
          ? "linear-gradient(to right, transparent 0px, black 32px, black 100%)"
          : undefined;

  return (
    <div className="min-w-0 scroll-mt-36">
      <div
        ref={scrollRef}
        role="tablist"
        aria-label="Fancy text style categories"
        style={
          maskImage
            ? { maskImage, WebkitMaskImage: maskImage }
            : undefined
        }
        className="tabs-scroll-hidden flex items-center gap-1.5 overflow-x-auto py-1"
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
                "inline-flex min-h-11 shrink-0 scroll-mt-36 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm",
                isSelected
                  ? "bg-brand-primary text-white"
                  : "bg-transparent text-text-secondary hover:bg-bg-subtle hover:text-text-main",
              )}
            >
              <span>{category.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] tabular-nums",
                  isSelected
                    ? "bg-black/20 text-white"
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
