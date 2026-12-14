"use client";

import { Check, ChevronDown, Clock, Heart } from "lucide-react";
import { ControlMenu, controlMenuItemClass } from "@/components/ControlMenu";
import {
  CustomizeMenu,
  fancyTabClass,
  fancyToolbarButtonClass,
  SafeOnlyToggleItem,
  StyleSearchSort,
  type CustomizeMenuProps,
} from "@/components/FancyControlRows";
import type { StyleSortOption } from "@/components/ResultsToolbar";
import {
  CURSIVE_DECORATION_CATEGORIES,
  type CursiveCaseMode,
  type CursiveDigitsMode,
} from "@/lib/cursive/cursiveOptions";
import { cn } from "@/lib/utils/cn";

export interface CursiveControlRowsProps extends CustomizeMenuProps {
  /** Filter groups excluding the safe group (All/Classic/Bold/Decorated) */
  groups: readonly { id: string; label: string }[];
  allCount: number;
  /** Active group id, or "favorites" / "recent" */
  activeTab: string;
  onTabChange: (id: string) => void;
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
  decorationCategory: string;
  onDecorationCategoryChange: (id: string) => void;
  digitsMode: CursiveDigitsMode;
  onDigitsModeChange: (mode: CursiveDigitsMode) => void;
  caseMode: CursiveCaseMode;
  onCaseModeChange: (mode: CursiveCaseMode) => void;
}

/**
 * Cursive page control rows in the fancy page's simplified design:
 * Row 2 — category tabs (count only on All) + More menu (Safe only)
 *         + Favorites/Recently Copied icons.
 * Row 3 — search, sort, ✨ Decorate dropdown (31 frames in 6 categories
 *         + digits/case), ⚙ Customize panel.
 */
