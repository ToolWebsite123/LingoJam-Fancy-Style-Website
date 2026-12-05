"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Sparkles } from "lucide-react";
import { BackToTopButton } from "@/components/BackToTopButton";
import {
  DesktopCategorySidebar,
  MobileCategoryStrip,
  type GeneratorCategoryFilterId,
} from "@/components/CategorySidebar";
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

type ActiveCategoryId = GeneratorCategoryFilterId;

interface FancyTextGeneratorProps {
  /** Optional curated list of style IDs from TEXT_STYLES for dedicated tool pages */
  styleIds?: readonly string[];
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
 * PRD v1.9 — LingoJam.online Polished Generator Studio.
 *
 * - Empty input hides category pills and results, showing a clean empty-state prompt.
 * - Typing generates styles instantly in a responsive 4-column desktop card grid
 *   (2 cols tablet, 1–2 cols mobile) with pill-shaped category navigation above the toolbar.
 * - Switching categories preserves user input cleanly.
 * - Sticky live input bar with Clear (×), 0/1,000 counter, lazy Copy All, and Recent History.
 * - Toolbar with category title, matching count, style search, Aa font-size slider, Grid/List toggle.
 * - Lazy rendering (12 cards initially + Show all), React.memo cards, and SSR-safe localStorage.
 */
export function FancyTextGenerator({
  styleIds,
  showTopNicknames = true,
  inputPlaceholder = "Type or paste your text here…",
  curatedTitle = "Curated Styles",
  toolPath = "/",
}: FancyTextGeneratorProps) {
  const [inputText, setInputText] = useState<string>("");
  const [charCount, setCharCount] = useState<number>(0);
  const [wasTruncated, setWasTruncated] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<ActiveCategoryId>("all");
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

  // Listen to Header Favorites icon & Header Search style selection events
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleSelectFavorites = () => {
      setActiveCategory("favorites");
      setStyleQuery("");
      inputRef.current?.focus();
    };

    const handleSelectStyleSearch = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail ?? "";
      setActiveCategory("all");
      setStyleQuery(detail);
      inputRef.current?.focus();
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

  const hasInput = inputText.trim().length > 0;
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
    if (!hasInput) {
      return "";
    }
    return filteredStyles
      .map((style) => `${style.name}:\n${style.transform(inputText)}`)
      .join("\n\n");
  }, [filteredStyles, hasInput, inputText]);

  const activeHeading = useMemo(() => {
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
    return found ? `${found.label} Styles` : "All Styles";
  }, [curatedStyles, curatedTitle, activeCategory, styleQuery]);

  const copyAllAriaLabel = `Copy All — copies ${filteredStyles.length} ${activeHeading.toLowerCase()}`;

  const handleInputChange = useCallback((nextRaw: string) => {
    const limited = enforceInputLimit(nextRaw, MAX_INPUT_LENGTH);
    setInputText(limited.value);
    setCharCount(limited.length);
    setWasTruncated(limited.wasTruncated);
  }, []);

  const handleCommitRecent = useCallback(() => {
    if (inputText.trim().length > 0) {
      recordRecentInput(inputText);
    }
  }, [inputText]);

  const handleSelectRecent = useCallback(
    (recentText: string) => {
      handleInputChange(recentText);
      inputRef.current?.focus();
    },
    [handleInputChange],
  );

  const handleClear = useCallback(() => {
    setInputText("");
    setCharCount(0);
    setWasTruncated(false);
  }, []);

  const handleSelectCategory = useCallback((categoryId: ActiveCategoryId) => {
    setActiveCategory(categoryId);
    setStyleQuery("");
    trackAnalyticsEvent("category_selected", { category: categoryId });
  }, []);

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

  const handleFontSizeChange = useCallback((nextSize: number) => {
    savePreviewFontSize(clampPreviewFontSize(nextSize));
  }, []);

  const handleViewModeChange = useCallback((nextMode: GeneratorViewMode) => {
    saveViewMode(nextMode);
  }, []);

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

  const handleNicknameCopied = useCallback(
    (message?: string) => {
      if (inputText.trim().length > 0) {
        recordRecentInput(inputText);
      }
      showCopyToast(message ?? "Copied ✓");
    },
    [inputText, showCopyToast],
  );

  const handleCopyAllResult = useCallback(
    (ok: boolean) => {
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
    },
    [
      inputText,
      showCopyToast,
      curatedStyles,
      toolPath,
      activeCategory,
      filteredStyles.length,
    ],
  );

  const handleCopyPlainResult = useCallback(
    (ok: boolean) => {
      if (ok) {
        showCopyToast("Plain text copied ✓");
      }
    },
    [showCopyToast],
  );

  const isFullCatalog = !curatedStyles;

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
        copyAllDisabled={!hasInput || filteredStyles.length === 0}
        copyAllAriaLabel={copyAllAriaLabel}
        recentInputs={recentInputs}
        onChange={handleInputChange}
        onCommitRecent={handleCommitRecent}
        onSelectRecent={handleSelectRecent}
        onClearRecentHistory={clearRecentInputs}
        onClear={handleClear}
        onCopyAllResult={handleCopyAllResult}
      />

      {/* Main Full-Width Tool Workspace */}
      <div className="mx-auto max-w-[1280px] space-y-5 px-3 pt-5 pb-10 sm:px-6 sm:pt-6 sm:pb-14">
        {!hasInput ? (
          /* Clean Empty-State Prompt (categories & results stay hidden until user types) */
          <section
            aria-label="Start generating fancy text"
            data-testid="empty-input-state"
            className="results-list-surface mx-auto flex max-w-2xl flex-col items-center justify-center rounded-2xl border border-[#0F0F14]/[0.08] bg-white px-6 py-12 text-center sm:px-10 sm:py-16"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F1FF] text-brand-primary">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </div>

            <h2 className="mt-4 font-heading text-lg font-bold tracking-tight text-text-main sm:text-xl">
              Type or paste your text above to generate fancy styles
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-text-secondary">
              Enter a name, bio line, or caption and watch{" "}
              {curatedStyles
                ? `${curatedStyles.length} curated Unicode styles`
                : `${TEXT_STYLES.length} Unicode font styles`}{" "}
              appear instantly as you type.
            </p>

            <p className="mt-5 text-xs font-medium text-text-secondary">
              100% private in your browser · Up to 1,000 characters · One-click
              copy
            </p>
          </section>
        ) : (
          <>
            {/* Top Nicknames 5-item shuffle showcase box */}
            {showTopNicknames ? (
              <TopNicknamesBox
                previewText={inputText}
                onCopied={handleNicknameCopied}
              />
            ) : null}

            {/* Mobile/Tablet Horizontally Scrollable Category Pills (< 1024px) */}
            {isFullCatalog ? (
              <MobileCategoryStrip
                activeCategory={activeCategory}
                categoryCounts={categoryCounts}
                favoriteCount={favoriteIds.length}
                onSelectCategory={handleSelectCategory}
              />
            ) : null}

            {/* Main Two-Column Desktop Workspace (Sticky Left Category Sidebar + Responsive Card Grid) */}
            <div
              id="results-anchor"
              className="flex w-full scroll-mt-36 items-start gap-6"
            >
              {isFullCatalog ? (
                <DesktopCategorySidebar
                  activeCategory={activeCategory}
                  categoryCounts={categoryCounts}
                  favoriteCount={favoriteIds.length}
                  onSelectCategory={handleSelectCategory}
                />
              ) : null}

              <section
                aria-label="Generated fancy text styles"
                data-testid="results-section"
                className="min-w-0 flex-1 space-y-4"
              >
                <ResultsToolbar
                  title={activeHeading}
                  count={filteredStyles.length}
                  styleQuery={styleQuery}
                  showStyleSearch={isFullCatalog}
                  showBackToAll={isFullCatalog && activeCategory === "favorites"}
                  onBackToAll={() => {
                    setActiveCategory("all");
                    setStyleQuery("");
                  }}
                  fontSize={fontSize}
                  viewMode={viewMode}
                  onStyleQueryChange={setStyleQuery}
                  onFontSizeChange={handleFontSizeChange}
                  onViewModeChange={handleViewModeChange}
                />

                <StyleList
                  key={`${curatedStyles ? toolPath : activeCategory}-${styleQuery}`}
                  styles={filteredStyles}
                  liveText={inputText}
                  viewMode={viewMode}
                  fontSize={fontSize}
                  favoriteSet={favoriteSet}
                  isFavoritesFilter={
                    activeCategory === "favorites" &&
                    styleQuery.trim().length === 0
                  }
                  hasSidebar={isFullCatalog}
                  onToggleFavorite={handleToggleFavorite}
                  onStyleCopied={handleStyleCopied}
                  onBrowseAllClick={
                    activeCategory !== "all" || styleQuery.trim().length > 0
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
                    Fancy Unicode text may not be accessible to screen readers.
                    For important information, use normal readable text.
                  </span>
                  <CopyButton
                    text={inputText}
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
          </>
        )}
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
