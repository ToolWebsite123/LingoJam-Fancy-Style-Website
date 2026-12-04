"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { BackToTopButton } from "@/components/BackToTopButton";
import {
  CategorySidebar,
  MobileCategoryChips,
  type ActiveFilterId,
} from "@/components/CategoryNavigation";
import { CopyButton } from "@/components/CopyButton";
import { ResultsToolbar } from "@/components/ResultsToolbar";
import { StickyInputBar } from "@/components/StickyInputBar";
import { StyleList } from "@/components/StyleList";
import { TopNicknamesBox } from "@/components/TopNicknamesBox";
import { trackAnalyticsEvent } from "@/lib/analytics/events";
import { STYLE_CATEGORIES } from "@/lib/constants/categories";
import { enforceInputLimit, MAX_INPUT_LENGTH } from "@/lib/unicode/limits";
import {
  getCategoryCounts,
  getStyleById,
  getStylesByCategory,
  TEXT_STYLES,
} from "@/lib/unicode/registry";
import {
  clampPreviewFontSize,
  clearRecentInputs,
  getPreferencesSnapshot,
  getServerPreferencesSnapshot,
  recordRecentInput,
  saveFavoriteStyleIds,
  savePreviewFontSize,
  saveViewMode,
  SELECT_FAVORITES_EVENT,
  SELECT_STYLE_SEARCH_EVENT,
  subscribePreferences,
  type GeneratorViewMode,
} from "@/lib/utils/preferences";
import type { TextStyle } from "@/types/style";

export const DEFAULT_PREVIEW_TEXT = "Your Name";

interface FancyTextGeneratorProps {
  /** Optional curated list of style IDs from TEXT_STYLES for dedicated tool pages */
  styleIds?: readonly string[];
  /** Show the left category sidebar / mobile chips (true on homepage; false on single-style pages) */
  showCategorySidebar?: boolean;
  /** Show the 5-item "Top Nicknames" shuffle box (true on homepage) */
  showTopNicknames?: boolean;
  /** Optional custom placeholder for dedicated tool pages */
  inputPlaceholder?: string;
  /** Heading title for dedicated tool pages in the toolbar */
  curatedTitle?: string;
  /** Canonical path of the current tool for privacy-safe tool_opened analytics */
  toolPath?: string;
}

/**
 * PRD v1.7 — Merged LingoJam.online SaaS & Tool-First Instant Live Studio.
 *
 * - Instant live preview using "Your Name", updating live as the user types.
 * - Sticky live input bar with Clear (×), 0/1,000 counter, Copy All, and Recent History chips.
 * - Top Nicknames 5-item shuffle box.
 * - Desktop sticky 20-category sidebar + mobile scrollable chips & collapsible drawer.
 * - Toolbar with style search filter, Aa font size slider (14–28px), and Grid/List toggle.
 * - SSR-safe localStorage persistence for Favorites (♡), Recent History, Font Size, and View Mode.
 */
