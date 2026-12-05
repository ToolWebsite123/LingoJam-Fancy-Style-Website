"use client";

import type { ComponentType } from "react";
import {
  Bold,
  Circle,
  Code2,
  Crown,
  Flame,
  Ghost,
  Heart,
  Italic,
  LayoutGrid,
  PenTool,
  Sigma,
  Sparkles,
  Subscript,
  Superscript,
  Type,
  Wand2,
  Waves,
  Zap,
} from "lucide-react";
import { GENERATOR_CATEGORY_TABS } from "@/lib/constants/categories";
import { cn } from "@/lib/utils/cn";
import type { StyleCategoryId } from "@/types/style";

export type GeneratorCategoryFilterId = StyleCategoryId | "favorites";

interface CategoryNavProps {
  activeCategory: GeneratorCategoryFilterId;
  categoryCounts: Readonly<Record<string, number>>;
  favoriteCount: number;
  onSelectCategory: (categoryId: GeneratorCategoryFilterId) => void;
}

const CATEGORY_ICONS: Partial<
  Record<StyleCategoryId, ComponentType<{ className?: string }>>
> = {
  all: LayoutGrid,
  popular: Flame,
  bold: Bold,
  italic: Italic,
  cursive: PenTool,
  gothic: Crown,
  bubble: Circle,
  "small-text": Type,
  superscript: Superscript,
  subscript: Subscript,
  "double-struck": Sigma,
  monospace: Code2,
  vaporwave: Waves,
  glitch: Zap,
  zalgo: Ghost,
  decorative: Wand2,
  symbols: Sparkles,
};

/**
 * Desktop Left Sticky Category Sidebar (>= 1024px / lg:block).
 * Shows icon + label + live count from TEXT_STYLES + Favorites shortcut.
 */
export function DesktopCategorySidebar({
  activeCategory,
  categoryCounts,
  favoriteCount,
  onSelectCategory,
}: CategoryNavProps) {
  return (
    <aside
      aria-label="Font style categories"
      data-testid="category-sidebar"
      className="hidden w-[240px] shrink-0 lg:block"
    >
      <div className="results-list-surface sticky top-[148px] max-h-[calc(100vh-10.5rem)] overflow-y-auto rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-3">
        <div className="mb-2 flex items-center justify-between px-2.5 pt-1 pb-2 border-b border-border-subtle">
          <h2 className="text-[11px] font-bold tracking-[0.08em] text-text-secondary uppercase">
            Categories
          </h2>
          <span className="text-[11px] font-semibold text-text-secondary tabular-nums">
            {GENERATOR_CATEGORY_TABS.length}
          </span>
        </div>

        <ul className="space-y-0.5">
          {/* Favorites quick filter right below All/Popular or at top when saved */}
          <li>
            <button
              type="button"
              onClick={() => onSelectCategory("favorites")}
              aria-pressed={activeCategory === "favorites"}
              data-testid="sidebar-category-favorites"
              className={cn(
                "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-sm font-medium transition-colors",
                activeCategory === "favorites"
                  ? "bg-brand-primary text-white shadow-[0_6px_16px_-6px_rgba(109,74,255,0.55)]"
                  : "text-text-main hover:bg-[#F3F1FF] hover:text-brand-primary",
              )}
            >
              <span className="inline-flex min-w-0 items-center gap-2.5">
                <Heart
                  className={cn(
                    "h-4 w-4 shrink-0",
                    activeCategory === "favorites"
                      ? "fill-current text-white"
                      : favoriteCount > 0
                        ? "fill-brand-primary text-brand-primary"
                        : "text-text-secondary",
                  )}
                  aria-hidden="true"
                />
                <span className="truncate">Favorites</span>
              </span>
              <span
                data-testid="sidebar-count-favorites"
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                  activeCategory === "favorites"
                    ? "bg-black/20 text-white"
                    : "bg-bg-subtle text-text-secondary",
                )}
              >
                {favoriteCount}
              </span>
            </button>
          </li>

          {GENERATOR_CATEGORY_TABS.map((cat) => {
            const isSelected = activeCategory === cat.id;
            const count = categoryCounts[cat.id] ?? 0;
            const Icon = CATEGORY_ICONS[cat.id] ?? Sparkles;

            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  aria-pressed={isSelected}
                  data-testid={`sidebar-category-${cat.id}`}
                  className={cn(
                    "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-sm font-medium transition-colors",
                    isSelected
                      ? "bg-brand-primary text-white shadow-[0_6px_16px_-6px_rgba(109,74,255,0.55)]"
                      : "text-text-main hover:bg-[#F3F1FF] hover:text-brand-primary",
                  )}
                >
                  <span className="inline-flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isSelected ? "text-white" : "text-text-secondary",
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{cat.label}</span>
                  </span>
                  <span
                    data-testid={`sidebar-count-${cat.id}`}
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                      isSelected
                        ? "bg-black/20 text-white"
                        : "bg-bg-subtle text-text-secondary",
                    )}
                  >
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}

/**
 * Mobile & Tablet Horizontally Scrollable Category Bar (< 1024px / lg:hidden).
 * Keeps >= 44px tap targets and smooth horizontal scroll with zero page overflow.
 */
export function MobileCategoryStrip({
  activeCategory,
  categoryCounts,
  favoriteCount,
  onSelectCategory,
}: CategoryNavProps) {
  const showFavoritesPill =
    favoriteCount > 0 || activeCategory === "favorites";

  return (
    <nav
      aria-label="Mobile font style categories"
      data-testid="category-tabs-mobile"
      className="min-w-0 lg:hidden"
    >
      <div className="tabs-scroll-hidden flex flex-nowrap items-center gap-2 overflow-x-auto pb-1">
        {showFavoritesPill ? (
          <button
            type="button"
            onClick={() => onSelectCategory("favorites")}
            aria-pressed={activeCategory === "favorites"}
            data-testid="mobile-category-favorites"
            className={cn(
              "inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-all sm:text-sm",
              activeCategory === "favorites"
                ? "bg-brand-primary text-white shadow-[0_6px_16px_-6px_rgba(109,74,255,0.55)]"
                : "border border-[#0F0F14]/[0.09] bg-white text-text-main hover:border-brand-primary/45 hover:bg-[#F3F1FF] hover:text-brand-primary",
            )}
          >
            <Heart
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                activeCategory === "favorites"
                  ? "fill-current text-white"
                  : "fill-brand-primary text-brand-primary",
              )}
              aria-hidden="true"
            />
            <span>Favorites</span>
            <span
              data-testid="mobile-count-favorites"
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                activeCategory === "favorites"
                  ? "bg-black/20 text-white"
                  : "bg-bg-subtle text-text-secondary",
              )}
            >
              {favoriteCount}
            </span>
          </button>
        ) : null}

        {GENERATOR_CATEGORY_TABS.map((cat) => {
          const isSelected = activeCategory === cat.id;
          const count = categoryCounts[cat.id] ?? 0;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              aria-pressed={isSelected}
              data-testid={`mobile-category-${cat.id}`}
              className={cn(
                "inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-all sm:text-sm",
                isSelected
                  ? "bg-brand-primary text-white shadow-[0_6px_16px_-6px_rgba(109,74,255,0.55)]"
                  : "border border-[#0F0F14]/[0.09] bg-white text-text-main hover:border-brand-primary/45 hover:bg-[#F3F1FF] hover:text-brand-primary",
              )}
            >
              <span>{cat.label}</span>
              <span
                data-testid={`mobile-count-${cat.id}`}
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                  isSelected
                    ? "bg-black/20 text-white"
                    : "bg-bg-subtle text-text-secondary",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

