"use client";

import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Clock,
  Download,
  Heart,
  Highlighter,
  Layers,
  LayoutGrid,
  List,
  Settings2,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { ControlMenu, controlMenuItemClass } from "@/components/ControlMenu";
import type { StyleSortOption } from "@/components/ResultsToolbar";
import {
  MAX_PREVIEW_FONT_SIZE,
  MIN_PREVIEW_FONT_SIZE,
  type GeneratorViewMode,
} from "@/lib/utils/preferences";
import { QUICK_DECORATORS } from "@/lib/utils/share";
import { cn } from "@/lib/utils/cn";
import type { StyleCategoryId } from "@/types/style";

export type FancyCategoryFilterId =
  | StyleCategoryId
  | "favorites"
  | "recent"
  | "safe";

const ALL_CATEGORIES: readonly { id: FancyCategoryFilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "popular", label: "Popular" },
  { id: "gaming-names", label: "Gaming Names" },
  { id: "cursive-script", label: "Cursive" },
  { id: "bold-italic", label: "Bold & Italic" },
  { id: "gothic-medieval", label: "Gothic" },
  { id: "decorative", label: "Cute & Decorative" },
  { id: "small-text", label: "Small Text" },
  { id: "symbols-borders", label: "Symbols" },
  { id: "glitch-zalgo", label: "Glitch & Zalgo" },
];

export const fancyTabClass = (active: boolean) =>
  cn(
    "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors",
    active
      ? "bg-[#800F3A] text-white"
      : "bg-transparent text-text-secondary hover:bg-[#f5f5f5] hover:text-text-main dark:hover:bg-white/5",
  );

/**
 * Part A item 11: on mobile the Category/Popular/Decorate filter row is a
 * sticky horizontal chip bar under the navbar (top-16 = 64px header) while
 * scrolling results; it scrolls away with the results section and never
 * covers content below it. Desktop layout is unchanged.
 */
/** Controls row only (sort/category/decorate/favorites/customize). The
 * style search bar sits alone on its own full-width row above this row
 * (Max, 18 Dec 2026: search bar mein sirf search, baqi controls alag). */
export const stickyFilterBarClass =
  "flex flex-wrap items-center gap-2 max-sm:gap-1.5 max-sm:sticky max-sm:top-16 max-sm:z-30 max-sm:-mx-4 max-sm:bg-bg-main/95 max-sm:px-4 max-sm:py-2 max-sm:backdrop-blur-md";

export const fancyToolbarButtonClass =
  "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#eee] bg-white px-3 max-sm:px-2.5 text-sm font-medium whitespace-nowrap text-text-main transition-colors hover:bg-[#f5f5f5] dark:border-white/10 dark:bg-transparent dark:hover:bg-white/5";

interface FancyControlRowsProps {
  allCount: number;
  activeCategory: FancyCategoryFilterId;
  onCategoryChange: (id: FancyCategoryFilterId) => void;
  safeOnly: boolean;
  onSafeOnlyChange: (next: boolean) => void;
  favoritesCount: number;
  recentCount: number;
  styleQuery: string;
  onStyleQueryChange: (next: string) => void;
  sortMode: StyleSortOption;
  onSortModeChange: (next: StyleSortOption) => void;
  decoratorId: string;
  onDecoratorChange: (id: string) => void;
  activeToolPanel: "symbols" | "text-tools" | "mixer" | "selected-words" | null;
  onToggleToolPanel: (
    panel: "symbols" | "text-tools" | "mixer" | "selected-words",
  ) => void;
  fontSize: number;
  onFontSizeChange: (next: number) => void;
  onShuffleStyle: () => void;
  onExportTxt: () => void;
  exportDisabled: boolean;
  viewMode: GeneratorViewMode;
  onViewModeChange: (next: GeneratorViewMode) => void;
  showClearRecentCopied: boolean;
  onClearRecentCopied: () => void;
}

/** Style search bar: alone on its own full-width row, nothing else in it. */
export function StyleSearch(props: {
  styleQuery: string;
  onStyleQueryChange: (next: string) => void;
}) {
  const { styleQuery, onStyleQueryChange } = props;
  return (
    <div className="w-full">
      {/* Clean search bar: nothing inside except the typed text */}
      <div data-testid="style-search-row" className="flex h-10 w-full items-center rounded-full border border-[#eee] bg-white transition-colors focus-within:border-brand-primary/50 dark:border-white/10 dark:bg-transparent">
        <label htmlFor="filter-styles-input" className="sr-only">
          Search styles by name or category
        </label>
        <input
          id="filter-styles-input"
          type="text"
          data-testid="style-search-input"
          value={styleQuery}
          onChange={(event) => onStyleQueryChange(event.target.value)}
          placeholder="Search styles…"
          className="h-9 min-w-0 flex-1 bg-transparent px-4 text-sm text-text-main placeholder:text-text-secondary/70 focus:outline-none"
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
  );
}

