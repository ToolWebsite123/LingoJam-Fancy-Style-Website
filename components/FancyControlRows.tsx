"use client";

import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Clock,
  Download,
  Heart,
  Layers,
  LayoutGrid,
  List,
  Search,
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

const PRIMARY_TABS: readonly { id: FancyCategoryFilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "popular", label: "Popular" },
  { id: "gaming-names", label: "Gaming Names" },
  { id: "cursive-script", label: "Cursive" },
  { id: "bold-italic", label: "Bold & Italic" },
];

const MORE_TABS: readonly { id: FancyCategoryFilterId; label: string }[] = [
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

export const fancyToolbarButtonClass =
  "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#eee] bg-white px-3 text-sm font-medium whitespace-nowrap text-text-main transition-colors hover:bg-[#f5f5f5] dark:border-white/10 dark:bg-transparent dark:hover:bg-white/5";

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
  activeToolPanel: "symbols" | "text-tools" | "mixer" | null;
  onToggleToolPanel: (panel: "symbols" | "text-tools" | "mixer") => void;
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

export function StyleSearchSort(props: {
  styleQuery: string;
  onStyleQueryChange: (next: string) => void;
  sortMode: StyleSortOption;
  onSortModeChange: (next: StyleSortOption) => void;
}) {
  const { styleQuery, onStyleQueryChange, sortMode, onSortModeChange } = props;
  return (
    <>
      <div className="flex h-9 min-w-0 flex-1 items-center rounded-full border border-[#eee] bg-white transition-colors focus-within:border-brand-primary/50 sm:max-w-[260px] dark:border-white/10 dark:bg-transparent">
        <Search
          className="ml-3 h-4 w-4 shrink-0 text-text-secondary"
          aria-hidden="true"
        />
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
          className="h-9 min-w-0 flex-1 bg-transparent px-2 text-sm text-text-main placeholder:text-text-secondary/70 focus:outline-none"
        />
        {styleQuery.length > 0 ? (
          <button
            type="button"
            onClick={() => onStyleQueryChange("")}
            aria-label="Clear style search"
            data-testid="clear-style-search"
            className="mr-1 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary hover:bg-[#f5f5f5] hover:text-brand-primary dark:hover:bg-white/5"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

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
          className="h-9 max-w-[78px] cursor-pointer bg-transparent pr-1.5 pl-1 text-sm font-medium text-text-main focus:outline-none sm:max-w-none sm:pr-2.5"
        >
          <option value="popular">Popular</option>
          <option value="az">Alphabetical (A–Z)</option>
        </select>
      </div>    </>
  );
}

/**
 * Rows 2 + 3 of the simplified fancy-page controls:
 * category tabs (primary + More menu + fav/recent icons) and the
 * search / sort / decorate / customize toolbar. Every feature from the
 * old 6-row layout lives here or in one of these menus.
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

  const activeMoreTab = MORE_TABS.find((tab) => tab.id === activeCategory);
  const selectedDecorator =
    QUICK_DECORATORS.find((preset) => preset.id === decoratorId) ??
    QUICK_DECORATORS[0]!;

  return (
    <>
      {/* ROW 2 — category tabs */}
      <div className="flex items-center gap-2">
        <div
          role="tablist"
          aria-label="Filter fancy text styles by category"
          data-testid="generator-category-strip"
          className="tabs-scroll-hidden flex min-w-0 flex-1 items-center gap-2 overflow-x-auto overflow-y-hidden py-1"
        >
          {PRIMARY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === tab.id}
              data-testid={`category-pill-${tab.id}`}
              onClick={() => onCategoryChange(tab.id)}
              className={fancyTabClass(activeCategory === tab.id)}
            >
              <span>{tab.label}</span>
              {tab.id === "all" ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] leading-none font-semibold tabular-nums",
                    activeCategory === "all"
                      ? "bg-white/20 text-white"
                      : "bg-[#f5f5f5] text-text-secondary dark:bg-white/10",
                  )}
                >
                  {allCount}
                </span>
              ) : null}
            </button>
          ))}

          <ControlMenu
            testId="category-more-menu"
            ariaLabel="More categories"
            buttonClassName={fancyTabClass(Boolean(activeMoreTab) || safeOnly)}
            label={
              <>
                <span>{activeMoreTab ? activeMoreTab.label : "More"}</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            }
          >
            {(close) => (
              <>
                {MORE_TABS.map((tab) => (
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
                    <span className="flex-1">{tab.label}</span>
                    {activeCategory === tab.id ? (
                      <Check
                        className="h-4 w-4 text-[#f294b4]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                ))}
                <div className="my-1 h-px bg-white/10" />
                <SafeOnlyToggleItem safeOnly={safeOnly} onSafeOnlyChange={onSafeOnlyChange} />
              </>
            )}
          </ControlMenu>
        </div>

        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === "favorites"}
          aria-label="Favorites"
          title="Favorites"
          data-testid="category-pill-favorites"
          onClick={() => onCategoryChange("favorites")}
          className={cn(fancyTabClass(activeCategory === "favorites"), "relative w-9 justify-center px-0")}
        >
          <Heart
            className={cn(
              "h-4 w-4",
              activeCategory === "favorites" && "fill-white",
            )}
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
          role="tab"
          aria-selected={activeCategory === "recent"}
          aria-label="Recently Copied"
          title="Recently Copied"
          data-testid="category-pill-recent"
          onClick={() => onCategoryChange("recent")}
          className={cn(fancyTabClass(activeCategory === "recent"), "relative w-9 justify-center px-0")}
        >
          <Clock className="h-4 w-4" aria-hidden="true" />
          {recentCount > 0 ? (
            <span className="absolute -top-1 -right-1 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[#800F3A] px-1 text-[10px] leading-none font-bold text-white ring-2 ring-white dark:ring-[#1a0a10]">
              {recentCount}
            </span>
          ) : null}
        </button>
      </div>

      {/* ROW 3 — toolbar */}
      <div data-testid="results-toolbar" className="flex items-center gap-2">
        <StyleSearchSort
          styleQuery={styleQuery}
          onStyleQueryChange={onStyleQueryChange}
          sortMode={sortMode}
          onSortModeChange={onSortModeChange}
        />

        <ControlMenu
          testId="decorate-menu"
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
                    <Check
                      className="h-4 w-4 text-[#f294b4]"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              ))}
            </div>
          )}
        </ControlMenu>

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
    </>
  );
}

