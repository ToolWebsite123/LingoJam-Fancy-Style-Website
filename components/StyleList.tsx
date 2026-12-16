"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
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
  /** Shared-link target (?style=<id>): ensure rendered, scroll to it, highlight */
  highlightStyleId?: string | null;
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
 * Progressive lazy rendering (Part 4, item 23; Part A item 10): every tool
 * page server-renders only the first 40 styles, then IntersectionObserver
 * batches of +40 as the sentinel approaches the viewport while scrolling,
 * with a Load More button as fallback. The remaining styles live in the
 * cached JS chunk (registry transforms), never in the HTML, and only the
 * rendered slice is transformed. Every card uses content-visibility so
 * off-screen cards skip layout/paint. "Show all" on a large set (>240,
 * e.g. the 1,626 catalog) switches to a windowed renderer: only rows near
 * the viewport are in the DOM, spacer padding preserves scroll height.
 * Copy All, search/filter/category/safe/favorites/sort/decorate all
 * operate on the full filtered set in the parent; a filter change remounts
 * this list (key in FancyTextGenerator), resetting to the first 40.
 */
export const INITIAL_LAZY_RENDER_COUNT = 40;
export const FULL_CATALOG_LAZY_RENDER_COUNT = 40;
export const LOAD_MORE_INCREMENT = 40;
/**
 * Part A item 10: "Show all" on a large set (the 1,626-style catalog) is
 * windowed — only the rows near the viewport exist in the DOM, with spacer
 * padding preserving the full scroll height, so mobile stays smooth.
 * Smaller sets (curated pages, <=240) render fully as before.
 */
export const WINDOWED_SHOW_ALL_THRESHOLD = 240;
const WINDOW_OVERSCAN_PX = 900;

interface WindowLayout {
  cols: number;
  rowHeight: number;
  gap: number;
}

function windowLayout(
  viewportWidth: number,
  compactCards: boolean,
  viewMode: GeneratorViewMode,
): WindowLayout {
  if (compactCards) {
    // 64px mobile cards (item 11) / 76px from sm, gap-3, 2 cols from sm
    return viewportWidth < 640
      ? { cols: 1, rowHeight: 64, gap: 12 }
      : { cols: viewMode === "list" ? 1 : 2, rowHeight: 76, gap: 12 };
  }
  if (viewMode === "list") {
    return { cols: 1, rowHeight: viewportWidth < 640 ? 64 : 84, gap: 0 };
  }
  // Grid cards min-h-[206px], gap-4, 1/2/3 cols at base/sm/lg
  return {
    cols: viewportWidth < 640 ? 1 : viewportWidth < 1024 ? 2 : 3,
    rowHeight: 206,
    gap: 16,
  };
}