export function StyleSort(props: {
  sortMode: StyleSortOption;
  onSortModeChange: (next: StyleSortOption) => void;
}) {
  const { sortMode, onSortModeChange } = props;
  return (
      <div className="flex h-9 shrink-0 items-center rounded-full border border-[#eee] bg-white dark:border-white/10 dark:bg-transparent">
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
          className="h-9 w-[88px] cursor-pointer bg-transparent pr-1 pl-1 text-sm font-medium text-text-main focus:outline-none sm:w-auto sm:max-w-none sm:pr-2.5"
        >
          <option value="popular">Popular</option>
          <option value="az">Alphabetical (A–Z)</option>
        </select>
      </div>
  );
}

/**
 * Toolbar row of the simplified fancy-page controls (category tabs row
 * removed at Max's request): search / category dropdown / sort / decorate,
 * with Favorites + Recently Copied icons and Customize on the right.
 * Every category + the Safe toggle live in the Category dropdown.
 */
export function FancyControlRows(props: FancyControlRowsProps) {
  const {
    allCount,
    activeCategory,
    onCategoryChange,
    safeOnly,
    onSafeOnlyChange,
    favoritesCount,
    recentCount,
    styleQuery,
    onStyleQueryChange,
    sortMode,
    onSortModeChange,
    decoratorId,
    onDecoratorChange,
    activeToolPanel,
    onToggleToolPanel,
    fontSize,
    onFontSizeChange,
    onShuffleStyle,
    onExportTxt,
    exportDisabled,
    viewMode,
    onViewModeChange,
    showClearRecentCopied,
    onClearRecentCopied,
  } = props;

  const activeCategoryLabel =
    ALL_CATEGORIES.find((tab) => tab.id === activeCategory)?.label ??
    (activeCategory === "favorites"
      ? "Favorites"
      : activeCategory === "recent"
        ? "Recently Copied"
        : "Category");
  const selectedDecorator =
    QUICK_DECORATORS.find((preset) => preset.id === decoratorId) ??
    QUICK_DECORATORS[0]!;

  // cn() does not merge conflicting utilities, so active state needs its
  // own full class string (bg-white would otherwise win over bg-[#800F3A]).
  const iconButtonClass = (active: boolean) =>
    active
      ? "relative inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-[#800F3A] px-0 text-sm font-medium whitespace-nowrap text-white transition-colors"
      : cn(fancyToolbarButtonClass, "relative w-9 justify-center px-0");

  return (
    <div className="flex flex-col gap-2">
      <StyleSearch
        styleQuery={styleQuery}
        onStyleQueryChange={onStyleQueryChange}
      />
    <div data-testid="results-toolbar" data-sticky-filter-bar="true" className={stickyFilterBarClass}>
      <StyleSort sortMode={sortMode} onSortModeChange={onSortModeChange} />

      <ControlMenu
        testId="category-menu"
        heading="Category"
        ariaLabel="Filter by category"
        buttonClassName={
          activeCategory !== "all" || safeOnly
            ? "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-transparent bg-[#800F3A] px-3 text-sm font-medium whitespace-nowrap text-white transition-colors"
            : fancyToolbarButtonClass
        }
        label={
          <>
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span className="hidden max-w-[130px] truncate sm:inline">
              {activeCategory === "all" && !safeOnly
                ? `Category · All ${allCount}`
                : activeCategoryLabel}
            </span>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          </>
        }
      >
        {(close) => (
          <>
            {ALL_CATEGORIES.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="menuitemradio"
                aria-checked={activeCategory === tab.id}
                data-testid={`category-pill-${tab.id}`}
                onClick={() => {
                  onCategoryChange(tab.id);
                  close();
                }}
                className={controlMenuItemClass}
              >
                <span className="flex-1">
                  {tab.label}
                  {tab.id === "all" ? (
                    <span className="menu-count">{allCount}</span>
                  ) : null}
                </span>
                {activeCategory === tab.id ? (
                  <Check className="menu-check" aria-hidden="true" />
                ) : null}
              </button>
            ))}
            <div className="menu-footer">
              <SafeOnlyToggleItem safeOnly={safeOnly} onSafeOnlyChange={onSafeOnlyChange} />
            </div>
          </>
        )}
      </ControlMenu>

      <ControlMenu
        testId="decorate-menu"
        heading="Decorate"
        ariaLabel="Decorate styles"
        buttonClassName={fancyToolbarButtonClass}
        label={
          <>
            <span aria-hidden="true">✨</span>
            <span className="hidden sm:inline">Decorate</span>
            <span className="hidden max-w-[76px] truncate text-text-secondary sm:inline sm:max-w-none">
              {selectedDecorator.id === "none"
                ? ""
                : selectedDecorator.label.replace(/^\S+\s/, "")}
            </span>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          </>
        }
      >
        {(close) => (
          <div role="radiogroup" aria-label="Wrap styles with quick symbols">
            {QUICK_DECORATORS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={decoratorId === preset.id}
                data-testid={`decorate-pill-${preset.id}`}
                onClick={() => {
                  onDecoratorChange(preset.id);
                  close();
                }}
                className={controlMenuItemClass}
              >
                <span className="flex-1">{preset.label}</span>
                {decoratorId === preset.id ? (
                  <Check className="menu-check" aria-hidden="true" />
                ) : null}
              </button>
            ))}
          </div>
        )}
      </ControlMenu>

      <div className="ml-auto flex items-center gap-2 max-sm:contents">
        <button
          type="button"
          aria-pressed={activeCategory === "favorites"}
          aria-label="Favorites"
          title="Favorites"
          data-testid="category-pill-favorites"
          onClick={() => onCategoryChange("favorites")}
          className={iconButtonClass(activeCategory === "favorites")}
        >
          <Heart
            className={cn("h-4 w-4", activeCategory === "favorites" && "fill-white")}
            aria-hidden="true"
          />
          {favoritesCount > 0 ? (
            <span className="absolute -top-1 -right-1 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[#800F3A] px-1 text-[10px] leading-none font-bold text-white ring-2 ring-white dark:ring-[#1a0a10]">
              {favoritesCount}
            </span>
          ) : null}
        </button>
        <button
          type="button"
          aria-pressed={activeCategory === "recent"}
          aria-label="Recently Copied"
          title="Recently Copied"
          data-testid="category-pill-recent"
          onClick={() => onCategoryChange("recent")}
          className={iconButtonClass(activeCategory === "recent")}
        >
          <Clock className="h-4 w-4" aria-hidden="true" />
          {recentCount > 0 ? (
            <span className="absolute -top-1 -right-1 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[#800F3A] px-1 text-[10px] leading-none font-bold text-white ring-2 ring-white dark:ring-[#1a0a10]">
              {recentCount}
            </span>
          ) : null}
        </button>

        <CustomizeMenu
          activeToolPanel={activeToolPanel}
          onToggleToolPanel={onToggleToolPanel}
          fontSize={fontSize}
          onFontSizeChange={onFontSizeChange}
          onShuffleStyle={onShuffleStyle}
          onExportTxt={onExportTxt}
          exportDisabled={exportDisabled}
          viewMode={viewMode}
          onViewModeChange={onViewModeChange}
          showClearRecentCopied={showClearRecentCopied}
          onClearRecentCopied={onClearRecentCopied}
        />
      </div>
    </div>
    </div>
  );
}

