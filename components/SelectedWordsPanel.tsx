"use client";

import { useMemo, useState } from "react";
import { Highlighter, X } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import {
  composeSelectedWords,
  selectedWordTokens,
} from "@/lib/unicode/selectedWords";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

interface SelectedWordsPanelProps {
  liveText: string;
  /** Styles offered in the picker (the page's own curated styles) */
  styles: readonly TextStyle[];
  onCopied?: () => void;
  onClose: () => void;
}

/**
 * Style selected words only: tap word chips to toggle which words get
 * the chosen style, the rest of the sentence stays plain.
 */
export function SelectedWordsPanel({
  liveText,
  styles,
  onCopied,
  onClose,
}: SelectedWordsPanelProps) {
  const words = useMemo(() => selectedWordTokens(liveText), [liveText]);
  const [selected, setSelected] = useState<ReadonlySet<number>>(
    () => new Set([0]),
  );
  const [styleId, setStyleId] = useState<string>(styles[0]?.id ?? "bold");

  const output = useMemo(
    () => composeSelectedWords(liveText, selected, styleId),
    [liveText, selected, styleId],
  );

  const toggleWord = (index: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <div
      data-testid="selected-words-panel"
      className="space-y-3.5 rounded-2xl border border-border-subtle bg-bg-card p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Highlighter className="h-4 w-4 text-brand-primary" aria-hidden="true" />
          <h3 className="font-heading text-xs font-bold tracking-wide text-text-main uppercase">
            Style Selected Words
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close selected words editor"
          data-testid="close-selected-words"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="text-xs text-text-secondary">
        Tap the words you want styled — only those words change, the rest
        stays plain.
      </p>

      {words.length > 0 ? (
        <div className="flex flex-wrap gap-1.5" aria-label="Choose words to style">
          {words.map((word, index) => (
            <button
              key={`${index}-${word}`}
              type="button"
              aria-pressed={selected.has(index)}
              data-testid={`selected-word-chip-${index}`}
              onClick={() => toggleWord(index)}
              className={cn(
                "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-sm font-semibold transition-colors",
                selected.has(index)
                  ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
                  : "border-border-subtle bg-bg-main text-text-main hover:border-brand-primary/50 hover:text-brand-primary",
              )}
            >
              {word}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-text-secondary">
          Type some text in the box above first.
        </p>
      )}

      <label className="flex flex-wrap items-center gap-2 text-xs font-bold text-text-secondary uppercase">
        Style
        <select
          aria-label="Style for selected words"
          data-testid="selected-words-style"
          value={styleId}
          onChange={(event) => setStyleId(event.target.value)}
          className="min-h-9 max-w-full cursor-pointer rounded-lg border border-border-subtle bg-bg-card px-2 text-sm font-medium text-text-main normal-case focus:border-brand-primary focus:outline-none"
        >
          {styles.map((style) => (
            <option key={style.id} value={style.id}>
              {style.name}
            </option>
          ))}
        </select>
        <span className="text-xs font-medium normal-case">
          {selected.size} of {words.length} words selected
        </span>
      </label>

      <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-brand-primary/25 bg-[#FFF8FB] px-4 py-3 sm:flex-row">
        <p
          data-testid="selected-words-output"
          className="font-unicode-preview min-w-0 flex-1 text-center text-lg font-medium break-words text-text-main sm:text-left sm:text-xl"
        >
          {output || "—"}
        </p>
        <CopyButton
          text={output}
          label="Copy"
          copiedLabel="Copied!"
          ariaLabel="Copy text with selected words styled"
          variant="primary"
          size="sm"
          onCopied={(ok) => {
            if (ok) onCopied?.();
          }}
          testId="selected-words-copy"
          className="rounded-xl font-semibold"
        />
      </div>
    </div>
  );
}
