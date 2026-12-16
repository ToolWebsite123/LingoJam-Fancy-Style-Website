"use client";

import { useCallback, useState } from "react";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import {
  GeneratorModeTabs,
  type GeneratorMode,
} from "@/components/GeneratorModeTabs";
import { PlatformPreview } from "@/components/PlatformPreview";
import { cn } from "@/lib/utils/cn";
import { BRAND_NAME } from "@/lib/site-config";
import type { TextStyle } from "@/types/style";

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
 * Generator + platform preview composition with lifted state: the platform
 * preview input and the main generator input share one state (two-way sync),
 * and clicking any style card selects that style in the preview dropdown.
 * Used by the fancy page (full catalog) and fancy-standard tool pages
 * (curated style list, e.g. cursive).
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
  const [previewStyleId, setPreviewStyleId] =
    useState<string>(initialPreviewStyleId);

  const handleStyleCardClick = useCallback((style: TextStyle) => {
    setPreviewStyleId(style.id);
  }, []);

  return (
    <>
      {withImageFonts ? (
        <div className="mx-auto max-w-[1200px] px-4 pt-5 sm:px-6">
          {/* TRY presets (same row as curated pages) above the mode tabs */}
          <div
            className="flex flex-wrap items-center justify-center gap-1.5"
            aria-label="Example phrases"
          >
            <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Try:
            </span>
            {FANCY_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                data-testid={`fancy-preset-${preset.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                onClick={() => setInputText(preset)}
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all duration-150 hover:-translate-y-px sm:min-h-8",
                  inputText === preset
                    ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
                    : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
                )}
              >
                {preset}
              </button>
            ))}
          </div>
          <div className="mt-4">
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
        onStyleCardClick={handleStyleCardClick}
        imageMode={withImageFonts && mode === "image"}
      />

      {withImageFonts && mode === "image" ? null : (
      <section aria-label="Platform preview" className="fancy-band-preview mt-2">
        <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
          <PlatformPreview
            text={inputText}
            onTextChange={setInputText}
            selectedStyleId={previewStyleId}
            onSelectedStyleIdChange={setPreviewStyleId}
          />
        </div>
      </section>
      )}
    </>
  );
}
