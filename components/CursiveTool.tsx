"use client";

import { useCallback, useRef, useState } from "react";
import {
  Check,
  ClipboardPaste,
  Copy,
  Dices,
  EyeOff,
  ImageDown,
  PenLine,
  Type,
  X,
} from "lucide-react";
import { CursiveImageFonts } from "@/components/CursiveImageFonts";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { PlatformPreview } from "@/components/PlatformPreview";
import { CURSIVE_EXAMPLE_PRESETS } from "@/lib/cursive/cursiveOptions";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

interface CursiveToolProps {
  styleIds: readonly string[];
  toolPath: string;
  inputPlaceholder: string;
  curatedTitle: string;
  curatedFilterGroups: readonly {
    id: string;
    label: string;
    styleIds: readonly string[];
  }[];
}

type CursiveTab = "copy" | "image";

const RANDOM_EXAMPLES = [
  "Hello Beautiful",
  "Always Dreaming",
  "With Love",
  "Est. 2026",
  "Dream Big",
  "Stay Golden",
] as const;

const INVISIBLE_CHARACTER = "ㅤ"; // Hangul Filler U+3164

/**
 * Cursive page shell — ONE unified tool card:
 * presets → tabs (Copy & Paste | Image Fonts) → one shared input + Copy All
 * → utility row. Both tabs read the same inputText state, so there is never
 * a second text box. Below: controls/filters/decoration/cards (copy tab) or
 * font controls/cards (image tab), then Platform Preview.
 */
