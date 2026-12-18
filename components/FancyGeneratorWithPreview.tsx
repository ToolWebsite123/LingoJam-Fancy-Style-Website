"use client";

import { useState } from "react";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import {
  GeneratorModeTabs,
  type GeneratorMode,
} from "@/components/GeneratorModeTabs";
import { cn } from "@/lib/utils/cn";
import { BRAND_NAME } from "@/lib/site-config";

const FANCY_PRESETS = [
  "Shadow King",
  "Aesthetic",
  "Hello World",
  "Gaming Name",
  "Bio Text",
  "Est. 2026",
] as const;

interface FancyGeneratorWithPreviewProps {
  /** Curated style ids for dedicated tool pages (omit = full catalog) */
  styleIds?: readonly string[];
  toolPath?: string;
  defaultInputText?: string;
  inputPlaceholder?: string;
  curatedTitle?: string;
  initialPreviewStyleId?: string;
  showUtilityStrip?: boolean;
  showSearch?: boolean;
  curatedFilterGroups?: readonly {
    id: string;
    label: string;
    styleIds: readonly string[];
  }[];
  initialVisibleCount?: number;
  /** Show Copy & Paste | Image Fonts (PNG) tabs (fancy page) */
  withImageFonts?: boolean;
}

/**
 * Generator composition with lifted state. Used by the fancy page
 * (full catalog) and fancy-standard tool pages (curated style list).
 * Stylish design cards only — no builder/preview panels (Max, 18 Dec 2026).
 */
export function FancyGeneratorWithPreview({
  styleIds,
  toolPath = "/fancy-text-generator",
  defaultInputText = BRAND_NAME,
  inputPlaceholder,
  curatedTitle,
  initialPreviewStyleId = "bold-sans",
  showUtilityStrip = false,
  showSearch = false,
  curatedFilterGroups,
  initialVisibleCount,
  withImageFonts = false,
}: FancyGeneratorWithPreviewProps = {}) {
  const [mode, setMode] = useState<GeneratorMode>("copy");
  const [inputText, setInputText] = useState<string>(defaultInputText);
  // initialPreviewStyleId kept for API compatibility; preview panel removed.
  void initialPreviewStyleId;

  // TRY presets: desktop/tablet above the mode tabs (original order);
  // mobile copy renders below the style-search toolbar via
  // belowToolbarSlot so search comes before the chips.
  const renderTryPresets = (suffix: string) => (
          <div
            className="tabs-scroll-hidden -mx-1 flex items-center gap-1 overflow-x-auto px-1 py-0.5 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:py-0"
            aria-label="Example phrases"
          >
            <span className="shrink-0 text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Try:
            </span>
            {FANCY_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                data-testid={`fancy-preset-${preset.toLowerCase().replace(/[^a-z0-9]+/g, "-")}${suffix}`}
                onClick={() => setInputText(preset)}
                className={cn(
                  "inline-flex h-8 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-2.5 text-[13px] leading-none font-semibold transition-colors duration-150",
                  inputText === preset
                    ? "border-transparent bg-[#800F3A] hover:bg-[#52001F] text-white shadow"
                    : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
                )}
              >
                {preset}
              </button>
            ))}
          </div>
  );

  return (
    <>
      {withImageFonts ? (
        <div className="mx-auto max-w-[1200px] px-4 pt-5 sm:px-6">
          {/* TRY presets (same row as curated pages) above the mode tabs */}
          <div className="hidden sm:block">{renderTryPresets("")}</div>
          <div className="sm:mt-3">
          <GeneratorModeTabs
            mode={mode}
            onModeChange={setMode}
            testIdPrefix="fancy"
            ariaLabel="Fancy text generator mode"
          />
          </div>
        </div>
      ) : null}
      <FancyTextGenerator
        styleIds={styleIds}
        toolPath={toolPath}
        defaultInputText={defaultInputText}
        inputPlaceholder={inputPlaceholder}
        curatedTitle={curatedTitle}
        compactCards
        showUtilityStrip={showUtilityStrip}
        showSearch={showSearch}
        curatedFilterGroups={curatedFilterGroups}
        initialVisibleCount={initialVisibleCount}
        inputText={inputText}
        onInputTextChange={setInputText}
        belowToolbarSlot={
          withImageFonts ? (
            <div
              data-testid="fancy-try-mobile"
              className="rounded-2xl border border-border-subtle bg-bg-card px-2.5 py-2 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:hidden"
            >
              {renderTryPresets("-mobile")}
            </div>
          ) : undefined
        }
        imageMode={withImageFonts && mode === "image"}
      />

    </>
  );
}