export interface CustomizeMenuProps {
  activeToolPanel: "symbols" | "text-tools" | "mixer" | "selected-words" | null;
  onToggleToolPanel: (
    panel: "symbols" | "text-tools" | "mixer" | "selected-words",
  ) => void;
  fontSize: number;
  onFontSizeChange: (next: number) => void;
  onShuffleStyle: () => void;
  onExportTxt: () => void;
  exportDisabled: boolean;
  viewMode: GeneratorViewMode;
  onViewModeChange: (next: GeneratorViewMode) => void;
  showClearRecentCopied: boolean;
  onClearRecentCopied: () => void;
}

/** ⚙ Customize panel shared by fancy + cursive control rows. */
export function CustomizeMenu(props: CustomizeMenuProps) {
  const {
    activeToolPanel, onToggleToolPanel, fontSize, onFontSizeChange,
    onShuffleStyle, onExportTxt, exportDisabled, viewMode,
    onViewModeChange, showClearRecentCopied, onClearRecentCopied,
  } = props;
  return (
  <div className="ml-auto max-sm:contents">
    <ControlMenu
      testId="customize-menu"
      heading="Customize"
      ariaLabel="Customize"
      panelClassName="w-[280px] max-w-[calc(100vw-24px)] p-2"
      buttonClassName={fancyToolbarButtonClass}
      label={
        <>
          <Settings2 className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Customize</span>
        </>
      }
    >
      {(close) => (
        <>
          <button
            type="button"
            role="menuitem"
            aria-expanded={activeToolPanel === "symbols"}
            data-testid="toggle-symbols-picker"
            onClick={() => {
              onToggleToolPanel("symbols");
              close();
            }}
            className={cn(
              controlMenuItemClass,
              activeToolPanel === "symbols" && "menu-item-active",
            )}
          >
            <Sparkles className="menu-icon" aria-hidden="true" />
            <span className="flex-1">Add Symbols</span>
            {activeToolPanel === "symbols" ? (
              <Check className="menu-check" aria-hidden="true" />
            ) : null}
          </button>
          <button
            type="button"
            role="menuitem"
            aria-expanded={activeToolPanel === "text-tools"}
            data-testid="toggle-text-tools"
            onClick={() => {
              onToggleToolPanel("text-tools");
              close();
            }}
            className={cn(
              controlMenuItemClass,
              activeToolPanel === "text-tools" && "menu-item-active",
            )}
          >
            <SlidersHorizontal className="menu-icon" aria-hidden="true" />
            <span className="flex-1">Text Tools</span>
            {activeToolPanel === "text-tools" ? (
              <Check className="menu-check" aria-hidden="true" />
            ) : null}
          </button>
          <button
            type="button"
            role="menuitem"
            aria-expanded={activeToolPanel === "mixer"}
            data-testid="toggle-word-mixer"
            onClick={() => {
              onToggleToolPanel("mixer");
              close();
            }}
            className={cn(
              controlMenuItemClass,
              activeToolPanel === "mixer" && "menu-item-active",
            )}
          >
            <Layers className="menu-icon" aria-hidden="true" />
            <span className="flex-1">Mix Words</span>
            {activeToolPanel === "mixer" ? (
              <Check className="menu-check" aria-hidden="true" />
            ) : null}
          </button>

          <button
            type="button"
            role="menuitem"
            aria-expanded={activeToolPanel === "selected-words"}
            data-testid="toggle-selected-words"
            onClick={() => {
              onToggleToolPanel("selected-words");
              close();
            }}
            className={cn(
              controlMenuItemClass,
              activeToolPanel === "selected-words" && "menu-item-active",
            )}
          >
            <Highlighter className="menu-icon" aria-hidden="true" />
            <span className="flex-1">Style Selected Words</span>
            {activeToolPanel === "selected-words" ? (
              <Check className="menu-check" aria-hidden="true" />
            ) : null}
          </button>

          <div className="menu-divider" />

          <div className="flex items-center gap-2 px-3 py-1.5">
            <label
              htmlFor="preview-font-size-slider"
              className="menu-label font-bold select-none"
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
              onChange={(event) =>
                onFontSizeChange(Number(event.target.value))
              }
              aria-label="Preview font size"
              data-testid="font-size-slider"
              className="h-2 min-w-0 flex-1 cursor-pointer accent-[#800F3A]"
            />
            <span
              data-testid="font-size-value"
              className="menu-muted w-9 text-right text-sm font-medium tabular-nums"
            >
              {fontSize}px
            </span>
          </div>

          <button
            type="button"
            role="menuitem"
            data-testid="shuffle-style-button"
            onClick={() => {
              onShuffleStyle();
              close();
            }}
            className={controlMenuItemClass}
          >
            <Shuffle className="menu-icon" aria-hidden="true" />
            Shuffle
          </button>
          <button
            type="button"
            role="menuitem"
            data-testid="export-txt-button"
            disabled={exportDisabled}
            onClick={() => {
              onExportTxt();
              close();
            }}
            className={cn(
              controlMenuItemClass,
              exportDisabled && "cursor-not-allowed opacity-45",
            )}
          >
            <Download className="menu-icon" aria-hidden="true" />
            Download
          </button>

          <div className="flex items-center justify-between gap-2 px-3 py-1.5">
            <span className="menu-label">
              View
            </span>
            <div
              role="group"
              aria-label="Results view layout"
              className="menu-segmented"
            >
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                data-testid="view-toggle-grid"
                
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                data-testid="view-toggle-list"
                
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {showClearRecentCopied ? (
            <button
              type="button"
              role="menuitem"
              data-testid="clear-recently-copied"
              onClick={() => {
                onClearRecentCopied();
                close();
              }}
              className={controlMenuItemClass}
            >
              <Clock className="menu-icon" aria-hidden="true" />
              Clear recently copied
            </button>
          ) : null}
        </>
      )}
    </ControlMenu>
  </div>
  );
}

/** "Safe styles only" switch row used inside More menus (dark panel). */
export function SafeOnlyToggleItem(props: {
  safeOnly: boolean;
  onSafeOnlyChange: (next: boolean) => void;
}) {
  const { safeOnly, onSafeOnlyChange } = props;
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={safeOnly}
      data-testid="safe-styles-toggle"
      onClick={() => onSafeOnlyChange(!safeOnly)}
      className={controlMenuItemClass}
    >
      <span className="flex-1">Safe styles only</span>
      <span
        aria-hidden="true"
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
          safeOnly ? "bg-[#800F3A]" : "bg-[#dfc0ce] dark:bg-white/20",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
            safeOnly ? "left-[18px]" : "left-0.5",
          )}
        />
      </span>
    </button>
  );
}
