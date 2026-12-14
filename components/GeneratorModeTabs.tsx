"use client";

import { ImageDown, Type } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type GeneratorMode = "copy" | "image";

/**
 * Copy & Paste | Image Fonts (PNG) mode switcher shared by the fancy and
 * cursive pages. Both modes read one shared input text.
 */
export function GeneratorModeTabs(props: {
  mode: GeneratorMode;
  onModeChange: (mode: GeneratorMode) => void;
  /** testid prefix, e.g. "cursive" -> cursive-tab-copy / cursive-tab-image */
  testIdPrefix: string;
  ariaLabel: string;
}) {
  const { mode, onModeChange, testIdPrefix, ariaLabel } = props;
  const tabClass = (active: boolean) =>
    cn(
      "inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors",
      active
        ? "bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
        : "text-text-secondary hover:text-brand-primary",
    );
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="mx-auto flex w-full max-w-md rounded-full border border-border-subtle bg-bg-main p-1"
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === "copy"}
        data-testid={`${testIdPrefix}-tab-copy`}
        onClick={() => onModeChange("copy")}
        className={tabClass(mode === "copy")}
      >
        <Type className="h-4 w-4 shrink-0" aria-hidden="true" />
        Copy &amp; Paste Text
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "image"}
        data-testid={`${testIdPrefix}-tab-image`}
        onClick={() => onModeChange("image")}
        className={tabClass(mode === "image")}
      >
        <ImageDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        Image Fonts (PNG)
      </button>
    </div>
  );
}
