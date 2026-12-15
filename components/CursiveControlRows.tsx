"use client";

import { Check, ChevronDown, Clock, Heart, Layers } from "lucide-react";
import { ControlMenu, controlMenuItemClass } from "@/components/ControlMenu";
import {
  CustomizeMenu,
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
  groups: readonly { id: string; label: string; count?: number }[];
  safeCount?: number;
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
  /** Bubble page: also offer digit-by-digit / whole-number enclosed digits */
  enclosedDigitModes?: boolean;
  /** Small page: also offer superscript / subscript digit sets */
  tinyDigitModes?: boolean;
}

/**
 * Curated-page (cursive/bold) controls in the fancy page's simplified
 * design: one toolbar row — search, sort, Category dropdown (all
 * categories + Safe only toggle), ✨ Decorate dropdown (31 frames in 6
 * categories + digits/case), Favorites/Recently Copied icons and the
 * ⚙ Customize panel on the right. No category tabs row.
 */
export function CursiveControlRows(props: CursiveControlRowsProps) {
  const {
    groups,
    safeCount,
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
    enclosedDigitModes = false,
    tinyDigitModes = false,
    ...customizeProps
  } = props;

  const selectedDecoration = CURSIVE_DECORATION_CATEGORIES.flatMap(
    (category) => category.decorations,
  ).find((decoration) => decoration.id === decoratorId);
  const activeDecorations =
    CURSIVE_DECORATION_CATEGORIES.find(
      (category) => category.id === decorationCategory,
    )?.decorations ?? [];

  const activeGroup = groups.find((group) => group.id === activeTab);
  const activeLabel =
    activeTab === "favorites"
      ? "Favorites"
      : activeTab === "recent"
        ? "Recently Copied"
        : (activeGroup?.label ?? "Category");
  const activeCount =
    activeTab === "favorites"
      ? favoritesCount
      : activeTab === "recent"
        ? recentCount
        : (activeGroup?.count ?? allCount);
  const isFiltered = activeTab !== "all" || safeOnly;
  // cn() does not merge conflicting utilities, so active state needs its
  // own full class string (bg-white would otherwise win over bg-[#800F3A]).
  const iconButtonClass = (active: boolean) =>
    active
      ? "relative inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-[#800F3A] px-0 text-sm font-medium whitespace-nowrap text-white transition-colors"
      : cn(fancyToolbarButtonClass, "relative w-9 justify-center px-0");
  const badgeClass =
    "absolute -top-1 -right-1 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[#800F3A] px-1 text-[10px] leading-none font-bold text-white ring-2 ring-white dark:ring-[#1a0a10]";

  return (
    <div data-testid="results-toolbar" className="flex flex-wrap items-center gap-2 max-sm:justify-between">
        <StyleSearchSort
          styleQuery={styleQuery}
          onStyleQueryChange={onStyleQueryChange}
          sortMode={sortMode}
          onSortModeChange={onSortModeChange}
        />

        <ControlMenu
          testId="category-menu"
          ariaLabel="Filter by category"
          buttonClassName={
            isFiltered
              ? "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-transparent bg-[#800F3A] px-3 text-sm font-medium whitespace-nowrap text-white transition-colors"
              : fancyToolbarButtonClass
          }
          label={
            <>
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span className="hidden max-w-[170px] truncate sm:inline">
                {activeTab === "all" && !safeOnly
                  ? `Category · All ${allCount}`
                  : `${activeLabel} ${activeCount}`}
              </span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          }
        >
          {(close) => (
            <>
              {groups.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={activeTab === group.id}
                  data-testid={`category-pill-${group.id}`}
                  onClick={() => {
                    onTabChange(group.id);
                    close();
                  }}
                  className={controlMenuItemClass}
                >
                  <span className="flex-1">
                    {group.label}
                    <span className="ml-1.5 text-white/60">
                      {group.count ?? allCount}
                    </span>
                  </span>
                  {activeTab === group.id ? (
                    <Check className="h-4 w-4 text-[#f294b4]" aria-hidden="true" />
                  ) : null}
                </button>
              ))}
              <div className="my-1 h-px bg-white/10" />
              <SafeOnlyToggleItem
                safeOnly={safeOnly}
                onSafeOnlyChange={onSafeOnlyChange}
              />
              {safeCount !== undefined ? (
                <p className="px-3 pt-1 pb-1.5 text-xs text-white/60">
                  {safeCount} safe styles
                </p>
              ) : null}
            </>
          )}
        </ControlMenu>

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
                    {tinyDigitModes ? (
                      <>
                        <option value="superscript">
                          Superscript ¹²³
                        </option>
                        <option value="subscript">
                          Subscript ₁₂₃
                        </option>
                      </>
                    ) : null}
                    {enclosedDigitModes ? (
                      <>
                        <option value="digit-by-digit">
                          Digit by digit ①②③
                        </option>
                        <option value="whole-numbers">
                          Whole numbers ⑩⑪⑫
                        </option>
                      </>
                    ) : null}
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

        <div className="ml-auto flex items-center gap-2 max-sm:contents">
          <button
            type="button"
            aria-pressed={activeTab === "favorites"}
            aria-label="Favorites"
            title="Favorites"
            data-testid="category-pill-favorites"
            onClick={() => onTabChange("favorites")}
            className={iconButtonClass(activeTab === "favorites")}
          >
            <Heart
              className={cn("h-4 w-4", activeTab === "favorites" && "fill-white")}
              aria-hidden="true"
            />
            {favoritesCount > 0 ? (
              <span className={badgeClass}>{favoritesCount}</span>
            ) : null}
          </button>
          <button
            type="button"
            aria-pressed={activeTab === "recent"}
            aria-label="Recently Copied"
            title="Recently Copied"
            data-testid="category-pill-recent"
            onClick={() => onTabChange("recent")}
            className={iconButtonClass(activeTab === "recent")}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            {recentCount > 0 ? (
              <span className={badgeClass}>{recentCount}</span>
            ) : null}
          </button>

          <CustomizeMenu {...customizeProps} />
        </div>
    </div>
  );
}
