"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Clock, Heart, SearchX, Sparkles } from "lucide-react";
import { CompactStyleCard } from "@/components/CompactStyleCard";
import { StyleCard } from "@/components/StyleCard";
import { StyleRow } from "@/components/StyleRow";
import type { GeneratorViewMode } from "@/lib/utils/preferences";
import { applyQuickDecorator } from "@/lib/utils/share";
import type { TextStyle } from "@/types/style";

export interface RenderedStyleItem {
  style: TextStyle;
  output: string;
}

interface StyleListProps {
  styles: readonly TextStyle[];
  liveText: string;
  toolPath: string;
  decoratorId?: string;
  /** Decoration applier (cursive page uses its frame picker) */
  applyDecorator?: (styledText: string, decoratorId: string) => string;
  /** Extra output transform (cursive digits mode) */
  postProcessOutput?: (styledText: string) => string;
  /** Show visible character count on compact cards */
  showCharCount?: boolean;
  /** Show X weighted count /280 on compact cards */
  xWeightedCount?: boolean;
  /** Free Fire budget badge on compact cards */
  ffBudget?: number;
 ffBudgetLabel?: string;
  viewMode: GeneratorViewMode;
  fontSize: number;
  favoriteSet: ReadonlySet<string>;
  compareSet?: ReadonlySet<string>;
  emptyStateKind?: "search" | "favorites" | "recent";
  /** Short wide strip cards, 2 per row (1 on mobile) — Fancy page design */
  compactCards?: boolean;
  /** Number of cards to render initially before lazy-loading more */
  initialVisibleCount?: number;
  onToggleFavorite: (styleId: string) => void;
  onToggleCompare?: (styleId: string) => void;
  onStyleCopied?: (styleItem: TextStyle) => void;
  onShareFeedback?: (message: string) => void;
  onBrowseAllClick?: () => void;
}

/**
 * Progressive lazy rendering (Part 4, item 23): every tool page renders the
 * first 40 styles initially, then IntersectionObserver batches of +40 as the
 * sentinel approaches the viewport while scrolling, with a Load More button
 * as fallback. Only the visible slice is transformed/rendered, so initial
 * HTML/DOM stays bounded however large the filtered set is. Copy All,
 * search/filter/category/safe/favorites/sort/decorate all operate on the
 * full filtered set in the parent; a filter change remounts this list
 * (key in FancyTextGenerator), resetting the visible count to 40.
 */
export const INITIAL_LAZY_RENDER_COUNT = 40;
export const FULL_CATALOG_LAZY_RENDER_COUNT = 40;
export const LOAD_MORE_INCREMENT = 40;

