"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { CategoryTabs } from "@/components/CategoryTabs";
import { CopyButton } from "@/components/CopyButton";
import { GeneratorInput } from "@/components/GeneratorInput";
import { StyleGrid, type RenderedStyleItem } from "@/components/StyleGrid";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { STYLE_CATEGORIES } from "@/lib/constants/categories";
import { enforceInputLimit, MAX_INPUT_LENGTH } from "@/lib/unicode/limits";
import {
  getCategoryCounts,
  getStylesByCategory,
} from "@/lib/unicode/registry";
import type { StyleCategoryId } from "@/types/style";

/**
 * PRD Section 3.2, 3.3, 3.4 & 4.4 — Main Two-Column Fancy Text Generator Studio.
 *
 * Strictly adheres to MVP scope:
 * - Instant client-side transformations (zero server calls).
 * - 1,000-character grapheme-safe input limit.
 * - Category filtering with live counts from the central style registry.
 * - Individual copy + transparent Copy All (states active filter & count).
 * - Accessibility warning + plain-text copy.
 * - NO favorites, NO history, NO style search in MVP (Phase 3).
 */
export function FancyTextGenerator() {
  const [inputText, setInputText] = useState<string>("");
  const [charCount, setCharCount] = useState<number>(0);
  const [wasTruncated, setWasTruncated] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<StyleCategoryId>("all");
  const [exampleIndex, setExampleIndex] = useState<number>(0);

  // Keeps typing silky smooth even at 1,000 characters while remaining immediate
  const deferredInput = useDeferredValue(inputText);
  const isPreviewMode = deferredInput.trim().length === 0;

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
    return filteredStyles.map((style) => ({
      style,
      output: isPreviewMode ? style.example : style.transform(deferredInput),
    }));
  }, [filteredStyles, deferredInput, isPreviewMode]);

  const copyAllPayload = useMemo(() => {
    return renderedItems
      .map(({ style, output }) => `${style.name}:\n${output}`)
      .join("\n\n");
  }, [renderedItems]);

  const copyAllLabel =
    activeCategory === "all"
      ? `Copy All (${renderedItems.length})`
      : `Copy ${activeCategoryMeta?.label ?? "Category"} (${renderedItems.length})`;

  const copyAllDescription =
    activeCategory === "all"
      ? `Copies all ${renderedItems.length} generated styles${isPreviewMode ? " (sample previews)" : ""}`
      : `Copies the ${renderedItems.length} styles in ${activeCategoryMeta?.label ?? activeCategory}${isPreviewMode ? " (sample previews)" : ""}`;

  function handleInputChange(nextRaw: string) {
    const limited = enforceInputLimit(nextRaw, MAX_INPUT_LENGTH);
    setInputText(limited.value);
    setCharCount(limited.length);
    setWasTruncated(limited.wasTruncated);
  }

  function handleClear() {
    setInputText("");
    setCharCount(0);
    setWasTruncated(false);
  }

  function handleUseExample() {
    const sample =
      BRAND_CONFIG.sampleTexts[exampleIndex % BRAND_CONFIG.sampleTexts.length] ??
      "Create stylish text!";
    setExampleIndex((prev) => (prev + 1) % BRAND_CONFIG.sampleTexts.length);
    handleInputChange(sample);
  }

  return (
    <div
      id="generator"
      className="grid items-start gap-6 lg:grid-cols-[minmax(320px,410px)_minmax(0,1fr)] lg:gap-8"
    >
      {/* Left column: Sticky input studio on desktop */}
      <div className="lg:sticky lg:top-22">
        <GeneratorInput
          value={inputText}
          characterCount={charCount}
          wasTruncated={wasTruncated}
          onChange={handleInputChange}
          onClear={handleClear}
          onUseExample={handleUseExample}
        />
      </div>

      {/* Right column: Category filter tabs + Copy All + Style Cards */}
      <section
        aria-label="Generated fancy text styles"
        className="min-w-0 space-y-5"
      >
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary/75 p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-bold text-text-main">
                {activeCategoryMeta?.label ?? "All Styles"}
              </h2>
              <p
                data-testid="copy-all-scope-hint"
                className="mt-0.5 text-xs text-text-secondary"
              >
                {copyAllDescription}.
              </p>
            </div>

            <CopyButton
              text={copyAllPayload}
              label={copyAllLabel}
              copiedLabel="All Copied"
              ariaLabel={copyAllDescription}
              variant="secondary"
              size="md"
              testId="copy-all-button"
            />
          </div>

          <CategoryTabs
            activeCategory={activeCategory}
            counts={categoryCounts}
            onSelectCategory={setActiveCategory}
          />
        </div>

        {isPreviewMode ? (
          <div
            data-testid="empty-preview-banner"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-primary/30 bg-brand-primary/10 px-4 py-3 text-xs text-slate-200 sm:text-sm"
          >
            <span>
              Showing live sample previews below. Type your own text on the left
              to transform every style instantly.
            </span>
            <button
              type="button"
              onClick={handleUseExample}
              className="shrink-0 cursor-pointer rounded-lg border border-brand-primary/60 bg-bg-card px-3 py-1.5 text-xs font-medium text-text-main transition-colors hover:bg-brand-primary-strong hover:text-white"
            >
              Try Sample Text
            </button>
          </div>
        ) : null}

        <StyleGrid
          key={activeCategory}
          items={renderedItems}
          isPreviewMode={isPreviewMode}
        />
      </section>
    </div>
  );
}
