"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Layers,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { BackToTopButton } from "@/components/BackToTopButton";
import { BRAND_NAME } from "@/lib/site-config";
import {
  CompareStylesTray,
  MAX_COMPARE_STYLES,
} from "@/components/CompareStylesTray";
import { CopyButton } from "@/components/CopyButton";
import { CursiveControlRows } from "@/components/CursiveControlRows";
import {
  CursiveImageFonts,
  FANCY_IMAGE_FONTS,
} from "@/components/CursiveImageFonts";
import { FancyControlRows } from "@/components/FancyControlRows";
import { NameLimitChecker, getNameLimitPlatform, type NameLimitPlatformId } from "@/components/NameLimitChecker";
import { containsArabicScript } from "@/lib/urdu/urdu";
import Link from "next/link";
import {
  ResultsToolbar,
  type StyleSortOption,
} from "@/components/ResultsToolbar";
import { ShareStyleMenu } from "@/components/ShareStyleMenu";
import { StickyInputBar } from "@/components/StickyInputBar";
import {
  FULL_CATALOG_LAZY_RENDER_COUNT,
  INITIAL_LAZY_RENDER_COUNT,
  StyleList,
} from "@/components/StyleList";
import { SymbolsPickerPanel } from "@/components/SymbolsPickerPanel";
import { TextToolsPanel } from "@/components/TextToolsPanel";
import { WordStyleMixerPanel } from "@/components/WordStyleMixerPanel";
import { SelectedWordsPanel } from "@/components/SelectedWordsPanel";
import { trackAnalyticsEvent } from "@/lib/analytics/events";
import {
  GENERATED_STYLES_FILTER_PILLS,
  getStyleCategoryLabel,
} from "@/lib/constants/categories";
import { isSafeStyle } from "@/lib/unicode/compatibility";
import {
  countUnicodeCharacters,
  enforceInputLimit,
  MAX_INPUT_LENGTH,
} from "@/lib/unicode/limits";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { publishCurrentText } from "@/lib/utils/currentText";
import {
  getStyleById,
  styleMatchesCategory,
  TEXT_STYLES,
} from "@/lib/unicode/registry";
import {
  applyTextCaseTransform,
  type TextCaseTransformMode,
} from "@/lib/unicode/utilities";
import { cn } from "@/lib/utils/cn";
import {
  clampPreviewFontSize,
  clearRecentInputs,
  clearRecentlyCopiedStyles,
  getPreferencesSnapshot,
  getServerPreferencesSnapshot,
  recordRecentInput,
  recordRecentlyCopiedStyle,
  saveFavoriteStyleIds,
  savePreviewFontSize,
  saveViewMode,
  SELECT_FAVORITES_EVENT,
  SELECT_STYLE_SEARCH_EVENT,
  subscribePreferences,
  type GeneratorViewMode,
} from "@/lib/utils/preferences";
import {
  applyQuickDecorator,
  downloadStylesTextFile,
  QUICK_DECORATORS,
  shareStyleLink,
} from "@/lib/utils/share";
import {
  ALL_CURSIVE_DECORATIONS,
  applyCursiveCase,
  applyCursiveDecoration,
  applyCursiveDigits,
  type CursiveCaseMode,
  type CursiveDigitsMode,
} from "@/lib/cursive/cursiveOptions";
import type { StyleCategoryId, TextStyle } from "@/types/style";

type CategoryFilterId = StyleCategoryId | "favorites" | "recent" | "safe";

/** Hangul filler — the invisible "space" gaming names accept between words. */
const INVISIBLE_CHARACTER = "\u3164";

const RANDOM_EXAMPLES = [
  "Shadow King",
  "Aesthetic Girl",
  "Pro Gamer FF",
  "Dream Queen",
  "Silent Killer",
  "Cute Princess",
  "Dark Knight",
  "Hello World 2026",
] as const;

const QUICK_SAMPLE_PROMPTS = [
  { label: BRAND_NAME, value: BRAND_NAME },
  { label: "Aesthetic ✨", value: "Aesthetic ✨" },
  { label: "Pro Gamer", value: "Pro Gamer" },
  { label: "Hello World 2026", value: "Hello World 2026" },
] as const;

const EMPTY_STATE_SPECIMENS = [
  { label: "Bold Serif", preview: "𝐁𝐨𝐥𝐝", sample: BRAND_NAME },
  { label: "Cursive", preview: "𝒞𝓊𝓇𝓈𝒾𝓋ℯ", sample: "Aesthetic ✨" },
  { label: "Gothic", preview: "𝔊𝔬𝔱𝔥𝔦𝔠", sample: "Pro Gamer" },
  { label: "Bubble", preview: "Ⓑⓤⓑⓑⓛⓔ", sample: "Hello World 2026" },
  { label: "Small Text", preview: "Sᴍᴀʟʟ Cᴀᴘs", sample: BRAND_NAME },
  { label: "Symbols", preview: "꧁ 𝓦𝓲𝓷𝓰𝓼 ꧂", sample: "Pro Gamer" },
] as const;