export function StyleList({
  styles,
  liveText,
  toolPath,
  decoratorId = "none",
  applyDecorator = applyQuickDecorator,
  postProcessOutput,
  showCharCount = false,
  xWeightedCount = false,
  ffBudget,
 ffBudgetLabel,
  viewMode,
  fontSize,
  favoriteSet,
  compareSet,
  emptyStateKind = "search",
  compactCards = false,
  initialVisibleCount = INITIAL_LAZY_RENDER_COUNT,
  onToggleFavorite,
  onToggleCompare,
  onStyleCopied,
  onShareFeedback,
  onBrowseAllClick,
}: StyleListProps) {
  const [visibleCount, setVisibleCount] = useState<number>(initialVisibleCount);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + LOAD_MORE_INCREMENT, styles.length));
  }, [styles.length]);

  // Auto-batch while scrolling: when the sentinel nears the viewport, render
  // the next 40. Re-arms after each batch (visibleCount dep) so continuous
  // scrolling keeps loading; the Load More button remains as fallback.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || visibleCount >= styles.length) return;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, styles.length, visibleCount]);

  const effectiveVisibleCount = Math.min(visibleCount, styles.length);
  const hasMore = effectiveVisibleCount < styles.length;
  const remainingCount = styles.length - effectiveVisibleCount;
  const nextBatchSize = Math.min(LOAD_MORE_INCREMENT, remainingCount);

  // Transform only the visible slice so long inputs never compute off-screen styles
  const visibleItems: RenderedStyleItem[] = useMemo(() => {
    const slice = hasMore ? styles.slice(0, effectiveVisibleCount) : styles;
    return slice.map((style) => ({
      style,
      output: applyDecorator(
        postProcessOutput
          ? postProcessOutput(style.transform(liveText))
          : style.transform(liveText),
        decoratorId,
      ),
    }));
  }, [
    styles,
    liveText,
    decoratorId,
    applyDecorator,
    postProcessOutput,
    hasMore,
    effectiveVisibleCount,
  ]);

  if (styles.length === 0) {
    const emptyTitle =
      emptyStateKind === "favorites"
        ? "No favorite styles yet"
        : emptyStateKind === "recent"
          ? "No recently copied styles yet"
          : "No matching styles";

    const emptyCopy =
      emptyStateKind === "favorites"
        ? "Tap the heart icon on any style to save it to your local favorites list."
        : emptyStateKind === "recent"
          ? "Click Copy on any style card or row and your most recently copied styles will appear here automatically."
          : "Try searching another style name or category (like bold, cursive, gothic, cute, symbols, or zalgo).";

    return (
      <div
        data-testid="empty-results-state"
        className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border-subtle bg-bg-card px-6 py-12 text-center"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-subtle text-brand-primary">
          {emptyStateKind === "favorites" ? (
            <Heart className="h-5 w-5" aria-hidden="true" />
          ) : emptyStateKind === "recent" ? (
            <Clock className="h-5 w-5" aria-hidden="true" />
          ) : (
            <SearchX className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <p className="font-heading text-base font-bold text-text-main sm:text-lg">
          {emptyTitle}
        </p>
        <p className="max-w-sm text-sm leading-relaxed text-text-secondary">
          {emptyCopy}
        </p>
        {onBrowseAllClick ? (
          <button
            type="button"
            onClick={onBrowseAllClick}
            className="mt-1 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#800F3A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#52001F]"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Show all styles</span>
          </button>
        ) : null}
      </div>
    );
  }

  const progressPercent = Math.round(
    (effectiveVisibleCount / styles.length) * 100,
  );

  return (
    <div id="style-results-panel" className="space-y-5">
      <h2 className="sr-only">Generated styles</h2>
      {compactCards ? (
        <div
          data-testid="style-grid"
          className={
            viewMode === "list"
              ? "grid grid-cols-1 gap-3"
              : "grid grid-cols-1 gap-3 sm:grid-cols-2"
          }
        >
          {visibleItems.map(({ style, output }, index) => (
            <CompactStyleCard
              key={style.id}
              styleItem={style}
              output={output}
              rawInput={liveText}
              toolPath={toolPath}
              decoratorId={decoratorId}
              fontSize={fontSize}
              isFavorite={favoriteSet.has(style.id)}
              isCompared={compareSet?.has(style.id) ?? false}
              deferRender={index >= INITIAL_LAZY_RENDER_COUNT}
              showCharCount={showCharCount}
              xWeightedCount={xWeightedCount}
              ffBudget={ffBudget}
 ffBudgetLabel={ffBudgetLabel}
              onToggleFavorite={onToggleFavorite}
              onToggleCompare={onToggleCompare}
              onStyleCopied={onStyleCopied}
              onShareFeedback={onShareFeedback}
            />
          ))}
        </div>
      ) : viewMode === "list" ? (
        <div
          data-testid="style-list"
          className="divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-bg-card"
        >
          {visibleItems.map(({ style, output }, index) => (
            <StyleRow
              key={style.id}
              styleItem={style}
              output={output}
              rawInput={liveText}
              toolPath={toolPath}
              decoratorId={decoratorId}
              fontSize={fontSize}
              isFavorite={favoriteSet.has(style.id)}
              isCompared={compareSet?.has(style.id) ?? false}
              deferRender={index >= INITIAL_LAZY_RENDER_COUNT}
              onToggleFavorite={onToggleFavorite}
              onToggleCompare={onToggleCompare}
              onStyleCopied={onStyleCopied}
              onShareFeedback={onShareFeedback}
            />
          ))}
        </div>
      ) : (
        <div
          data-testid="style-grid"
          className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleItems.map(({ style, output }, index) => (
            <StyleCard
              key={style.id}
              styleItem={style}
              output={output}
              rawInput={liveText}
              toolPath={toolPath}
              decoratorId={decoratorId}
              fontSize={fontSize}
              isFavorite={favoriteSet.has(style.id)}
              isCompared={compareSet?.has(style.id) ?? false}
              deferRender={index >= INITIAL_LAZY_RENDER_COUNT}
              onToggleFavorite={onToggleFavorite}
              onToggleCompare={onToggleCompare}
              onStyleCopied={onStyleCopied}
              onShareFeedback={onShareFeedback}
            />
          ))}
        </div>
      )}

      {hasMore ? (
        <div
          ref={sentinelRef}
          data-testid="lazy-load-sentinel"
          data-visible-count={effectiveVisibleCount}
          data-total-count={styles.length}
          className="flex flex-col items-center gap-3.5 rounded-2xl border border-border-subtle bg-bg-card px-4 py-5 text-center"
        >
          <div className="w-full max-w-xs space-y-2">
            <p className="text-xs font-medium text-text-secondary tabular-nums">
              Showing{" "}
              <span className="font-semibold text-text-main">
                {effectiveVisibleCount}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-text-main">
                {styles.length}
              </span>{" "}
              styles
            </p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
              <div
                className="h-full rounded-full bg-[#800F3A] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {remainingCount > LOAD_MORE_INCREMENT ? (
              <button
                type="button"
                data-testid="load-more-styles-button"
                onClick={loadMore}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#800F3A] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#52001F]"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                <span>Load More ({nextBatchSize})</span>
              </button>
            ) : null}

            <button
              type="button"
              data-testid="show-all-styles-button"
              onClick={() => setVisibleCount(styles.length)}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-bg-card px-6 py-2 text-sm font-semibold text-text-main transition-colors hover:border-brand-primary hover:bg-bg-subtle hover:text-brand-primary"
            >
              Show all {styles.length} styles
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