/** Pure window math (unit-tested): rows to render for a scroll position. */
export function computeWindowRange(args: {
  total: number;
  cols: number;
  rowHeight: number;
  gap: number;
  /** px scrolled past the top of the results container */
  scrollOffset: number;
  viewportHeight: number;
  overscan?: number;
}): { startIndex: number; endIndex: number; paddingTop: number; paddingBottom: number } {
  const { total, cols, rowHeight, gap, scrollOffset, viewportHeight } = args;
  const overscan = args.overscan ?? WINDOW_OVERSCAN_PX;
  const rowPitch = rowHeight + gap;
  const totalRows = Math.ceil(total / cols);
  const startRow = Math.max(
    0,
    Math.min(totalRows, Math.floor((scrollOffset - overscan) / rowPitch)),
  );
  const endRow = Math.max(
    startRow,
    Math.min(
      totalRows,
      Math.ceil((scrollOffset + viewportHeight + overscan) / rowPitch),
    ),
  );
  return {
    startIndex: startRow * cols,
    endIndex: Math.min(total, endRow * cols),
    paddingTop: startRow * rowPitch,
    paddingBottom: Math.max(0, (totalRows - endRow) * rowPitch - gap),
  };
}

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
  highlightStyleId = null,
  compactCards = false,
  initialVisibleCount = INITIAL_LAZY_RENDER_COUNT,
  onToggleFavorite,
  onToggleCompare,
  onStyleCopied,
  onShareFeedback,
  onBrowseAllClick,
}: StyleListProps) {
  const [visibleCount, setVisibleCount] = useState<number>(initialVisibleCount);
  const [showAll, setShowAll] = useState(false);
  const [windowRange, setWindowRange] = useState<{
    startIndex: number;
    endIndex: number;
    paddingTop: number;
    paddingBottom: number;
  } | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const windowed = showAll && styles.length > WINDOWED_SHOW_ALL_THRESHOLD;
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

  // Windowed Show-all: track scroll/resize (rAF-throttled) and render only
  // the rows near the viewport. Spacer padding keeps total height stable.
  useEffect(() => {
    if (!windowed) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const node = resultsRef.current;
      if (!node) return;
      const layout = windowLayout(window.innerWidth, compactCards, viewMode);
      const containerTop = node.getBoundingClientRect().top + window.scrollY;
      const next = computeWindowRange({
        total: styles.length,
        ...layout,
        scrollOffset: window.scrollY - containerTop,
        viewportHeight: window.innerHeight,
      });
      setWindowRange((prev) =>
        prev &&
        prev.startIndex === next.startIndex &&
        prev.endIndex === next.endIndex &&
        prev.paddingTop === next.paddingTop &&
        prev.paddingBottom === next.paddingBottom
          ? prev
          : next,
      );
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [windowed, styles.length, compactCards, viewMode]);

  // Shared-link target (Part B item 2): make sure the style is rendered
  // even when it sits beyond the lazy batches or inside the windowed
  // Show-all renderer, then scroll it into view. Runs once per target id
  // per mount so typing/filtering afterwards never yanks the scroll back.
  const focusedHighlightRef = useRef<string | null>(null);
  useEffect(() => {
    if (!highlightStyleId || focusedHighlightRef.current === highlightStyleId) {
      return;
    }
    const index = styles.findIndex((style) => style.id === highlightStyleId);
    if (index < 0) {
      return;
    }
    focusedHighlightRef.current = highlightStyleId;

    const layout = windowLayout(window.innerWidth, compactCards, viewMode);
    const row = Math.floor(index / layout.cols);
    const rowPitch = layout.rowHeight + layout.gap;
    const container = resultsRef.current;
    const containerTop = container
      ? container.getBoundingClientRect().top + window.scrollY
      : 0;
    // Land the target row a little below the sticky header/input.
    const targetScroll = Math.max(0, containerTop + row * rowPitch - 180);

    if (styles.length > WINDOWED_SHOW_ALL_THRESHOLD) {
      // Windowed: precompute the window for the target scroll position in
      // the same batch as showAll so the full catalog never renders.
      setWindowRange(
        computeWindowRange({
          total: styles.length,
          ...layout,
          scrollOffset: targetScroll - containerTop,
          viewportHeight: window.innerHeight,
        }),
      );
    }
    setShowAll(true);
    setVisibleCount(styles.length);

    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const tryScroll = () => {
      attempts += 1;
      const node = resultsRef.current?.querySelector<HTMLElement>(
        `[data-style-id="${CSS.escape(highlightStyleId)}"]`,
      );
      if (node) {
        node.scrollIntoView({ block: "center", behavior: "auto" });
        return;
      }
      // Re-assert the target scroll on every retry: the first attempt can
      // fire before the windowed render commits, when the document is
      // still short and scrollTo clamps to its bottom; once the spacer
      // height lands, scroll anchoring would otherwise strand the page
      // at the very end with an empty window and no target card.
      window.scrollTo({ top: targetScroll, behavior: "auto" });
      if (attempts < 24) {
        timer = setTimeout(tryScroll, 50);
      }
    };
    const frame = requestAnimationFrame(tryScroll);
    return () => {
      cancelAnimationFrame(frame);
      if (timer) {
        clearTimeout(timer);
      }
    };
    // styles identity changes on keystrokes; the ref guard above makes
    // re-runs no-ops after the first successful focus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightStyleId, styles.length, compactCards, viewMode]);

  const effectiveVisibleCount = Math.min(visibleCount, styles.length);
  const hasMore = effectiveVisibleCount < styles.length;
  const remainingCount = styles.length - effectiveVisibleCount;
  const nextBatchSize = Math.min(LOAD_MORE_INCREMENT, remainingCount);

  // Transform only the rendered slice so long inputs never compute
  // off-screen styles (first 40, lazy batches, or the Show-all window).
  const renderStart = windowed && windowRange ? windowRange.startIndex : 0;
  const renderEnd =
    windowed && windowRange
      ? windowRange.endIndex
      : hasMore
        ? effectiveVisibleCount
        : styles.length;
  const visibleItems: RenderedStyleItem[] = useMemo(() => {
    const slice = styles.slice(renderStart, renderEnd);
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
    renderStart,
    renderEnd,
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

  const windowStyle =
    windowed && windowRange
      ? {
          paddingTop: windowRange.paddingTop,
          paddingBottom: windowRange.paddingBottom,
        }
      : undefined;
  const windowRowHeight =
    typeof window !== "undefined"
      ? windowLayout(window.innerWidth, compactCards, viewMode).rowHeight
      : undefined;

  return (
    <div id="style-results-panel" className="space-y-5">
      <h2 className="sr-only">Generated styles</h2>
      {/* Icon sprite (Part A 10): copy/more icons defined once, referenced
          by every compact card instead of repeating inline SVG per card. */}
      <svg aria-hidden="true" focusable="false" className="absolute h-0 w-0">
        <symbol id="lj-icon-copy" viewBox="0 0 24 24">
          <rect x="8" y="8" width="14" height="14" rx="2" ry="2" />
          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
        </symbol>
        <symbol id="lj-icon-more" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="1" />
          <circle cx="19" cy="12" r="1" />
          <circle cx="5" cy="12" r="1" />
        </symbol>
      </svg>
      {compactCards ? (
        <div
          ref={resultsRef}
          data-testid="style-grid"
          data-windowed={windowed ? "true" : undefined}
          data-total-count={windowed ? styles.length : undefined}
          data-window-start={windowed ? renderStart : undefined}
          data-window-end={windowed ? renderEnd : undefined}
          style={
            windowStyle
              ? { ...windowStyle, gridAutoRows: `${windowRowHeight}px` }
              : undefined
          }
          className={
            viewMode === "list"
              ? "grid grid-cols-1 gap-3"
              : "grid grid-cols-1 gap-3 sm:grid-cols-2"
          }
        >
          {visibleItems.map(({ style, output }) => (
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
              isHighlighted={style.id === highlightStyleId}
              deferRender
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
          ref={resultsRef}
          data-testid="style-list"
          data-windowed={windowed ? "true" : undefined}
          data-total-count={windowed ? styles.length : undefined}
          data-window-start={windowed ? renderStart : undefined}
          data-window-end={windowed ? renderEnd : undefined}
          style={
            windowStyle
              ? ({
                  ...windowStyle,
                  "--window-row-h": `${windowRowHeight}px`,
                } as CSSProperties)
              : undefined
          }
          className={
            windowed
              ? "divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-bg-card [&>*]:h-[var(--window-row-h)]"
              : "divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-bg-card"
          }
        >
          {visibleItems.map(({ style, output }) => (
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
              isHighlighted={style.id === highlightStyleId}
              deferRender
              onToggleFavorite={onToggleFavorite}
              onToggleCompare={onToggleCompare}
              onStyleCopied={onStyleCopied}
              onShareFeedback={onShareFeedback}
            />
          ))}
        </div>
      ) : (
        <div
          ref={resultsRef}
          data-testid="style-grid"
          data-windowed={windowed ? "true" : undefined}
          data-total-count={windowed ? styles.length : undefined}
          data-window-start={windowed ? renderStart : undefined}
          data-window-end={windowed ? renderEnd : undefined}
          style={
            windowStyle
              ? { ...windowStyle, gridAutoRows: `${windowRowHeight}px` }
              : undefined
          }
          className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleItems.map(({ style, output }) => (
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
              isHighlighted={style.id === highlightStyleId}
              deferRender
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
              onClick={() => {
                setShowAll(true);
                setVisibleCount(styles.length);
              }}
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
