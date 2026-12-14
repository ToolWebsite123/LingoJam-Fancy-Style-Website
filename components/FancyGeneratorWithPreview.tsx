"use client";

import { useCallback, useState } from "react";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { PlatformPreview } from "@/components/PlatformPreview";
import type { TextStyle } from "@/types/style";

/**
 * Fancy page composition with lifted state: the platform preview input and
 * the main generator input share one state (two-way sync), and clicking any
 * style card selects that style in the preview dropdown. Other pages keep
 * their standalone components.
 */
export function FancyGeneratorWithPreview() {
  const [inputText, setInputText] = useState<string>("LingoJam");
  const [previewStyleId, setPreviewStyleId] = useState<string>("bold-sans");

  const handleStyleCardClick = useCallback((style: TextStyle) => {
    setPreviewStyleId(style.id);
  }, []);

  return (
    <>
      <FancyTextGenerator
        toolPath="/fancy-text-generator"
        defaultInputText="LingoJam"
        compactCards
        inputText={inputText}
        onInputTextChange={setInputText}
        onStyleCardClick={handleStyleCardClick}
      />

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
    </>
  );
}
