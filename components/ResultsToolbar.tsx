"use client";

import {
  ArrowUpDown,
  Download,
  LayoutGrid,
  List,
  Shuffle,
  X,
} from "lucide-react";
import {
  MAX_PREVIEW_FONT_SIZE,
  MIN_PREVIEW_FONT_SIZE,
  type GeneratorViewMode,
} from "@/lib/utils/preferences";
import { cn } from "@/lib/utils/cn";

export type StyleSortOption = "popular" | "az";

interface ResultsToolbarProps {
  title: string;
  count: number;
  styleQuery: string;
  sortMode: StyleSortOption;
  showStyleSearch?: boolean;
  showSort?: boolean;
  showBackToAll?: boolean;
  onBackToAll?: () => void;
  showClearRecentCopied?: boolean;
  onClearRecentCopied?: () => void;
  onShuffleStyle?: () => void;
  onExportTxt?: () => void;
  fontSize: number;
  viewMode: GeneratorViewMode;
  onStyleQueryChange: (nextQuery: string) => void;
  onSortModeChange: (nextSort: StyleSortOption) => void;
  onFontSizeChange: (nextSize: number) => void;
  onViewModeChange: (nextMode: GeneratorViewMode) => void;
}

/**
 * Clean Maroon / Soft Pink / White Results Toolbar above the Generated Styles list/grid.
 * Includes active heading + total count, instant "Search styles..." filter,
 * real-data Sorting dropdown (Popular / Alphabetical A–Z), Aa font-size slider,
 * and persistent Grid / List view toggle.
 */
export function ResultsToolbar({
  title,
  count,
  styleQuery,
  sortMode,
  showStyleSearch = true,
  showSort = true,
  showBackToAll = false,
  onBackToAll,
  showClearRecentCopied = false,
  onClearRecentCopied,
  onShuffleStyle,
  onExportTxt,
  fontSize,
  viewMode,
  onStyleQueryChange,
  onSortModeChange,
  onFontSizeChange,
  onViewModeChange,
}: ResultsToolbarProps) {
  return (
    <div
      data-testid="results-toolbar"
      className="flex flex-col gap-2.5 rounded-2xl border border-border-subtle bg-bg-card px-3.5 py-2.5 sm:px-4"
    >
      {/* Left: Active view title + live count + contextual reset actions */}
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <h2
          data-testid="active-category-heading"
          className="truncate font-heading text-sm font-bold tracking-tight text-text-main sm:text-base"
        >
          {title}
        </h2>
        {showBackToAll && onBackToAll ? (
          <button
            type="button"
            onClick={onBackToAll}
            data-testid="back-to-all-styles"
            className="inline-flex min-h-8 shrink-0 cursor-pointer items-center rounded-full border border-border-subtle bg-bg-subtle/50 px-3 text-xs font-semibold text-brand-primary transition-colors hover:border-[#800F3A] hover:bg-[#800F3A] hover:text-white"
          >
            Show all styles
          </button>
        ) : null}
        {showClearRecentCopied && onClearRecentCopied ? (
          <button
            type="button"
            onClick={onClearRecentCopied}
            data-testid="clear-recently-copied"
            className="inline-flex min-h-8 shrink-0 cursor-pointer items-center rounded-full border border-border-subtle bg-bg-card px-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:text-brand-primary"
          >
            Clear
          </button>
        ) : null}
      </div>

      {/* Right: Style Search + Compact Sorting + Aa slider + Grid/List toggle */}
      <div className="flex w-full min-w-0 flex-col gap-2">
        {showStyleSearch ? (
          <div className="w-full">
            {/* Clean search bar: nothing inside except the typed text */}
            <div data-testid="style-search-row" className="relative flex w-full items-center overflow-hidden rounded-xl border border-border-subtle bg-[#FFF8FB] transition-colors focus-within:border-brand-primary/50 focus-within:bg-bg-card">
              <label htmlFor="filter-styles-input" className="sr-only">
                Search styles by name or category
              </label>
              <input
                id="filter-styles-input"
                type="text"
                data-testid="style-search-input"
                value={styleQuery}
                onChange={(event) => onStyleQueryChange(event.target.value)}
                placeholder="Search styles..."
                className="min-h-10 min-w-0 flex-1 bg-transparent px-3.5 text-xs text-text-main placeholder:text-text-secondary/65 focus:outline-none focus-visible:outline-none sm:text-sm"
              />
            </div>
            {styleQuery.length > 0 ? (
              <div className="mt-1.5 flex justify-end">
                <button
                  type="button"
                  onClick={() => onStyleQueryChange("")}
                  aria-label="Clear style search"
                  data-testid="clear-style-search"
                  className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
                >
                  <X className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                  Clear search
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        {showSort ? (
          <div className="relative flex shrink-0 items-center rounded-xl border border-border-subtle bg-[#FFF8FB] transition-colors focus-within:border-brand-primary/50 focus-within:bg-bg-card">
            <ArrowUpDown
              className="pointer-events-none ml-2.5 h-3.5 w-3.5 shrink-0 text-text-secondary"
              aria-hidden="true"
            />
            <label htmlFor="style-sort-select" className="sr-only">
              Sort styles
            </label>
            <select
              id="style-sort-select"
              value={sortMode}
              onChange={(event) =>
                onSortModeChange(event.target.value as StyleSortOption)
              }
              aria-label="Sort styles"
              data-testid="style-sort-select"
              className="min-h-10 cursor-pointer bg-transparent pr-2.5 pl-1.5 text-xs font-medium text-text-main focus:outline-none focus-visible:outline-none"
            >
              <option value="popular">Popular</option>
              <option value="az">Alphabetical (A–Z)</option>
            </select>
          </div>
        ) : null}

        <div className="flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-border-subtle bg-[#FFF8FB] px-2.5">
          <label
            htmlFor="preview-font-size-slider"
            className="text-xs font-bold text-text-main select-none"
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
            className="h-2 w-12 cursor-pointer accent-brand-primary min-[420px]:w-16 sm:w-20"
          />
          <span
            data-testid="font-size-value"
            className="w-8 text-right text-xs font-semibold tabular-nums text-text-secondary"
          >
            {fontSize}px
          </span>
        </div>

        {onShuffleStyle ? (
          <button
            type="button"
            onClick={onShuffleStyle}
            disabled={count === 0}
            aria-label="Surprise me with a random style"
            title="Surprise me — random style"
            data-testid="shuffle-style-button"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-[#FFF8FB] text-text-secondary transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}

        {onExportTxt ? (
          <button
            type="button"
            onClick={onExportTxt}
            disabled={count === 0}
            aria-label="Download visible styles as text file"
            title="Download styles as .txt"
            data-testid="export-txt-button"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-[#FFF8FB] text-text-secondary transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}

        <div
          role="group"
          aria-label="Results view layout"
          className="inline-flex shrink-0 items-center rounded-xl border border-border-subtle bg-bg-subtle/60 p-0.5"
        >
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            aria-label="Grid view"
            aria-pressed={viewMode === "grid"}
            data-testid="view-toggle-grid"
            className={cn(
              "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] transition-colors",
              viewMode === "grid"
                ? "bg-[#800F3A] text-white"
                : "text-text-secondary hover:text-brand-primary",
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
              "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] transition-colors",
              viewMode === "list"
                ? "bg-[#800F3A] text-white"
                : "text-text-secondary hover:text-brand-primary",
            )}
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