export function CursiveTool({
  styleIds,
  toolPath,
  inputPlaceholder,
  curatedTitle,
  curatedFilterGroups,
}: CursiveToolProps) {
  const [inputText, setInputText] = useState<string>("Hello Beautiful");
  const [previewStyleId, setPreviewStyleId] = useState<string>("bold-script");
  const [tab, setTab] = useState<CursiveTab>("copy");
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyAllRef = useRef<{ getter: () => string; disabled: boolean }>({
    getter: () => "",
    disabled: true,
  });
  const [copyAllDisabled, setCopyAllDisabled] = useState<boolean>(true);

  const showFeedback = useCallback((message: string) => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    setFeedback(message);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 2200);
  }, []);

  const handleStyleCardClick = useCallback((style: TextStyle) => {
    setPreviewStyleId(style.id);
  }, []);

  const handleCopyAllRegister = useCallback(
    (getter: () => string, disabled: boolean) => {
      copyAllRef.current = { getter, disabled };
      setCopyAllDisabled(disabled);
    },
    [],
  );

  const handleCopyAll = useCallback(async () => {
    const payload = copyAllRef.current.getter();
    if (!payload) {
      return;
    }
    const result = await copyTextToClipboard(payload);
    showFeedback(result.ok ? "Copied all ✓" : "Copy blocked in this browser");
  }, [showFeedback]);

  const handlePaste = useCallback(async () => {
    try {
      const pasted = await navigator.clipboard.readText();
      if (pasted) {
        setInputText(pasted.slice(0, 1000));
        showFeedback("Pasted ✓");
      } else {
        showFeedback("Clipboard is empty");
      }
    } catch {
      showFeedback("Paste blocked — press Ctrl+V in the box");
    }
  }, [showFeedback]);

  const handleRandom = useCallback(() => {
    const candidates = RANDOM_EXAMPLES.filter((item) => item !== inputText);
    const picked =
      candidates[Math.floor(Math.random() * candidates.length)] ??
      RANDOM_EXAMPLES[0];
    setInputText(picked);
  }, [inputText]);

  const handleCopyInvisible = useCallback(async () => {
    const result = await copyTextToClipboard(INVISIBLE_CHARACTER);
    showFeedback(
      result.ok
        ? "Invisible space copied — paste it between name words ✓"
        : "Copy blocked in this browser",
    );
  }, [showFeedback]);

  const handlePlainText = useCallback(() => {
    // Strip combining marks + map styled letters back via NFKC where possible.
    setInputText((prev) =>
      prev.normalize("NFKC").replace(/[\u0300-\u036f]/g, ""),
    );
    showFeedback("Converted to plain text ✓");
  }, [showFeedback]);

  const utilityButtonClass =
    "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold whitespace-nowrap text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary sm:min-h-8";

  return (
    <>
      {/* Unified tool card: presets, tabs, one shared input, utilities */}
      <div className="mx-auto max-w-[1200px] px-4 pt-5 sm:px-6">
        <div
          data-testid="cursive-tool-card"
          className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_18px_40px_-24px_rgba(82,0,31,0.35)] sm:p-5"
        >
          <div
            className="flex flex-wrap items-center justify-center gap-1.5"
            aria-label="Example phrases"
          >
            <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Try:
            </span>
            {CURSIVE_EXAMPLE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                data-testid={`cursive-preset-${preset.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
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

          <div
            role="tablist"
            aria-label="Cursive generator mode"
            className="mx-auto mt-4 flex max-w-md rounded-full border border-border-subtle bg-bg-main p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "copy"}
              data-testid="cursive-tab-copy"
              onClick={() => setTab("copy")}
              className={cn(
                "inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors",
                tab === "copy"
                  ? "bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
                  : "text-text-secondary hover:text-brand-primary",
              )}
            >
              <Type className="h-4 w-4 shrink-0" aria-hidden="true" />
              Copy &amp; Paste Text
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "image"}
              data-testid="cursive-tab-image"
              onClick={() => setTab("image")}
              className={cn(
                "inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors",
                tab === "image"
                  ? "bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
                  : "text-text-secondary hover:text-brand-primary",
              )}
            >
              <ImageDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              Image Fonts (PNG)
            </button>
          </div>

          {/* One shared input for both tabs */}
          <div className="mt-4 flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="relative flex min-w-0 flex-1 items-center rounded-2xl border-2 border-brand-primary/60 bg-bg-main transition-all duration-150 focus-within:border-brand-primary focus-within:shadow-[0_0_0_4px_rgba(217,70,120,0.16)]">
              <span
                aria-hidden="true"
                className="ml-2.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#52001F] to-[#800F3A] text-white min-[480px]:flex sm:ml-3"
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
              </span>
              <label htmlFor="cursive-shared-input" className="sr-only">
                Type your text
              </label>
              <input
                id="cursive-shared-input"
                data-testid="cursive-shared-input"
                type="text"
                value={inputText}
                maxLength={1000}
                onChange={(event) => setInputText(event.target.value)}
                placeholder={inputPlaceholder}
                className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-text-main outline-none"
              />
              {inputText ? (
                <button
                  type="button"
                  aria-label="Clear text"
                  data-testid="cursive-clear-input"
                  onClick={() => setInputText("")}
                  className="mr-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
              <span className="mr-3 hidden shrink-0 text-xs font-medium text-text-secondary tabular-nums min-[480px]:block">
                {inputText.length} / 1,000
              </span>
            </div>
            {tab === "copy" ? (
              <button
                type="button"
                data-testid="cursive-copy-all"
                disabled={copyAllDisabled}
                onClick={() => void handleCopyAll()}
                className="inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#800F3A] to-[#D94678] px-4 text-sm font-bold whitespace-nowrap text-white shadow transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy All
              </button>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="cursive-paste"
              onClick={() => void handlePaste()}
              className={utilityButtonClass}
            >
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
              Paste
            </button>
            <button
              type="button"
              data-testid="cursive-random"
              onClick={handleRandom}
              className={utilityButtonClass}
            >
              <Dices className="h-3.5 w-3.5" aria-hidden="true" />
              Random<span className="hidden sm:inline">&nbsp;example</span>
            </button>
            <button
              type="button"
              data-testid="cursive-copy-invisible"
              onClick={() => void handleCopyInvisible()}
              className={utilityButtonClass}
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              Copy invisible space<span className="hidden sm:inline">&nbsp;(gaming name)</span>
            </button>
            <button
              type="button"
              data-testid="cursive-plain-text"
              onClick={handlePlainText}
              className={utilityButtonClass}
            >
              <Type className="h-3.5 w-3.5" aria-hidden="true" />
              Fancy → Plain text
            </button>
          </div>
        </div>
      </div>

      {tab === "copy" ? (
        <>
          <FancyTextGenerator
            styleIds={styleIds}
            toolPath={toolPath}
            defaultInputText="Hello Beautiful"
            inputPlaceholder={inputPlaceholder}
            curatedTitle={curatedTitle}
            compactCards
            showUtilityStrip
            showSearch
            curatedFilterGroups={curatedFilterGroups}
            initialVisibleCount={styleIds.length}
            inputText={inputText}
            onInputTextChange={setInputText}
            onStyleCardClick={handleStyleCardClick}
            cursiveOptions
            hideStickyInput
            onCopyAllRegister={handleCopyAllRegister}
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
      ) : (
        <CursiveImageFonts text={inputText} />
      )}

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="cursive-toast"
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#52001F] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#F294B4]" aria-hidden="true" />
          {feedback}
        </div>
      ) : null}
    </>
  );
}