interface FancyTextGeneratorProps {
  /** Optional curated list of style IDs from TEXT_STYLES for dedicated tool pages */
  styleIds?: readonly string[];
  /** Optional custom placeholder for dedicated tool pages */
  inputPlaceholder?: string;
  /** Heading title for dedicated tool pages in the toolbar */
  curatedTitle?: string;
  /** Canonical path of the current tool for privacy-safe tool_opened analytics */
  toolPath?: string;
  /** Prefilled demo text so styles are visible immediately on load */
  defaultInputText?: string;
  /** Short wide strip cards (2 per row) instead of tall grid cards */
  compactCards?: boolean;
  /** Controlled main input text (lifted state, e.g. synced platform preview) */
  inputText?: string;
  onInputTextChange?: (next: string) => void;
  /** Fired when a style card is clicked/copied (e.g. sync preview style) */
  onStyleCardClick?: (style: TextStyle) => void;
  /** Show Add Symbols/Text Tools/Mix Words/Decorate strip on curated pages too */
  showUtilityStrip?: boolean;
  /** Show style search in toolbar on curated pages too */
  showSearch?: boolean;
  /** Optional filter chips for curated pages (groups of style ids) */
  curatedFilterGroups?: readonly {
    id: string;
    label: string;
    styleIds: readonly string[];
  }[];
  /** Cards shown before Load More on curated pages (default 40) */
  initialVisibleCount?: number;
  /**
   * Cursive-page competitor options: global decoration picker (categories
   * of frames applied to every card), digits + letter-case selects, and a
   * per-card character count. Scoped so other pages are unchanged.
   */
  cursiveOptions?: boolean;
  /** Per-card X weighted count /280 (X page) */
  xWeightedCounts?: boolean;
  /** Free Fire visible-char budget: per-card badge + fits-only filter */
  ffBudget?: number;
  ffBudgetLabel?: string;
  /** App/game limit chosen in a parent shell (curated pages); supersedes ffBudget badge */
  appLimit?: number;
  /** Hide the sticky input when a parent renders one unified shared input */
  hideStickyInput?: boolean;
  /** Register Copy All payload getter + disabled state with a parent shell */
  onCopyAllRegister?: (getter: () => string, disabled: boolean) => void;
  /** Image Fonts (PNG) mode: same input row, font cards instead of styles */
  imageMode?: boolean;
  /** Recipe preset signal from parent shell: applies decoration + group */
  recipeSignal?: {
    decorationId: string;
    groupId: string;
    nonce: number;
  } | null;
  /**
   * Optional content rendered after the style-search toolbar and before
   * the style cards (mobile TRY/RECIPES chips live here so the search bar
   * comes first on small screens).
   */
  belowToolbarSlot?: ReactNode;
}

/**
 * Fancy Text Generator Studio.
 *
 * - Cohesive Maroon / Soft Pink / White generated styles experience.
 * - Full catalog offers curated category filters, Recently Copied filter,
 *   instant search by style name & category, real-data sorting (Popular / A–Z),
 *   Aa font-size slider, Grid (3/2/1) & List view toggle, and progressive Load More.
 * - Typing transforms every visible style instantaneously in the browser.
 */