export function FancyTextGenerator({
  styleIds,
  showCategorySidebar = true,
  showTopNicknames = true,
  inputPlaceholder = "Type or paste your text here…",
  curatedTitle = "Curated Styles",
  toolPath = "/",
}: FancyTextGeneratorProps) {
  const [inputText, setInputText] = useState<string>("");
  const [charCount, setCharCount] = useState<number>(0);
  const [wasTruncated, setWasTruncated] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<ActiveFilterId>("all");
  const [styleQuery, setStyleQuery] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastKey, setToastKey] = useState<number>(0);

  const preferences = useSyncExternalStore(
    subscribePreferences,
    getPreferencesSnapshot,
    getServerPreferencesSnapshot,
  );
  const { favoriteIds, recentInputs, fontSize, viewMode } = preferences;

  const setHydratedRef = useCallback((node: HTMLDivElement | null) => {
    node?.setAttribute("data-hydrated", "true");
  }, []);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fire privacy-safe tool_opened once when visiting a tool page (PRD Section 15.1)
  useEffect(() => {
    trackAnalyticsEvent("tool_opened", { tool_url: toolPath });
  }, [toolPath]);

  // Listen to Header Favorites icon & Header Search style selection events (and initial query params)
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleSelectFavorites = () => {
      setActiveCategory("favorites");
      setStyleQuery("");
    };

    const handleSelectStyleSearch = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail ?? "";
      setActiveCategory("all");
      setStyleQuery(detail);
    };

    window.addEventListener(SELECT_FAVORITES_EVENT, handleSelectFavorites);
    window.addEventListener(SELECT_STYLE_SEARCH_EVENT, handleSelectStyleSearch);

    return () => {
      window.removeEventListener(SELECT_FAVORITES_EVENT, handleSelectFavorites);
      window.removeEventListener(
        SELECT_STYLE_SEARCH_EVENT,
        handleSelectStyleSearch,
      );
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showCopyToast = useCallback((message = "Copied ✓") => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    setToastKey((prev) => prev + 1);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 1800);
  }, []);

  const liveText =
    inputText.trim().length > 0 ? inputText : DEFAULT_PREVIEW_TEXT;

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const categoryCounts = useMemo(() => getCategoryCounts(), []);

  const curatedStyles = useMemo(() => {
    if (!styleIds || styleIds.length === 0) {
      return null;
    }
    const resolved: TextStyle[] = [];
    for (const id of styleIds) {
      const found = getStyleById(id);
      if (found) {
        resolved.push(found);
      }
    }
    return resolved;
  }, [styleIds]);

  const filteredStyles = useMemo(() => {
    let base: readonly TextStyle[];
    if (curatedStyles) {
      base = curatedStyles;
    } else if (activeCategory === "favorites") {
      base = TEXT_STYLES.filter((style) => favoriteSet.has(style.id));
    } else {
      base = getStylesByCategory(activeCategory);
    }

    const q = styleQuery.trim().toLowerCase();
    if (q.length === 0) {
      return base;
    }

    return base.filter((style) => {
      const extra = style.categories?.join(" ") ?? "";
      return `${style.name} ${style.id} ${style.category} ${extra} ${style.description}`
        .toLowerCase()
        .includes(q);
    });
  }, [curatedStyles, activeCategory, favoriteSet, styleQuery]);

  const getCopyAllPayload = useCallback(() => {
    return filteredStyles
      .map((style) => `${style.name}:\n${style.transform(liveText)}`)
      .join("\n\n");
  }, [filteredStyles, liveText]);

  const activeCategoryLabel = useMemo(() => {
    if (curatedStyles) {
      return curatedTitle;
    }
    if (styleQuery.trim().length > 0) {
      return `Search: "${styleQuery.trim()}"`;
    }
    if (activeCategory === "favorites") {
      return "Favorite Styles";
    }
    if (activeCategory === "all") {
      return "All Styles";
    }
    const found = STYLE_CATEGORIES.find((cat) => cat.id === activeCategory);
    return found ? `${found.label} Styles` : "Styles";
  }, [curatedStyles, curatedTitle, activeCategory, styleQuery]);

  const copyAllAriaLabel = `Copy All — copies ${filteredStyles.length} ${activeCategoryLabel.toLowerCase()}`;

  function handleInputChange(nextRaw: string) {
    const limited = enforceInputLimit(nextRaw, MAX_INPUT_LENGTH);
    setInputText(limited.value);
    setCharCount(limited.length);
    setWasTruncated(limited.wasTruncated);
  }

  function handleCommitRecent() {
    if (inputText.trim().length > 0) {
      recordRecentInput(inputText);
    }
  }

  function handleSelectRecent(recentText: string) {
    handleInputChange(recentText);
    inputRef.current?.focus();
  }

  function handleClear() {
    setInputText("");
    setCharCount(0);
    setWasTruncated(false);
  }

  function handleSelectCategory(categoryId: ActiveFilterId) {
    setActiveCategory(categoryId);
    setStyleQuery("");
    trackAnalyticsEvent("category_selected", { category: categoryId });
  }

  const handleToggleFavorite = useCallback((styleId: string) => {
    const current = getPreferencesSnapshot().favoriteIds;
    const exists = current.includes(styleId);
    const next = exists
      ? current.filter((id) => id !== styleId)
      : [...current, styleId];
    saveFavoriteStyleIds(next);
    if (!exists) {
      trackAnalyticsEvent("favorite_added", { style_id: styleId });
    }
  }, []);

  function handleFontSizeChange(nextSize: number) {
    savePreviewFontSize(clampPreviewFontSize(nextSize));
  }

  function handleViewModeChange(nextMode: GeneratorViewMode) {
    saveViewMode(nextMode);
  }

  const handleStyleCopied = useCallback(
    (styleItem: TextStyle) => {
      if (inputText.trim().length > 0) {
        recordRecentInput(inputText);
      }
      showCopyToast("Copied ✓");
      trackAnalyticsEvent("style_copied", {
        style_id: styleItem.id,
        category: styleItem.category,
      });
    },
    [inputText, showCopyToast],
  );

  function handleNicknameCopied(message?: string) {
    if (inputText.trim().length > 0) {
      recordRecentInput(inputText);
    }
    showCopyToast(message ?? "Copied ✓");
  }

  function handleCopyAllResult(ok: boolean) {
    if (ok) {
      if (inputText.trim().length > 0) {
        recordRecentInput(inputText);
      }
      showCopyToast("Copied all ✓");
      trackAnalyticsEvent("copy_all_used", {
        category: curatedStyles ? toolPath : activeCategory,
        style_count: filteredStyles.length,
      });
    }
  }

  function handleCopyPlainResult(ok: boolean) {
    if (ok) {
      showCopyToast("Plain text copied ✓");
    }
  }

  const useSidebarLayout = showCategorySidebar && !curatedStyles;

  return (
    <div id="generator" ref={setHydratedRef} className="w-full">
      {/* Sticky Live Input Bar with Clear (×), 0/1,000 Counter, Copy All & Recent History */}
      <StickyInputBar
        inputRef={inputRef}
        value={inputText}
        characterCount={charCount}
        wasTruncated={wasTruncated}
        placeholder={inputPlaceholder}
        getCopyAllPayload={getCopyAllPayload}
        copyAllDisabled={filteredStyles.length === 0}
        copyAllAriaLabel={copyAllAriaLabel}
        recentInputs={recentInputs}
        onChange={handleInputChange}
        onCommitRecent={handleCommitRecent}
        onSelectRecent={handleSelectRecent}
        onClearRecentHistory={clearRecentInputs}
        onClear={handleClear}
        onCopyAllResult={handleCopyAllResult}
      />

      {/* Main Tool Workspace */}
      <div className="mx-auto max-w-[1280px] space-y-5 px-3 pt-4 pb-8 sm:px-6 sm:pt-5 sm:pb-12">
        {/* Mobile/Tablet Category Drawer Button + Scrollable Category Chips (< 1024px) */}
        {useSidebarLayout ? (
          <MobileCategoryChips
            activeCategory={activeCategory}
            counts={categoryCounts}
            favoriteCount={favoriteIds.length}
            onSelectCategory={handleSelectCategory}
          />
        ) : null}

        {/* Top Nicknames 5-item shuffle showcase box */}
        {showTopNicknames ? (
          <TopNicknamesBox
            previewText={liveText}
            onCopied={handleNicknameCopied}
          />
        ) : null}

        {/* Two-Column Main Area (Desktop sticky 20-category sidebar + right content) */}
        <div
          id="results-anchor"
          className={
            useSidebarLayout
              ? "scroll-mt-36 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:items-start lg:gap-6"
              : "w-full scroll-mt-36"
          }
        >
          {useSidebarLayout ? (
            <CategorySidebar
              activeCategory={activeCategory}
              counts={categoryCounts}
              favoriteCount={favoriteIds.length}
              onSelectCategory={handleSelectCategory}
            />
          ) : null}

          <section
            aria-label="Generated fancy text styles"
            data-testid="results-section"
            className="min-w-0 space-y-4"
          >
            <ResultsToolbar
              title={activeCategoryLabel}
              count={filteredStyles.length}
              styleQuery={styleQuery}
              showStyleSearch={useSidebarLayout}
              fontSize={fontSize}
              viewMode={viewMode}
              onStyleQueryChange={setStyleQuery}
              onFontSizeChange={handleFontSizeChange}
              onViewModeChange={handleViewModeChange}
            />

            <StyleList
              key={`${curatedStyles ? toolPath : activeCategory}-${styleQuery}`}
              styles={filteredStyles}
              liveText={liveText}
              viewMode={viewMode}
              fontSize={fontSize}
              favoriteSet={favoriteSet}
              isFavoritesFilter={
                activeCategory === "favorites" && styleQuery.trim().length === 0
              }
              onToggleFavorite={handleToggleFavorite}
              onStyleCopied={handleStyleCopied}
              onBrowseAllClick={
                activeCategory === "favorites" || styleQuery.trim().length > 0
                  ? () => {
                      setActiveCategory("all");
                      setStyleQuery("");
                    }
                  : undefined
              }
            />

            {/* PRD Section 5.3 — Compact muted one-line accessibility notice under results */}
            <p
              data-testid="accessibility-warning"
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 pt-2 text-center text-xs leading-relaxed text-text-secondary"
            >
              <span>
                Fancy Unicode text may not be accessible to screen readers. For
                important information, use normal readable text.
              </span>
              <CopyButton
                text={liveText}
                label="Copy plain text"
                copiedLabel="Plain text copied ✓"
                ariaLabel="Copy plain text to clipboard"
                variant="link"
                onCopied={handleCopyPlainResult}
                testId="copy-plain-text-button"
              />
            </p>
          </section>
        </div>
      </div>

      {/* Bottom-center "Copied ✓" floating toast */}
      {toastMessage ? (
        <div
          key={toastKey}
          role="status"
          aria-live="polite"
          data-testid="copy-toast"
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex items-center gap-2 rounded-full bg-[#0F0F14] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-brand-primary"
          />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      {/* Floating Back-to-Top button bottom-right (appears after scroll) */}
      <BackToTopButton />
    </div>
  );
}
