"use client";

import { useCallback, useState } from "react";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import {
  GeneratorModeTabs,
  type GeneratorMode,
} from "@/components/GeneratorModeTabs";
import { PlatformPreview } from "@/components/PlatformPreview";
import type { TextStyle } from "@/types/style";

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
  defaultInputText = "LingoJam",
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
        <div className="mx-auto max-w-[1200px] px-4 pt-4 sm:px-6">
          <GeneratorModeTabs
            mode={mode}
            onModeChange={setMode}
            testIdPrefix="fancy"
            ariaLabel="Fancy text generator mode"
          />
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