export function FancyTextGenerator({
  styleIds,
  inputPlaceholder = "Type any name, word, or sentence…",
  curatedTitle = "Curated Styles",
  toolPath = "/",
  defaultInputText = "",
  compactCards = false,
  inputText: controlledInputText,
  onInputTextChange,
  onStyleCardClick,
  showUtilityStrip = false,
  showSearch = false,
  curatedFilterGroups,
  initialVisibleCount,
  cursiveOptions = false,
  xWeightedCounts = false,
  ffBudget,
  ffBudgetLabel,
  appLimit: externalAppLimit,
  hideStickyInput = false,
  onCopyAllRegister,
  imageMode = false,
  recipeSignal = null,
  belowToolbarSlot,
}: FancyTextGeneratorProps) {
  const [internalInputText, setInternalInputText] =
    useState<string>(defaultInputText);
  const inputText = controlledInputText ?? internalInputText;
  const setInputText = useCallback(
    (next: string) => {
      if (controlledInputText === undefined) {
        setInternalInputText(next);
      }
      onInputTextChange?.(next);
    },
    [controlledInputText, onInputTextChange],
  );
  // Stable ref so the one-time URL-param effect never re-runs on keystrokes
  const setInputTextRef = useRef(setInputText);
  useEffect(() => {
    setInputTextRef.current = setInputText;
  }, [setInputText]);
  // Derived from inputText so external changes (platform preview two-way
  // sync, URL params) keep the counter accurate.
  const charCount = enforceInputLimit(inputText, MAX_INPUT_LENGTH).length;
  const [wasTruncated, setWasTruncated] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<CategoryFilterId>("all");
  const [safeOnly, setSafeOnly] = useState<boolean>(false);
  const [appLimitId, setAppLimitId] = useState<NameLimitPlatformId>("no-limit");
  const appLimit = externalAppLimit ?? getNameLimitPlatform(appLimitId)?.limit;
  const [fitsOnly, setFitsOnly] = useState<boolean>(false);
  const [activeCuratedGroup, setActiveCuratedGroup] = useState<string>("all");
  const [styleQuery, setStyleQuery] = useState<string>("");
  const [sortMode, setSortMode] = useState<StyleSortOption>("popular");
  const [decoratorId, setDecoratorId] = useState<string>("none");
  const [decorationCategory, setDecorationCategory] =
    useState<string>("popular");
  const [digitsMode, setDigitsMode] = useState<CursiveDigitsMode>("plain");
  const [caseMode, setCaseMode] = useState<CursiveCaseMode>("keep");
  const [spotlightStyleId, setSpotlightStyleId] = useState<string | null>(null);
  const [spotlightSource, setSpotlightSource] = useState<"surprise" | "shared">(
    "surprise",
  );
  // Shared-link target style (?style=<id>) highlighted in the results list,
  // and the last style the user copied (Share button target fallback).
  const [sharedStyleId, setSharedStyleId] = useState<string | null>(null);
  const [lastSelectedStyleId, setLastSelectedStyleId] = useState<string | null>(
    null,
  );
  const [activeToolPanel, setActiveToolPanel] = useState<
    "symbols" | "text-tools" | "mixer" | "selected-words" | null
  >(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastKey, setToastKey] = useState<number>(0);

  const preferences = useSyncExternalStore(
    subscribePreferences,
    getPreferencesSnapshot,
    getServerPreferencesSnapshot,
  );
  const { favoriteIds, recentlyCopiedIds, recentInputs, fontSize, viewMode } =
    preferences;

  const setHydratedRef = useCallback((node: HTMLDivElement | null) => {
    node?.setAttribute("data-hydrated", "true");
  }, []);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Publish the live input to the shared current-text store so the header
  // Favorites drawer previews saved styles with the current text.
  useEffect(() => {
    publishCurrentText(inputText);
  }, [inputText]);

  // Fire privacy-safe tool_opened once when visiting a tool page (PRD Section 15.1)
  useEffect(() => {
    trackAnalyticsEvent("tool_opened", { tool_url: toolPath });
  }, [toolPath]);

  // Listen to Header Favorites icon, Header Search style selection, and cross-page URL params
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get("view");
    const textParam = params.get("text");
    const styleParam = params.get("style");
    const decorParam = params.get("decor");
    let frameId: number | null = null;
    if (
      viewParam === "favorites" ||
      (textParam && textParam.trim().length > 0) ||
      (styleParam && styleParam.trim().length > 0) ||
      (decorParam && decorParam.trim().length > 0)
    ) {
      frameId = requestAnimationFrame(() => {
        if (textParam && textParam.trim().length > 0) {
          const limited = enforceInputLimit(textParam, MAX_INPUT_LENGTH);
          setInputTextRef.current(limited.value);
          setWasTruncated(limited.wasTruncated);
        }
        if (
          decorParam &&
          (QUICK_DECORATORS.some((preset) => preset.id === decorParam) ||
            ALL_CURSIVE_DECORATIONS.some((preset) => preset.id === decorParam))
        ) {
          setDecoratorId(decorParam);
        }
        if (styleParam && getStyleById(styleParam)) {
          setSpotlightStyleId(styleParam);
          setSpotlightSource("shared");
          setSharedStyleId(styleParam);
          // Clear filters so the shared style is in the rendered list for
          // scroll/highlight (spotlight card still covers curated pages
          // whose subset does not include the shared style).
          setActiveCategory("all");
          setActiveCuratedGroup("all");
          setStyleQuery("");
          setSafeOnly(false);
        }
        if (viewParam === "favorites") {
          setActiveCategory("favorites");
          setStyleQuery("");
        }
      });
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
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
      window.removeEventListener(SELECT_FAVORITES_EVENT, handleSelectFavorites);
      window.removeEventListener(
        SELECT_STYLE_SEARCH_EVENT,
        handleSelectStyleSearch,
      );
    };
  }, []);

  // Recipe presets (cursive page): parent sends decoration + category.
  const recipeNonceRef = useRef<number>(0);
  useEffect(() => {
    if (!recipeSignal || recipeSignal.nonce === recipeNonceRef.current) return;
    recipeNonceRef.current = recipeSignal.nonce;
    setDecoratorId(recipeSignal.decorationId);
    setActiveCategory("all");
    setActiveCuratedGroup(recipeSignal.groupId);
    setSafeOnly(false);
  }, [recipeSignal]);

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
  // Cursive options: case applies to the raw input before style transforms;
  // digits + decoration apply to every card output (and copy payloads).
  const effectiveInputText = cursiveOptions
    ? applyCursiveCase(inputText, caseMode)
    : inputText;
  const applyDecoration = useCallback(
    (styledText: string, id: string) =>
      cursiveOptions
        ? applyCursiveDecoration(styledText, id)
        : applyQuickDecorator(styledText, id),
    [cursiveOptions],
  );
  const postProcessOutput = useCallback(
    (styledText: string) =>
      cursiveOptions ? applyCursiveDigits(styledText, digitsMode) : styledText,
    [cursiveOptions, digitsMode],
  );
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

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

  const recentlyCopiedStyles = useMemo(() => {
    const resolved: TextStyle[] = [];
    for (const id of recentlyCopiedIds) {
      const found = getStyleById(id);
      if (found) {
        resolved.push(found);
      }
    }
    return resolved;
  }, [recentlyCopiedIds]);

  const filteredStyles = useMemo(() => {
    let base: readonly TextStyle[];
    if (curatedStyles) {
      if (activeCategory === "favorites") {
        base = curatedStyles.filter((style) => favoriteSet.has(style.id));
      } else if (activeCategory === "recent") {
        const curatedIds = new Set(curatedStyles.map((style) => style.id));
        base = recentlyCopiedStyles.filter((style) => curatedIds.has(style.id));
      } else {
        const group = curatedFilterGroups?.find(
          (g) => g.id === activeCuratedGroup,
        );
        base =
          group && activeCuratedGroup !== "all"
            ? curatedStyles.filter((style) => group.styleIds.includes(style.id))
            : curatedStyles;
      }
    } else if (activeCategory === "favorites") {
      base = TEXT_STYLES.filter((style) => favoriteSet.has(style.id));
    } else if (activeCategory === "recent") {
      base = recentlyCopiedStyles;
    } else if (activeCategory === "safe") {
      base = TEXT_STYLES.filter(isSafeStyle);
    } else if (activeCategory === "all") {
      base = TEXT_STYLES;
    } else {
      base = TEXT_STYLES.filter((style) =>
        styleMatchesCategory(style, activeCategory),
      );
    }

    if (safeOnly && activeCategory !== "safe") {
      // Cursive safe set = bold-script based styles (its "safe" filter group);
      // generic safe mapping has no cursive styles.
      const safeGroup = cursiveOptions
        ? curatedFilterGroups?.find((g) => g.id === "safe")
        : undefined;
      base = safeGroup
        ? base.filter((style) => safeGroup.styleIds.includes(style.id))
        : base.filter(isSafeStyle);
    }

    if (ffBudget && fitsOnly) {
      base = base.filter(
        (style) =>
          countUnicodeCharacters(
            applyDecoration(
              postProcessOutput(style.transform(effectiveInputText)),
              decoratorId,
            ),
          ) <= ffBudget,
      );
    }

    const q = styleQuery.trim().toLowerCase();
    const matched =
      q.length === 0
        ? base
        : base.filter((style) => {
            const primaryLabel = getStyleCategoryLabel(style.category);
            const extraIds = style.categories?.join(" ") ?? "";
            const extraLabels =
              style.categories
                ?.map((catId) => getStyleCategoryLabel(catId))
                .join(" ") ?? "";
            const keywords = style.keywords?.join(" ") ?? "";
            return `${style.name} ${style.id} ${style.category} ${primaryLabel} ${extraIds} ${extraLabels} ${keywords} ${style.description}`
              .toLowerCase()
              .includes(q);
          });

    if (sortMode === "az") {
      return [...matched].sort((a, b) =>
        a.name.localeCompare(b.name, "en", { sensitivity: "base" }),
      );
    }

    return matched;
  }, [
    curatedStyles,
    curatedFilterGroups,
    activeCuratedGroup,
    activeCategory,
    favoriteSet,
    recentlyCopiedStyles,
    safeOnly,
    styleQuery,
    sortMode,
    cursiveOptions,
    ffBudget,
    fitsOnly,
    effectiveInputText,
    decoratorId,
    applyDecoration,
    postProcessOutput,
  ]);

  const getCopyAllPayload = useCallback(() => {
    if (!hasInput) {
      return "";
    }
    return filteredStyles
      .map(
        (style) =>
          `${style.name}:\n${applyDecoration(postProcessOutput(style.transform(effectiveInputText)), decoratorId)}`,
      )
      .join("\n\n");
  }, [
    filteredStyles,
    hasInput,
    effectiveInputText,
    decoratorId,
    applyDecoration,
    postProcessOutput,
  ]);

  useEffect(() => {
    onCopyAllRegister?.(
      getCopyAllPayload,
      !hasInput || filteredStyles.length === 0,
    );
  }, [onCopyAllRegister, getCopyAllPayload, hasInput, filteredStyles.length]);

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
    if (activeCategory === "recent") {
      return "Recently Copied";
    }
    if (activeCategory === "safe") {
      return "Safe Styles";
    }
    if (activeCategory !== "all") {
      const matched = GENERATED_STYLES_FILTER_PILLS.find(
        (pill) => pill.id === activeCategory,
      );
      if (matched) {
        return matched.label;
      }
    }
    return "Fancy Text Styles";
  }, [curatedStyles, curatedTitle, activeCategory, styleQuery]);

  const copyAllAriaLabel = `Copy All — copies ${filteredStyles.length} ${activeHeading.toLowerCase()}`;

  const handleInputChange = useCallback((nextRaw: string) => {
    const limited = enforceInputLimit(nextRaw, MAX_INPUT_LENGTH);
    setInputText(limited.value);
    setWasTruncated(limited.wasTruncated);
  }, [setInputText]);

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
    setWasTruncated(false);
  }, [setInputText]);

  const handlePaste = useCallback(async () => {
    try {
      const pasted = await navigator.clipboard.readText();
      if (pasted) {
        handleInputChange(pasted);
        showCopyToast("Pasted ✓");
      } else {
        showCopyToast("Clipboard is empty");
      }
    } catch {
      showCopyToast("Paste blocked — press Ctrl+V in the box");
    }
    inputRef.current?.focus();
  }, [handleInputChange, showCopyToast]);

  const handleRandomExample = useCallback(() => {
    const candidates = RANDOM_EXAMPLES.filter((item) => item !== inputText);
    const picked =
      candidates[Math.floor(Math.random() * candidates.length)] ??
      RANDOM_EXAMPLES[0];
    handleInputChange(picked);
    inputRef.current?.focus();
  }, [handleInputChange, inputText]);

  const handleCopyInvisible = useCallback(async () => {
    const result = await copyTextToClipboard(INVISIBLE_CHARACTER);
    showCopyToast(
      result.ok
        ? "Invisible space copied — paste it between name words ✓"
        : "Copy blocked in this browser",
    );
  }, [showCopyToast]);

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
      setLastSelectedStyleId(styleItem.id);
      recordRecentlyCopiedStyle(styleItem.id);
      if (inputText.trim().length > 0) {
        recordRecentInput(inputText);
      }
      showCopyToast("Copied ✓");
      onStyleCardClick?.(styleItem);
      trackAnalyticsEvent("style_copied", {
        style_id: styleItem.id,
        category: styleItem.category,
      });
    },
    [inputText, showCopyToast, onStyleCardClick],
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

  // Share button next to Copy All (Part B item 2): copies (or natively
  // shares on mobile) <toolPath>?text=...&style=<id> for the spotlight /
  // last copied / first shown style.
  const handleShare = useCallback(async () => {
    const styleId =
      spotlightStyleId ?? lastSelectedStyleId ?? filteredStyles[0]?.id;
    const result = await shareStyleLink({
      toolPath,
      inputText,
      styleId,
      decoratorId,
    });
    if (result === "copied") {
      showCopyToast("Share link copied ✓");
    } else if (result === "blocked") {
      showCopyToast("Copy blocked — copy URL manually");
    }
  }, [
    spotlightStyleId,
    lastSelectedStyleId,
    filteredStyles,
    toolPath,
    inputText,
    decoratorId,
    showCopyToast,
  ]);

  const handleShuffleStyle = useCallback(() => {
    if (filteredStyles.length === 0) {
      return;
    }
    const candidates =
      filteredStyles.length > 1
        ? filteredStyles.filter((item) => item.id !== spotlightStyleId)
        : filteredStyles;
    const randomIndex = Math.floor(Math.random() * candidates.length);
    const picked = candidates[randomIndex] ?? filteredStyles[0];
    if (picked) {
      setSpotlightStyleId(picked.id);
      setSpotlightSource("surprise");
    }
  }, [filteredStyles, spotlightStyleId]);

  const handleExportTxt = useCallback(() => {
    const payload = getCopyAllPayload();
    if (!payload) {
      return;
    }
    const ok = downloadStylesTextFile("lingojam-fancy-styles.txt", payload);
    if (ok) {
      showCopyToast("Downloaded .txt ✓");
    }
  }, [getCopyAllPayload, showCopyToast]);

  const handleToggleCompare = useCallback(
    (styleId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(styleId)) {
          return prev.filter((id) => id !== styleId);
        }
        if (prev.length >= MAX_COMPARE_STYLES) {
          return [...prev.slice(1), styleId];
        }
        return [...prev, styleId];
      });
    },
    [],
  );

  const handleInsertSymbol = useCallback(
    (symbol: string) => {
      const separator =
        inputText.length > 0 && !inputText.endsWith(" ") ? " " : "";
      handleInputChange(`${inputText}${separator}${symbol}`);
      inputRef.current?.focus();
    },
    [inputText, handleInputChange],
  );

  const handleTransformInput = useCallback(
    (mode: TextCaseTransformMode) => {
      const transformed = applyTextCaseTransform(inputText, mode);
      handleInputChange(transformed);
      showCopyToast(
        mode === "clean-fancy" ? "Converted to plain text ✓" : "Text updated ✓",
      );
      inputRef.current?.focus();
    },
    [inputText, handleInputChange, showCopyToast],
  );

  const compareSet = useMemo(() => new Set(compareIds), [compareIds]);
  const comparedStyles = useMemo(() => {
    const resolved: TextStyle[] = [];
    for (const id of compareIds) {
      const found = getStyleById(id);
      if (found) {
        resolved.push(found);
      }
    }
    return resolved;
  }, [compareIds]);

  const spotlightStyle = useMemo(
    () => (spotlightStyleId ? getStyleById(spotlightStyleId) ?? null : null),
    [spotlightStyleId],
  );

  const spotlightOutput = useMemo(() => {
    if (!spotlightStyle || !hasInput) {
      return "";
    }
    return applyDecoration(
      postProcessOutput(spotlightStyle.transform(effectiveInputText)),
      decoratorId,
    );
  }, [
    spotlightStyle,
    hasInput,
    effectiveInputText,
    decoratorId,
    applyDecoration,
    postProcessOutput,
  ]);

  const isFullCatalog = !curatedStyles;


  const emptyStateKind =
    styleQuery.trim().length > 0
      ? "search"
      : activeCategory === "favorites"
        ? "favorites"
        : activeCategory === "recent"
          ? "recent"
          : "search";

  return (
    <div id="generator" ref={setHydratedRef} className="w-full">
      {/* Sticky Live Input Bar (untouched input design) */}
      {hideStickyInput ? null : (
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
        onShare={() => void handleShare()}
        shareDisabled={!hasInput || filteredStyles.length === 0}
        onPaste={handlePaste}
        onRandomExample={handleRandomExample}
        onCopyInvisible={handleCopyInvisible}
        onPlainText={() => handleTransformInput("clean-fancy")}
        simplified={!curatedStyles}
        footer={
          <NameLimitChecker
            text={inputText}
            compact
            gameAppsOnly={!curatedStyles}
            value={appLimitId}
            onValueChange={setAppLimitId}
          />
        }
      />
      )}

      {imageMode ? (
        <CursiveImageFonts
          text={inputText}
          filePrefix="lingojam-fancy"
          ariaLabel="Fancy image fonts"
          fallbackText={BRAND_NAME}
          fonts={FANCY_IMAGE_FONTS}
          fontDir="fancy"
          genericFamily="sans-serif"
          note="Real fancy display fonts as images — download PNG for logos, posters, thumbnails and print. For Instagram/TikTok bios and gaming names use the Copy & Paste tab, because those need text, not pictures."
        />
      ) : (
      <>
      {/* Generated Styles Workspace */}
      <div className={cn("mx-auto max-w-[1200px] px-4 pb-12 sm:px-6 sm:pb-14", cursiveOptions ? "space-y-3 pt-3" : isFullCatalog ? "space-y-3 pt-3" : "space-y-5 pt-6 sm:pt-7")}>
        {!hasInput ? (
          /* Editorial Maroon/Blush Studio Empty-State Showcase */
          <section
            aria-label="Start generating fancy text"
            data-testid="empty-input-state"
            className="results-list-surface relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-border-subtle bg-bg-card px-5 py-9 text-center sm:px-10 sm:py-11"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#52001F] via-[#800F3A] to-[#D94678]"
            />

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-subtle text-brand-primary">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>

            <h2 className="font-display mt-4 text-xl font-bold tracking-[-0.015em] text-text-main sm:text-[26px]">
              Type above to unlock{" "}
              <span className="text-brand-primary">
                {curatedStyles
                  ? `${curatedTitle.toLowerCase()} styles`
                  : "fancy text styles"}
              </span>
            </h2>

            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
              Every style transforms instantaneously in your browser as you
              type, ready for one-click copy and saved favorites.
            </p>

            {/* Interactive Unicode Specimen Showcase Cards */}
            <div className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-2.5 sm:grid-cols-3">
              {EMPTY_STATE_SPECIMENS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleSelectRecent(item.sample)}
                  className="group flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-border-subtle bg-[#FFF8FB] px-3 py-3.5 transition-colors duration-150 hover:border-brand-primary/40 hover:bg-bg-subtle"
                >
                  <span className="font-unicode-preview text-base font-medium text-text-main transition-colors group-hover:text-brand-primary sm:text-lg">
                    {item.preview}
                  </span>
                  <span className="text-[11px] font-medium text-text-secondary">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Interactive 1-click quick-try sample phrase buttons */}
            <div className="mt-7 space-y-2.5">
              <p className="text-[11px] font-bold tracking-[0.08em] text-text-secondary uppercase">
                Or try a sample phrase
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {QUICK_SAMPLE_PROMPTS.map((sample) => (
                  <button
                    key={sample.value}
                    type="button"
                    data-testid={`quick-sample-${sample.value.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                    onClick={() => handleSelectRecent(sample.value)}
                    className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-border-subtle bg-bg-subtle/80 px-4 py-1.5 text-xs font-semibold text-brand-primary transition-colors hover:border-[#800F3A] hover:bg-[#800F3A] hover:text-white sm:text-sm"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-6 text-xs font-medium text-text-secondary">
              100% private in your browser · Up to 1,000 characters · Zero
              sign-up required
            </p>
          </section>
        ) : (
          <section
            id="results-anchor"
            aria-label="Generated fancy text styles"
            data-testid="results-section"
            className={cn("min-w-0 scroll-mt-36", isFullCatalog ? "space-y-3" : "space-y-4")}
          >
            {/* Simplified rows 2+3: category tabs + toolbar (full catalog) */}
            {isFullCatalog ? (
              <FancyControlRows
                allCount={TEXT_STYLES.length}
                activeCategory={activeCategory}
                onCategoryChange={setActiveCategory}
                safeOnly={safeOnly || activeCategory === "safe"}
                onSafeOnlyChange={(next) => {
                  if (activeCategory === "safe") {
                    setActiveCategory("all");
                    setSafeOnly(false);
                  } else {
                    setSafeOnly(next);
                  }
                }}
                favoritesCount={favoriteIds.length}
                recentCount={recentlyCopiedStyles.length}
                styleQuery={styleQuery}
                onStyleQueryChange={setStyleQuery}
                sortMode={sortMode}
                onSortModeChange={setSortMode}
                decoratorId={decoratorId}
                onDecoratorChange={setDecoratorId}
                activeToolPanel={activeToolPanel}
                onToggleToolPanel={(panel) =>
                  setActiveToolPanel((prev) => (prev === panel ? null : panel))
                }
                fontSize={fontSize}
                onFontSizeChange={handleFontSizeChange}
                onShuffleStyle={handleShuffleStyle}
                onExportTxt={handleExportTxt}
                exportDisabled={filteredStyles.length === 0}
                viewMode={viewMode}
                onViewModeChange={handleViewModeChange}
                showClearRecentCopied={
                  activeCategory === "recent" &&
                  recentlyCopiedStyles.length > 0
                }
                onClearRecentCopied={clearRecentlyCopiedStyles}
              />
            ) : null}

            {/* Curated toolbar in fancy design (category dropdown, no tabs row) */}
            {cursiveOptions && curatedStyles && curatedFilterGroups ? (
              <CursiveControlRows
                groups={curatedFilterGroups
                  .filter((group) => group.id !== "safe")
                  .map((group) => ({
                    id: group.id,
                    label: group.id === "all" ? "All" : group.label,
                    count:
                      group.id === "all"
                        ? curatedStyles.length
                        : curatedStyles.filter((style) =>
                            group.styleIds.includes(style.id),
                          ).length,
                  }))}
                safeCount={
                  curatedFilterGroups.find((group) => group.id === "safe")
                    ?.styleIds.length
                }
                allCount={curatedStyles.length}
                activeTab={
                  activeCategory === "favorites" || activeCategory === "recent"
                    ? activeCategory
                    : activeCuratedGroup
                }
                onTabChange={(id) => {
                  if (id === "favorites" || id === "recent") {
                    setActiveCategory(id);
                  } else {
                    setActiveCategory("all");
                    setActiveCuratedGroup(id);
                  }
                }}
                safeOnly={safeOnly}
                onSafeOnlyChange={setSafeOnly}
                favoritesCount={
                  curatedStyles.filter((style) => favoriteSet.has(style.id))
                    .length
                }
                recentCount={
                  recentlyCopiedStyles.filter((style) =>
                    curatedStyles.some((curated) => curated.id === style.id),
                  ).length
                }
                styleQuery={styleQuery}
                onStyleQueryChange={setStyleQuery}
                sortMode={sortMode}
                onSortModeChange={setSortMode}
                decoratorId={decoratorId}
                onDecoratorChange={setDecoratorId}
                decorationCategory={decorationCategory}
                onDecorationCategoryChange={setDecorationCategory}
                digitsMode={digitsMode}
                onDigitsModeChange={setDigitsMode}
                caseMode={caseMode}
                onCaseModeChange={setCaseMode}
                enclosedDigitModes={toolPath === "/bubble-text-generator"}
                tinyDigitModes={toolPath === "/small-text-generator" || toolPath === "/small-caps-generator"}
                activeToolPanel={activeToolPanel}
                onToggleToolPanel={(panel) =>
                  setActiveToolPanel((prev) => (prev === panel ? null : panel))
                }
                fontSize={fontSize}
                onFontSizeChange={handleFontSizeChange}
                onShuffleStyle={handleShuffleStyle}
                onExportTxt={handleExportTxt}
                exportDisabled={filteredStyles.length === 0}
                viewMode={viewMode}
                onViewModeChange={handleViewModeChange}
                showClearRecentCopied={
                  activeCategory === "recent" &&
                  recentlyCopiedStyles.length > 0
                }
                onClearRecentCopied={clearRecentlyCopiedStyles}
              />
            ) : null}

            {/* Curated filter chips + decorate strip: on mobile one sticky
                horizontal chip bar under the navbar while scrolling results
                (Part A item 11); desktop keeps the two stacked rows. */}
            {(curatedStyles && curatedFilterGroups && !cursiveOptions) ||
            (showUtilityStrip && !cursiveOptions) ? (
              <div
                data-sticky-filter-bar="true"
                className="tabs-scroll-hidden flex flex-col gap-4 max-sm:sticky max-sm:top-16 max-sm:z-30 max-sm:-mx-4 max-sm:flex-row max-sm:flex-nowrap max-sm:items-center max-sm:gap-1.5 max-sm:overflow-x-auto max-sm:bg-bg-main/95 max-sm:px-4 max-sm:py-2 max-sm:backdrop-blur-md"
              >
            {curatedStyles && curatedFilterGroups && !cursiveOptions ? (
              <div
                role="tablist"
                aria-label="Filter styles"
                data-testid="curated-filter-strip"
                className="tabs-scroll-hidden flex items-center gap-1.5 overflow-x-auto pb-1 max-sm:shrink-0 max-sm:overflow-x-visible max-sm:pb-0"
              >
                {curatedFilterGroups.map((group) => {
                  const isActive = activeCuratedGroup === group.id;
                  const count =
                    group.id === "all"
                      ? curatedStyles.length
                      : curatedStyles.filter((style) =>
                          group.styleIds.includes(style.id),
                        ).length;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`curated-pill-${group.id}`}
                      onClick={() => setActiveCuratedGroup(group.id)}
                      className={cn(
                        "inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-semibold whitespace-nowrap transition-all duration-150",
                        isActive
                          ? "border-transparent bg-[#800F3A] hover:bg-[#52001F] text-white shadow-[0_10px_20px_-10px_rgba(128,15,58,0.65)]"
                          : "border-border-subtle bg-bg-card text-text-main hover:-translate-y-px hover:border-brand-primary/50 hover:bg-bg-subtle hover:text-brand-primary",
                      )}
                    >
                      <span>{group.label}</span>
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums",
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-bg-subtle text-brand-primary",
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* Compact Utility Tools + Quick Decorate Wrapper Strip */}
            {showUtilityStrip && !cursiveOptions ? (
              <div
                data-testid="quick-decorate-strip"
                className="tabs-scroll-hidden flex items-center gap-1.5 overflow-x-auto pb-0.5 max-sm:shrink-0 max-sm:overflow-x-visible max-sm:pb-0"
              >
                <button
                  type="button"
                  aria-expanded={activeToolPanel === "symbols"}
                  data-testid="toggle-symbols-picker"
                  onClick={() =>
                    setActiveToolPanel((prev) =>
                      prev === "symbols" ? null : "symbols",
                    )
                  }
                  className={cn(
                    "inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:min-h-8",
                    activeToolPanel === "symbols"
                      ? "border-[#800F3A] bg-[#800F3A] text-white"
                      : "border-border-subtle bg-[#FFF8FB] text-brand-primary hover:border-brand-primary/50 hover:bg-bg-subtle",
                  )}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Add Symbols</span>
                </button>

                <button
                  type="button"
                  aria-expanded={activeToolPanel === "text-tools"}
                  data-testid="toggle-text-tools"
                  onClick={() =>
                    setActiveToolPanel((prev) =>
                      prev === "text-tools" ? null : "text-tools",
                    )
                  }
                  className={cn(
                    "inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:min-h-8",
                    activeToolPanel === "text-tools"
                      ? "border-[#800F3A] bg-[#800F3A] text-white"
                      : "border-border-subtle bg-[#FFF8FB] text-brand-primary hover:border-brand-primary/50 hover:bg-bg-subtle",
                  )}
                >
                  <SlidersHorizontal
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Text Tools</span>
                </button>

                <button
                  type="button"
                  aria-expanded={activeToolPanel === "mixer"}
                  data-testid="toggle-word-mixer"
                  onClick={() =>
                    setActiveToolPanel((prev) =>
                      prev === "mixer" ? null : "mixer",
                    )
                  }
                  className={cn(
                    "inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:min-h-8",
                    activeToolPanel === "mixer"
                      ? "border-[#800F3A] bg-[#800F3A] text-white"
                      : "border-border-subtle bg-[#FFF8FB] text-brand-primary hover:border-brand-primary/50 hover:bg-bg-subtle",
                  )}
                >
                  <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Mix Words</span>
                </button>

                <span
                  aria-hidden="true"
                  className="mx-1 h-4 w-px shrink-0 bg-border-subtle"
                />

{!cursiveOptions ? (
                <div
                  role="radiogroup"
                  aria-label="Wrap styles with quick symbols"
                  className="inline-flex shrink-0 items-center gap-1.5"
                >
                  <span className="inline-flex shrink-0 items-center gap-1 pr-0.5 text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
                    <Wand2
                      className="h-3.5 w-3.5 text-brand-primary"
                      aria-hidden="true"
                    />
                    <span>Decorate:</span>
                  </span>
                  {QUICK_DECORATORS.map((preset) => {
                    const isSelected = decoratorId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        data-testid={`decorate-pill-${preset.id}`}
                        onClick={() => setDecoratorId(preset.id)}
                        className={cn(
                          "inline-flex min-h-8 shrink-0 cursor-pointer items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors",
                          isSelected
                            ? "border-brand-primary bg-bg-subtle font-semibold text-brand-primary"
                            : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/40 hover:bg-bg-subtle/60 hover:text-brand-primary",
                        )}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                ) : null}
              </div>
            ) : null}
              </div>
            ) : null}

            {/* Active Optional Utility Panel (Symbols / Text Tools & Cleaner / Word Mixer) */}
            {activeToolPanel === "symbols" ? (
              <SymbolsPickerPanel
                onInsertSymbol={handleInsertSymbol}
                onFeedback={showCopyToast}
                onClose={() => setActiveToolPanel(null)}
              />
            ) : activeToolPanel === "text-tools" ? (
              <TextToolsPanel
                liveText={inputText}
                onTransformInput={handleTransformInput}
                onClose={() => setActiveToolPanel(null)}
              />
            ) : activeToolPanel === "selected-words" ? (
              <SelectedWordsPanel
                liveText={effectiveInputText}
                styles={curatedStyles ?? TEXT_STYLES}
                onCopied={() => showCopyToast("Selected-words text copied ✓")}
                onClose={() => setActiveToolPanel(null)}
              />
            ) : activeToolPanel === "mixer" ? (
              <WordStyleMixerPanel
                liveText={effectiveInputText}
                decoratorId={decoratorId}
                applyDecorator={applyDecoration}
                onCopied={() => showCopyToast("Mixed text copied ✓")}
                onClose={() => setActiveToolPanel(null)}
              />
            ) : null}

            {!isFullCatalog && !cursiveOptions ? (
            <ResultsToolbar
              title={activeHeading}
              count={filteredStyles.length}
              styleQuery={styleQuery}
              sortMode={sortMode}
              showStyleSearch={isFullCatalog || showSearch}
              showSort={true}
              showBackToAll={isFullCatalog && activeCategory !== "all"}
              onBackToAll={() => {
                setActiveCategory("all");
                setStyleQuery("");
              }}
              showClearRecentCopied={
                isFullCatalog &&
                activeCategory === "recent" &&
                recentlyCopiedStyles.length > 0
              }
              onClearRecentCopied={clearRecentlyCopiedStyles}
              onShuffleStyle={handleShuffleStyle}
              onExportTxt={handleExportTxt}
              fontSize={fontSize}
              viewMode={viewMode}
              onStyleQueryChange={setStyleQuery}
              onSortModeChange={setSortMode}
              onFontSizeChange={handleFontSizeChange}
              onViewModeChange={handleViewModeChange}
            />
            ) : null}

            {belowToolbarSlot}

            {/* Optional Surprise Pick / Shared Style Spotlight Card */}
            {spotlightStyle && spotlightOutput ? (
              <div
                data-testid="surprise-pick-card"
                className="flex flex-col gap-3 rounded-2xl border border-brand-primary/35 bg-[#FFF8FB] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-bg-subtle px-2.5 py-0.5 text-[11px] font-bold text-brand-primary">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {spotlightSource === "shared"
                          ? "Shared Style"
                          : "Surprise Pick"}
                      </span>
                    </span>
                    <span
                      data-testid="surprise-pick-name"
                      className="font-heading text-xs font-bold text-text-main"
                    >
                      {spotlightStyle.name}
                    </span>
                  </div>
                  <p
                    data-testid="surprise-pick-output"
                    style={{ fontSize: `${Math.max(fontSize, 20)}px` }}
                    className="font-unicode-preview break-words leading-snug font-medium text-text-main"
                  >
                    {spotlightOutput}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <CopyButton
                    text={spotlightOutput}
                    label="Copy"
                    copiedLabel="Copied!"
                    ariaLabel={`Copy ${spotlightStyle.name}`}
                    variant="primary"
                    size="sm"
                    onCopied={(ok) => {
                      if (ok) {
                        handleStyleCopied(spotlightStyle);
                      }
                    }}
                    testId="surprise-pick-copy"
                    className="rounded-xl font-semibold"
                  />
                  <ShareStyleMenu
                    styleId={spotlightStyle.id}
                    testIdPrefix="spotlight-"
                    styleName={spotlightStyle.name}
                    styledOutput={spotlightOutput}
                    rawInput={inputText}
                    toolPath={toolPath}
                    decoratorId={decoratorId}
                    onShareFeedback={showCopyToast}
                  />
                  <button
                    type="button"
                    onClick={handleShuffleStyle}
                    aria-label="Pick another random style"
                    data-testid="surprise-pick-another"
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
                  >
                    <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Another</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpotlightStyleId(null)}
                    aria-label="Dismiss spotlight style"
                    data-testid="surprise-pick-close"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}

            {/* Side-by-Side Style Comparison Tray (appears only when 1–3 styles are pinned) */}
            <CompareStylesTray
              styles={comparedStyles}
              liveText={effectiveInputText}
              toolPath={toolPath}
              decoratorId={decoratorId}
              applyDecorator={applyDecoration}
              postProcessOutput={postProcessOutput}
              fontSize={fontSize}
              onRemove={handleToggleCompare}
              onClearAll={() => setCompareIds([])}
              onStyleCopied={handleStyleCopied}
              onShareFeedback={showCopyToast}
            />

            {ffBudget ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="ff-fits-only-toggle"
                  aria-pressed={fitsOnly}
                  onClick={() => setFitsOnly((prev) => !prev)}
                  className={
                    fitsOnly
                      ? "inline-flex min-h-9 cursor-pointer items-center rounded-full border border-transparent bg-[#800F3A] hover:bg-[#52001F] px-3.5 text-xs font-bold text-white shadow"
                      : "inline-flex min-h-9 cursor-pointer items-center rounded-full border border-border-subtle bg-bg-card px-3.5 text-xs font-bold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
                  }
                >
                  ✓ Fits {ffBudget} only
                </button>
                <span data-testid="ff-fits-count" className="text-xs text-text-secondary tabular-nums">
                  {filteredStyles.length} styles shown · visible-char budget, UTF-16 shown per card
                </span>
              </div>
            ) : null}

            {hasInput && containsArabicScript(inputText) ? (
              <p data-testid="urdu-styles-notice" role="note" className="rounded-2xl border border-border-subtle bg-bg-card px-4 py-3 text-sm text-text-secondary">
                These styles support English letters, so Urdu/Arabic letters
                stay unchanged. For Urdu/Arabic text, use the{" "}
                <Link href="/urdu-stylish-text" className="font-semibold text-brand-primary underline underline-offset-4">
                  Urdu Stylish Text tool
                </Link>
                .
              </p>
            ) : null}

            <StyleList
              key={`${toolPath}-${activeCategory}-${activeCuratedGroup}-${styleQuery}-${sortMode}-${safeOnly}-${fitsOnly}`}
              styles={filteredStyles}
              liveText={effectiveInputText}
              toolPath={toolPath}
              decoratorId={decoratorId}
              applyDecorator={applyDecoration}
              postProcessOutput={postProcessOutput}
              showCharCount
              xWeightedCount={xWeightedCounts}
              ffBudget={ffBudget}
              ffBudgetLabel={ffBudgetLabel}
              appLimit={appLimit}
              viewMode={viewMode}
              fontSize={fontSize}
              favoriteSet={favoriteSet}
              compareSet={compareSet}
              emptyStateKind={emptyStateKind}
              highlightStyleId={sharedStyleId}
              compactCards={compactCards}
              initialVisibleCount={
                isFullCatalog
                  ? FULL_CATALOG_LAZY_RENDER_COUNT
                  : (initialVisibleCount ?? INITIAL_LAZY_RENDER_COUNT)
              }
              onToggleFavorite={handleToggleFavorite}
              onToggleCompare={handleToggleCompare}
              onStyleCopied={handleStyleCopied}
              onShareFeedback={showCopyToast}
              onBrowseAllClick={
                activeCategory !== "all" || styleQuery.trim().length > 0
                  ? () => {
                      setActiveCategory("all");
                      setActiveCuratedGroup("all");
                      setStyleQuery("");
                    }
                  : undefined
              }
            />

            {/* Compact muted one-line accessibility notice under results */}
            <p
              data-testid="accessibility-warning"
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 pt-2 text-center text-xs leading-relaxed text-text-secondary"
            >
              <span>
                Fancy Unicode text may not be accessible to screen readers. For
                important information, use normal readable text.
              </span>
            </p>
          </section>
        )}
      </div>
      </>
      )}

      {/* Bottom-center "Copied ✓" floating toast */}
      {toastMessage ? (
        <div
          key={toastKey}
          role="status"
          aria-live="polite"
          data-testid="copy-toast"
          data-floating-toast="true"
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex items-center gap-2 rounded-full bg-[#52001F] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-[#F294B4]"
          />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      {/* Floating Back-to-Top button bottom-right (appears after scroll) */}
      <BackToTopButton />
    </div>
  );
}
