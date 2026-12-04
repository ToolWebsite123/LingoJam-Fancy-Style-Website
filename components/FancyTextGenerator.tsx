"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CategoryTabs } from "@/components/CategoryTabs";
import { CopyButton } from "@/components/CopyButton";
import { GeneratorInput } from "@/components/GeneratorInput";
import { StyleList, type RenderedStyleItem } from "@/components/StyleList";
import {
  getInputLengthBucket,
  trackAnalyticsEvent,
} from "@/lib/analytics/events";
import { STYLE_CATEGORIES } from "@/lib/constants/categories";
import { enforceInputLimit, MAX_INPUT_LENGTH } from "@/lib/unicode/limits";
import {
  getCategoryCounts,
  getStyleById,
  getStylesByCategory,
} from "@/lib/unicode/registry";
import type { StyleCategoryId, TextStyle } from "@/types/style";

interface FancyTextGeneratorProps {
  /** Optional curated list of style IDs from TEXT_STYLES for dedicated tool pages */
  styleIds?: readonly string[];
  /** Show category tabs (true on homepage; false on focused single-style tool pages) */
  showCategoryTabs?: boolean;
  /** Optional custom placeholder for dedicated tool pages */
  inputPlaceholder?: string;
  /** Canonical path of the current tool for privacy-safe tool_opened analytics */
  toolPath?: string;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * PRD v1.5 Sections 3.2, 3.3, 5.3 & 15 — Premium Generate-on-Click Studio.
 * - Command-bar input card with soft layered elevation.
 * - Frosted-glass sticky bar + pill category tabs with overflow fade edges.
 * - Single rounded container of hairline-divided rows (15 Popular first + Show all N).
 * - Bottom-center "Copied ✓" floating toast on copy.
 */
export function FancyTextGenerator({
  styleIds,
  showCategoryTabs = true,
  inputPlaceholder,
  toolPath = "/",
}: FancyTextGeneratorProps) {
  const [inputText, setInputText] = useState<string>("");
  const [charCount, setCharCount] = useState<number>(0);
  const [wasTruncated, setWasTruncated] = useState<boolean>(false);
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [generationCycle, setGenerationCycle] = useState<number>(0);
  const [activeCategory, setActiveCategory] = useState<StyleCategoryId>("all");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastKey, setToastKey] = useState<number>(0);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const inputSectionRef = useRef<HTMLDivElement | null>(null);
  const resultsSectionRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fire privacy-safe tool_opened once when visiting a tool page (PRD Section 15.1)
  useEffect(() => {
    trackAnalyticsEvent("tool_opened", { tool_url: toolPath });
  }, [toolPath]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  function showCopyToast(message = "Copied ✓") {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    setToastKey((prev) => prev + 1);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 1800);
  }

  const canGenerate = inputText.trim().length > 0;
  const hasGeneratedResults = generatedText !== null;
  const hasUnappliedChanges =
    generatedText !== null && inputText !== generatedText;