export function CursiveControlRows(props: CursiveControlRowsProps) {
  const {
    groups,
    allCount,
    activeTab,
    onTabChange,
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
    decorationCategory,
    onDecorationCategoryChange,
    digitsMode,
    onDigitsModeChange,
    caseMode,
    onCaseModeChange,
    ...customizeProps
  } = props;

  const selectedDecoration = CURSIVE_DECORATION_CATEGORIES.flatMap(
    (category) => category.decorations,
  ).find((decoration) => decoration.id === decoratorId);
  const activeDecorations =
    CURSIVE_DECORATION_CATEGORIES.find(
      (category) => category.id === decorationCategory,
    )?.decorations ?? [];

  return (
    <>
      {/* ROW 2 — category tabs */}
      <div className="flex items-center gap-2">
        <div
          role="tablist"
          aria-label="Filter cursive styles"
          data-testid="curated-filter-strip"
          className="tabs-scroll-hidden flex min-w-0 flex-1 items-center gap-2 overflow-x-auto overflow-y-hidden py-1"
        >
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={activeTab === group.id}
              data-testid={`curated-pill-${group.id}`}
              onClick={() => onTabChange(group.id)}
              className={fancyTabClass(activeTab === group.id)}
            >
              <span>{group.label}</span>
              {group.id === "all" ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] leading-none font-semibold tabular-nums",
                    activeTab === "all"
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
            ariaLabel="More filters"
            buttonClassName={fancyTabClass(safeOnly)}
            label={
              <>
                <span>More</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            }
          >
            {() => (
              <SafeOnlyToggleItem
                safeOnly={safeOnly}
                onSafeOnlyChange={onSafeOnlyChange}
              />
            )}
          </ControlMenu>
        </div>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "favorites"}
          aria-label="Favorites"
          title="Favorites"
          data-testid="category-pill-favorites"
          onClick={() => onTabChange("favorites")}
          className={cn(
            fancyTabClass(activeTab === "favorites"),
            "relative w-9 justify-center px-0",
          )}
        >
          <Heart
            className={cn("h-4 w-4", activeTab === "favorites" && "fill-white")}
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
          aria-selected={activeTab === "recent"}
          aria-label="Recently Copied"
          title="Recently Copied"
          data-testid="category-pill-recent"
          onClick={() => onTabChange("recent")}
          className={cn(
            fancyTabClass(activeTab === "recent"),
            "relative w-9 justify-center px-0",
          )}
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
          ariaLabel="Decorate all styles"
          panelClassName="w-[420px] max-w-[calc(100vw-24px)] p-3 max-sm:-right-[50px]"
          buttonClassName={fancyToolbarButtonClass}
          label={
            <>
              <span aria-hidden="true">✨</span>
              <span className="hidden sm:inline">Decorate</span>
              <span className="hidden max-w-[90px] truncate text-text-secondary sm:inline">
                {selectedDecoration ? selectedDecoration.label : ""}
              </span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          }
        >
          {(close) => (
            <div data-testid="cursive-decoration-picker">
              <div className="flex flex-wrap items-center gap-1.5">
                {CURSIVE_DECORATION_CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    data-testid={`decoration-category-${category.id}`}
                    aria-pressed={decorationCategory === category.id}
                    onClick={() => onDecorationCategoryChange(category.id)}
                    className={cn(
                      "inline-flex min-h-8 cursor-pointer items-center rounded-full px-3 text-xs font-semibold whitespace-nowrap transition-colors",
                      decorationCategory === category.id
                        ? "bg-[#800F3A] text-white"
                        : "bg-white/10 text-white/85 hover:bg-white/20 hover:text-white",
                    )}
                  >
                    {category.label}
                  </button>
                ))}
              </div>

              <div
                role="radiogroup"
                aria-label="Wrap every style with a decoration frame"
                className="mt-2 max-h-[264px] space-y-0.5 overflow-y-auto pr-1"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={decoratorId === "none"}
                  data-testid="decorate-pill-none"
                  onClick={() => {
                    onDecoratorChange("none");
                    close();
                  }}
                  className={controlMenuItemClass}
                >
                  <span className="flex-1">None</span>
                  {decoratorId === "none" ? (
                    <Check className="h-4 w-4 text-[#f294b4]" aria-hidden="true" />
                  ) : null}
                </button>
                {activeDecorations.map((decoration) => (
                  <button
                    key={decoration.id}
                    type="button"
                    role="radio"
                    aria-checked={decoratorId === decoration.id}
                    data-testid={`decorate-pill-${decoration.id}`}
                    title={decoration.label}
                    onClick={() => {
                      onDecoratorChange(decoration.id);
                      close();
                    }}
                    className={controlMenuItemClass}
                  >
                    <span aria-hidden="true" className="min-w-0 flex-1 truncate">
                      {decoration.prefix.trim()} 𝒜 {decoration.suffix.trim()}
                      <span className="ml-2 text-white/70">
                        {decoration.label}
                      </span>
                    </span>
                    {decoratorId === decoration.id ? (
                      <Check
                        className="h-4 w-4 shrink-0 text-[#f294b4]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                ))}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-white/15 pt-2.5">
                <label className="inline-flex min-w-[150px] flex-1 items-center gap-1.5 text-xs font-semibold text-white/85">
                  Digits
                  <select
                    data-testid="cursive-digits-select"
                    value={digitsMode}
                    onChange={(event) =>
                      onDigitsModeChange(event.target.value as CursiveDigitsMode)
                    }
                    className="min-h-9 min-w-0 flex-1 cursor-pointer rounded-full border border-white/20 bg-[#241016] px-2 text-xs font-semibold text-white"
                  >
                    <option value="plain">Keep plain 123</option>
                    <option value="bold">Bold 𝟏𝟐𝟑</option>
                    <option value="double-struck">Double-struck 𝟙𝟚𝟛</option>
                  </select>
                </label>
                <label className="inline-flex min-w-[130px] flex-1 items-center gap-1.5 text-xs font-semibold text-white/85">
                  Case
                  <select
                    data-testid="cursive-case-select"
                    value={caseMode}
                    onChange={(event) =>
                      onCaseModeChange(event.target.value as CursiveCaseMode)
                    }
                    className="min-h-9 min-w-0 flex-1 cursor-pointer rounded-full border border-white/20 bg-[#241016] px-2 text-xs font-semibold text-white"
                  >
                    <option value="keep">Keep case</option>
                    <option value="lowercase">lowercase</option>
                    <option value="uppercase">UPPERCASE</option>
                  </select>
                </label>
              </div>
            </div>
          )}
        </ControlMenu>

        <CustomizeMenu {...customizeProps} />
      </div>
    </>
  );
}
