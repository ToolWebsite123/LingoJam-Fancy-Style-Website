"use client";

import { useMemo, useState } from "react";
import { Layers, RotateCcw, Shuffle, X } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { getStyleById } from "@/lib/unicode/registry";
import {
  composeMixedStyleWords,
  splitInputIntoWords,
  WORD_MIXER_STYLE_IDS,
} from "@/lib/unicode/utilities";
import { applyQuickDecorator } from "@/lib/utils/share";

interface WordStyleMixerPanelProps {
  liveText: string;
  decoratorId?: string;
  onCopied?: () => void;
  onClose: () => void;
}

const DEFAULT_CYCLE = ["bold", "script", "small-caps", "gothic", "bubble"];

/**
 * Compact Word-by-Word / Multi-Style Mixer.
 * Lets users assign a different Unicode font to each word in their live input
 * and copy the combined multi-font line in one click.
 */
export function WordStyleMixerPanel({
  liveText,
  decoratorId = "none",
  onCopied,
  onClose,
}: WordStyleMixerPanelProps) {
  const words = useMemo(() => splitInputIntoWords(liveText), [liveText]);
  const [wordStyles, setWordStyles] = useState<Record<number, string>>({
    0: "bold",
    1: "script",
    2: "small-caps",
  });

  const styleOptions = useMemo(
    () =>
      WORD_MIXER_STYLE_IDS.map((id) => ({
        id,
        label: id === "plain" ? "Plain" : (getStyleById(id)?.name ?? id),
      })),
    [],
  );

  const effectiveStyles = useMemo(
    () =>
      words.map(
        (_, index) =>
          wordStyles[index] ??
          DEFAULT_CYCLE[index % DEFAULT_CYCLE.length] ??
          "plain",
      ),
    [words, wordStyles],
  );

  const mixedOutput = useMemo(() => {
    const raw = composeMixedStyleWords(words, effectiveStyles);
    return applyQuickDecorator(raw, decoratorId);
  }, [words, effectiveStyles, decoratorId]);

  function handleSelectWordStyle(wordIndex: number, styleId: string) {
    setWordStyles((prev) => ({
      ...prev,
      [wordIndex]: styleId,
    }));
  }

  function handleShuffleMix() {
    const nonPlain = WORD_MIXER_STYLE_IDS.filter((id) => id !== "plain");
    const next: Record<number, string> = {};
    for (let i = 0; i < words.length; i += 1) {
      const pick = nonPlain[Math.floor(Math.random() * nonPlain.length)];
      next[i] = pick ?? "bold";
    }
    setWordStyles(next);
  }

  function handleResetMix() {
    const next: Record<number, string> = {};
    for (let i = 0; i < words.length; i += 1) {
      next[i] = "plain";
    }
    setWordStyles(next);
  }

  return (
    <div
      data-testid="word-mixer-panel"
      className="space-y-3.5 rounded-2xl border border-border-subtle bg-bg-card p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers
            className="h-4 w-4 text-brand-primary"
            aria-hidden="true"
          />
          <h3 className="font-heading text-xs font-bold tracking-wide text-text-main uppercase">
            Word-by-Word Multi-Style Mixer
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShuffleMix}
            data-testid="word-mixer-shuffle"
            className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-[#FFF8FB] px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
          >
            <Shuffle className="h-3 w-3" aria-hidden="true" />
            <span>Shuffle Mix</span>
          </button>
          <button
            type="button"
            onClick={handleResetMix}
            data-testid="word-mixer-reset"
            className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-brand-primary/45 hover:text-brand-primary"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Plain</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close word style mixer"
            data-testid="close-word-mixer"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Per-Word Style Pickers */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {words.map((word, index) => (
          <div
            key={`${index}-${word}`}
            className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-[#FFF8FB] px-3 py-2"
          >
            <span className="min-w-0 truncate text-xs font-semibold text-text-main">
              {word}
            </span>
            <select
              aria-label={`Style for word ${word}`}
              data-testid={`word-mixer-select-${index}`}
              value={effectiveStyles[index] ?? "plain"}
              onChange={(event) =>
                handleSelectWordStyle(index, event.target.value)
              }
              className="min-h-8 max-w-[140px] shrink-0 cursor-pointer rounded-lg border border-border-subtle bg-bg-card px-2 text-xs text-text-main focus:border-brand-primary focus:outline-none"
            >
              {styleOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* Live Mixed Output Preview + Copy */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-brand-primary/25 bg-[#FFF8FB] px-4 py-3 sm:flex-row">
        <p
          data-testid="word-mixer-output"
          className="font-unicode-preview min-w-0 flex-1 text-center text-lg font-medium break-words text-text-main sm:text-left sm:text-xl"
        >
          {mixedOutput}
        </p>
        <CopyButton
          text={mixedOutput}
          label="Copy Mixed"
          copiedLabel="Copied!"
          ariaLabel="Copy multi-style mixed text"
          variant="primary"
          size="sm"
          onCopied={(ok) => {
            if (ok) onCopied?.();
          }}
          testId="word-mixer-copy"
          className="rounded-xl font-semibold"
        />
      </div>
    </div>
  );
}

