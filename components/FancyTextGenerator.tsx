"use client";

import { useMemo, useRef, useState } from "react";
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
  getStylesByCategory,
} from "@/lib/unicode/registry";
import type { StyleCategoryId, TextStyle } from "@/types/style";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * PRD v1.4 Sections 3.2, 3.3, 5.3 & 15 — Generate-on-Click Studio with
 * 2-Per-Line Animated Stylish Boxes & Scroll-Triggered Progressive Reveal.
 *
 * Behavior:
 * 1. On initial load, displays only the clean input area (NO style boxes).
 * 2. Clicking Generate or pressing Enter (Shift+Enter inserts newline) runs
 *    transformations in the browser, fires privacy-safe `generate_clicked`, and
 *    smoothly scrolls to the 2-column stylish box results.
 * 3. Scrolling smoothly animates boxes in and progressively loads more batches.
 * 4. Editing text after generating shows "Text changed — press Generate to update"
 *    while preserving existing results until Generate is pressed again.
 * 5. Clear resets both input text and generated results back to the empty state.
 */
export function FancyTextGenerator() {
  const [inputText, setInputText] = useState<string>("");
  const [charCount, setCharCount] = useState<number>(0);
  const [wasTruncated, setWasTruncated] = useState<boolean>(false);
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [generationCycle, setGenerationCycle] = useState<number>(0);
  const [activeCategory, setActiveCategory] = useState<StyleCategoryId>("all");

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const inputSectionRef = useRef<HTMLDivElement | null>(null);
  const resultsSectionRef = useRef<HTMLElement | null>(null);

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

  const filteredStyles = useMemo(
    () => getStylesByCategory(activeCategory),
    [activeCategory],
  );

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

  const copyAllScopeLabel =
    activeCategory === "all"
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

    // PRD v1.4 Section 15 — Fire privacy-safe event (NEVER includes user text)
    trackAnalyticsEvent("generate_clicked", {
      trigger,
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
    trackAnalyticsEvent("style_copied", {
      style_id: styleItem.id,
      category: styleItem.category,
    });
  }

  function handleCopyAllResult(ok: boolean) {
    if (ok) {
      trackAnalyticsEvent("copy_all_used", {
        category: activeCategory,
        style_count: renderedItems.length,
      });
    }
  }

  const compactGeneratedPreview = generatedText
    ? generatedText.replace(/\s+/g, " ").trim()
    : "";

  return (
    <div id="generator" className="w-full space-y-10">
      {/* Focused centered input card (~760px) */}
      <div ref={inputSectionRef} className="mx-auto max-w-[760px] scroll-mt-24">
        <GeneratorInput
          inputRef={inputRef}
          value={inputText}
          characterCount={charCount}
          wasTruncated={wasTruncated}
          canGenerate={canGenerate}
          hasGeneratedResults={hasGeneratedResults}
          hasUnappliedChanges={hasUnappliedChanges}
          onChange={handleInputChange}
          onGenerate={handleGenerate}
          onClear={handleClear}
        />
      </div>

      {/* Results section — ONLY mounted after Generate, 2 stylish animated boxes per row */}
      {generatedText !== null ? (
        <section
          ref={resultsSectionRef}
          aria-label="Generated fancy text styles"
          data-testid="results-section"
          className="mx-auto max-w-[1000px] scroll-mt-20 space-y-5"
        >
          {/* Sticky compact bar: shortened input text + Edit + Copy All */}
          <div
            data-testid="sticky-results-bar"
            className="sticky top-16 z-30 flex items-center justify-between gap-3 border-b border-border-subtle bg-bg-main/95 py-3 backdrop-blur-sm"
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
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg px-2.5 text-xs font-medium text-text-secondary transition-colors hover:text-brand-primary-soft sm:text-sm"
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

          {/* Horizontal scrollable category tabs */}
          <CategoryTabs
            activeCategory={activeCategory}
            counts={categoryCounts}
            onSelectCategory={handleSelectCategory}
          />

          {/* 2-per-line stylish animated boxes revealed & loaded on scroll */}
          <StyleList
            key={`${activeCategory}-${generationCycle}`}
            items={renderedItems}
            labelledById={`category-tab-${activeCategory}`}
            onStyleCopied={handleStyleCopied}
          />

          {/* PRD Section 5.3 — Compact muted one-line accessibility notice under results */}
          <p
            data-testid="accessibility-warning"
            className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 text-xs leading-relaxed text-text-secondary"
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
              testId="copy-plain-text-button"
            />
          </p>
        </section>
      ) : null}
    </div>
  );
}