export interface CustomizeMenuProps {
  activeToolPanel: "symbols" | "text-tools" | "mixer" | null;
  onToggleToolPanel: (panel: "symbols" | "text-tools" | "mixer") => void;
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
  <div className="ml-auto">
    <ControlMenu
      testId="customize-menu"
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
              activeToolPanel === "symbols" && "bg-white/10",
            )}
          >
            <Sparkles className="h-4 w-4 shrink-0 text-white/85" aria-hidden="true" />
            <span className="flex-1">Add Symbols</span>
            {activeToolPanel === "symbols" ? (
              <Check className="h-4 w-4 shrink-0 text-[#f294b4]" aria-hidden="true" />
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
              activeToolPanel === "text-tools" && "bg-white/10",
            )}
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-white/85" aria-hidden="true" />
            <span className="flex-1">Text Tools</span>
            {activeToolPanel === "text-tools" ? (
              <Check className="h-4 w-4 shrink-0 text-[#f294b4]" aria-hidden="true" />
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
              activeToolPanel === "mixer" && "bg-white/10",
            )}
          >
            <Layers className="h-4 w-4 shrink-0 text-white/85" aria-hidden="true" />
            <span className="flex-1">Mix Words</span>
            {activeToolPanel === "mixer" ? (
              <Check className="h-4 w-4 shrink-0 text-[#f294b4]" aria-hidden="true" />
            ) : null}
          </button>

          <div className="my-1.5 h-px bg-white/15" />

          <div className="flex items-center gap-2 px-3 py-1.5">
            <label
              htmlFor="preview-font-size-slider"
              className="text-sm font-bold text-white select-none"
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
              className="h-2 min-w-0 flex-1 cursor-pointer accent-[#e8628f]"
            />
            <span
              data-testid="font-size-value"
              className="w-9 text-right text-sm font-medium tabular-nums text-white/85"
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
            <Shuffle className="h-4 w-4 shrink-0 text-white/85" aria-hidden="true" />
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
            <Download className="h-4 w-4 shrink-0 text-white/85" aria-hidden="true" />
            Download
          </button>

          <div className="flex items-center justify-between gap-2 px-3 py-1.5">
            <span className="text-sm font-medium text-white">
              View
            </span>
            <div
              role="group"
              aria-label="Results view layout"
              className="inline-flex items-center rounded-full bg-white/10 p-0.5"
            >
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                data-testid="view-toggle-grid"
                className={cn(
                  "inline-flex h-8 w-9 cursor-pointer items-center justify-center rounded-full transition-colors",
                  viewMode === "grid"
                    ? "bg-[#800F3A] text-white"
                    : "text-white/85 hover:text-white",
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
                  "inline-flex h-8 w-9 cursor-pointer items-center justify-center rounded-full transition-colors",
                  viewMode === "list"
                    ? "bg-[#800F3A] text-white"
                    : "text-white/85 hover:text-white",
                )}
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
              <Clock className="h-4 w-4 shrink-0 text-white/85" aria-hidden="true" />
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
          safeOnly ? "bg-[#800F3A]" : "bg-white/20",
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
