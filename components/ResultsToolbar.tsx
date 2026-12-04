"use client";

import { LayoutGrid, List, Search, X } from "lucide-react";
import {
  MAX_PREVIEW_FONT_SIZE,
  MIN_PREVIEW_FONT_SIZE,
  type GeneratorViewMode,
} from "@/lib/utils/preferences";
import { cn } from "@/lib/utils/cn";

interface ResultsToolbarProps {
  title: string;
  count: number;
  styleQuery: string;
  showStyleSearch?: boolean;
  showBackToAll?: boolean;
  onBackToAll?: () => void;
  fontSize: number;
  viewMode: GeneratorViewMode;
  onStyleQueryChange: (nextQuery: string) => void;
  onFontSizeChange: (nextSize: number) => void;
  onViewModeChange: (nextMode: GeneratorViewMode) => void;
}

/**
 * PRD v1.8 Section 3.2 — Results Toolbar above the full-width style grid/list.
 * Displays active view title + live count, optional "All Styles" return button
 * when viewing Favorites, inline style search filter, "Aa" preview font-size
 * slider (14–28px), and Grid / List layout toggle.
 */
export function ResultsToolbar({
  title,
  count,
  styleQuery,
  showStyleSearch = true,
  showBackToAll = false,
  onBackToAll,
  fontSize,
  viewMode,
  onStyleQueryChange,
  onFontSizeChange,
  onViewModeChange,
}: ResultsToolbarProps) {
  return (
    <div
      data-testid="results-toolbar"
      className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 ring-1 ring-[#0F0F14]/[0.07] sm:px-4"
    >
      {/* Active view title + count (+ quick return to All Styles from Favorites) */}
      <div className="flex min-w-0 items-center gap-2">
        <h2
          data-testid="active-category-heading"
          className="truncate font-heading text-sm font-bold text-text-main sm:text-base"
        >
          {title}
        </h2>
        <span
          data-testid="active-category-count"
          className="shrink-0 rounded-full bg-bg-subtle px-2.5 py-0.5 text-xs font-semibold tabular-nums text-text-secondary"
        >
          {count}
        </span>
        {showBackToAll && onBackToAll ? (
          <button
            type="button"
            onClick={onBackToAll}
            data-testid="back-to-all-styles"
            className="ml-1 inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-full border border-border-subtle bg-[#FAFAF7] px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary hover:bg-[#F3F1FF] hover:text-brand-primary"
          >
            Show all styles
          </button>
        ) : null}
      </div>

      {/* Right controls: Style Search + Aa font size slider + Grid/List toggle */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
        {showStyleSearch ? (
          <div className="relative flex min-w-0 items-center rounded-xl border border-border-subtle bg-[#FAFAF7] transition-colors focus-within:border-border-strong focus-within:bg-white">
            <Search
              className="ml-2.5 h-3.5 w-3.5 shrink-0 text-text-secondary"
              aria-hidden="true"
            />
            <label htmlFor="filter-styles-input" className="sr-only">
              Filter styles by name
            </label>
            <input
              id="filter-styles-input"
              type="text"
              data-testid="style-search-input"
              value={styleQuery}
              onChange={(event) => onStyleQueryChange(event.target.value)}
              placeholder="Filter styles…"
              className="min-h-11 w-32 bg-transparent px-2 text-xs text-text-main placeholder:text-text-secondary/65 focus:outline-none focus-visible:outline-none sm:w-40 sm:text-sm"
            />
            {styleQuery.length > 0 ? (
              <button
                type="button"
                onClick={() => onStyleQueryChange("")}
                aria-label="Clear style filter"
                data-testid="clear-style-search"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-secondary hover:text-text-main"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          <label
            htmlFor="preview-font-size-slider"
            className="text-xs font-semibold text-text-main select-none"
          >
            Aa
          </label>
          <input
            id="preview-font-size-slider"
            type="range"
            min={MIN_PREVIEW_FONT_SIZE}
            max={MAX_PREVIEW_FONT_SIZE}
            step={1}
            value={fontSize}
            onChange={(event) => onFontSizeChange(Number(event.target.value))}
            aria-label="Preview font size"
            data-testid="font-size-slider"
            className="h-2 w-20 cursor-pointer accent-[#6D4AFF] sm:w-24"
          />
          <span
            data-testid="font-size-value"
            className="w-8 text-right text-xs font-medium tabular-nums text-text-secondary"
          >
            {fontSize}px
          </span>
        </div>

        <div
          role="group"
          aria-label="Results view layout"
          className="inline-flex items-center rounded-xl bg-bg-subtle p-0.5"
        >
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            aria-label="Grid view"
            aria-pressed={viewMode === "grid"}
            data-testid="view-toggle-grid"
            className={cn(
              "inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] transition-colors",
              viewMode === "grid"
                ? "bg-brand-primary text-white shadow-2xs"
                : "text-text-secondary hover:text-text-main",
            )}
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            aria-label="List view"
            aria-pressed={viewMode === "list"}
            data-testid="view-toggle-list"
            className={cn(
              "inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] transition-colors",
              viewMode === "list"
                ? "bg-brand-primary text-white shadow-2xs"
                : "text-text-secondary hover:text-text-main",
            )}
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