  const categoryCounts = useMemo(() => getCategoryCounts(), []);
  const activeCategoryMeta = useMemo(
    () =>
      STYLE_CATEGORIES.find((cat) => cat.id === activeCategory) ??
      STYLE_CATEGORIES[0],
    [activeCategory],
  );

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
    if (curatedStyles) {
      return curatedStyles;
    }
    return getStylesByCategory(activeCategory);
  }, [curatedStyles, activeCategory]);

  const renderedItems: RenderedStyleItem[] = useMemo(() => {
    if (generatedText === null) {
      return [];
    }
    return filteredStyles.map((style) => ({
      style,
      output: style.transform(generatedText),
    }));
  }, [filteredStyles, generatedText]);

  const copyAllPayload = useMemo(() => {
    return renderedItems
      .map(({ style, output }) => `${style.name}:\n${output}`)
      .join("\n\n");
  }, [renderedItems]);

  const copyAllScopeLabel = curatedStyles
    ? `Copy All — copies all ${renderedItems.length} styles on this page`
    : activeCategory === "all"
      ? `Copy All — copies all ${renderedItems.length} styles`
      : `Copy All — copies ${renderedItems.length} ${activeCategoryMeta?.label ?? activeCategory} styles`;

  function scrollToElement(element: HTMLElement | null) {
    if (!element) {
      return;
    }
    element.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }

  function handleInputChange(nextRaw: string) {
    const limited = enforceInputLimit(nextRaw, MAX_INPUT_LENGTH);
    setInputText(limited.value);
    setCharCount(limited.length);
    setWasTruncated(limited.wasTruncated);
  }

  function handleGenerate(trigger: "button" | "enter") {
    if (inputText.trim().length === 0) {
      return;
    }

    setGeneratedText(inputText);
    setGenerationCycle((prev) => prev + 1);

    // PRD Section 15 — Fire privacy-safe event (NEVER includes user text)
    trackAnalyticsEvent("generate_clicked", {
      trigger,
      tool_url: toolPath,
      input_length_bucket: getInputLengthBucket(charCount),
    });

    requestAnimationFrame(() => {
      scrollToElement(resultsSectionRef.current);
    });
  }

  function handleClear() {
    setInputText("");
    setCharCount(0);
    setWasTruncated(false);
    setGeneratedText(null);
    setActiveCategory("all");
  }

  function handleEditClick() {
    scrollToElement(inputSectionRef.current);
    inputRef.current?.focus();
  }

  function handleSelectCategory(categoryId: StyleCategoryId) {
    setActiveCategory(categoryId);
    trackAnalyticsEvent("category_selected", { category: categoryId });
  }

  function handleStyleCopied(styleItem: TextStyle) {
    showCopyToast("Copied ✓");
    trackAnalyticsEvent("style_copied", {
      style_id: styleItem.id,
      category: styleItem.category,
    });
  }

  function handleCopyAllResult(ok: boolean) {
    if (ok) {
      showCopyToast("Copied all ✓");
      trackAnalyticsEvent("copy_all_used", {
        category: curatedStyles ? toolPath : activeCategory,
        style_count: renderedItems.length,
      });
    }
  }

  function handleCopyPlainResult(ok: boolean) {
    if (ok) {
      showCopyToast("Plain text copied ✓");
    }
  }

  const compactGeneratedPreview = generatedText
    ? generatedText.replace(/\s+/g, " ").trim()
    : "";

  return (
    <div id="generator" className="w-full space-y-10">
      {/* Command Bar centered input (~740px) */}
      <div ref={inputSectionRef} className="mx-auto max-w-[740px] scroll-mt-24">
        <GeneratorInput
          inputRef={inputRef}
          value={inputText}
          characterCount={charCount}
          wasTruncated={wasTruncated}
          canGenerate={canGenerate}
          hasGeneratedResults={hasGeneratedResults}
          hasUnappliedChanges={hasUnappliedChanges}
          placeholder={inputPlaceholder}
          onChange={handleInputChange}
          onGenerate={handleGenerate}
          onClear={handleClear}
        />
      </div>

      {/* Results section — ONLY mounted after Generate */}
      {generatedText !== null ? (
        <section
          ref={resultsSectionRef}
          aria-label="Generated fancy text styles"
          data-testid="results-section"
          className="mx-auto max-w-[820px] scroll-mt-20 space-y-4"
        >
          {/* Frosted glass sticky compact bar: shortened input text + Edit + Copy All */}
          <div
            data-testid="sticky-results-bar"
            className="sticky top-[4.5rem] z-30 flex items-center justify-between gap-3 rounded-2xl border border-border-subtle/80 bg-white/80 px-4 py-2 backdrop-blur-md sm:px-5"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                data-testid="generated-text-preview"
                title={compactGeneratedPreview}
                className="min-w-0 truncate text-sm font-medium text-text-main"
              >
                {compactGeneratedPreview}
              </span>
              <button
                type="button"
                onClick={handleEditClick}
                data-testid="edit-input-button"
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-xl px-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-main sm:text-sm"
              >
                Edit
              </button>
            </div>

            <CopyButton
              text={copyAllPayload}
              label="Copy All"
              copiedLabel="Copied ✓"
              ariaLabel={copyAllScopeLabel}
              variant="outline"
              size="sm"
              onCopied={handleCopyAllResult}
              testId="copy-all-button"
            />
          </div>

          {/* Pill category tabs with hidden scrollbar & fade edges (main generator) */}
          {showCategoryTabs && !curatedStyles ? (
            <CategoryTabs
              activeCategory={activeCategory}
              counts={categoryCounts}
              onSelectCategory={handleSelectCategory}
            />
          ) : null}

          {/* Single rounded container of hairline-divided style rows */}
          <StyleList
            key={`${curatedStyles ? toolPath : activeCategory}-${generationCycle}`}
            items={renderedItems}
            isTabPanel={showCategoryTabs && !curatedStyles}
            labelledById={
              showCategoryTabs && !curatedStyles
                ? `category-tab-${activeCategory}`
                : "hero-heading"
            }
            onStyleCopied={handleStyleCopied}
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
            <CopyButton
              text={generatedText}
              label="Copy plain text"
              copiedLabel="Plain text copied ✓"
              ariaLabel="Copy plain text to clipboard"
              variant="link"
              onCopied={handleCopyPlainResult}
              testId="copy-plain-text-button"
            />
          </p>
        </section>
      ) : null}

      {/* Sleek bottom-center "Copied ✓" floating toast */}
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
    </div>
  );
}
