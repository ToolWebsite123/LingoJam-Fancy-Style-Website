"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  ClipboardPaste,
  Sparkles,
  Trash2,
} from "lucide-react";
import { CharacterCounter } from "@/components/CharacterCounter";
import { CopyButton } from "@/components/CopyButton";
import { MAX_INPUT_LENGTH } from "@/lib/unicode/limits";
import { readTextFromClipboard } from "@/lib/utils/clipboard";

interface GeneratorInputProps {
  value: string;
  characterCount: number;
  wasTruncated: boolean;
  onChange: (nextValue: string) => void;
  onClear: () => void;
  onUseExample: () => void;
}

/**
 * PRD Section 3.2, 3.4 & 5.3 — Left column input studio.
 * Includes large input, live character counter, Clear, Paste, Example Text,
 * Accessibility Warning, and Plain-Text Copy option.
 */
export function GeneratorInput({
  value,
  characterCount,
  wasTruncated,
  onChange,
  onClear,
  onUseExample,
}: GeneratorInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [pasteNotice, setPasteNotice] = useState<string>("");

  async function handlePasteClick() {
    setPasteNotice("");
    const result = await readTextFromClipboard();

    if (result.ok && result.text !== undefined) {
      if (result.text.length === 0) {
        setPasteNotice("Your clipboard is currently empty.");
        return;
      }
      onChange(result.text);
      textareaRef.current?.focus();
    } else {
      setPasteNotice(
        result.errorMessage ??
          "Clipboard access was blocked. Click in the text box and press Ctrl+V (or Cmd+V).",
      );
      textareaRef.current?.focus();
    }
  }

  function handleClearClick() {
    setPasteNotice("");
    onClear();
    textareaRef.current?.focus();
  }

  function handleExampleClick() {
    setPasteNotice("");
    onUseExample();
    textareaRef.current?.focus();
  }

  return (
    <section
      aria-label="Text input controls"
      className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-bg-secondary/90 p-5 shadow-lg shadow-black/20"
    >
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="fancy-text-input"
          className="font-heading text-sm font-semibold text-text-main"
        >
          Your Normal Text
        </label>
        <span className="rounded-full border border-border-subtle bg-bg-card px-2.5 py-0.5 text-[11px] font-medium text-accent-blue">
          Instant browser preview
        </span>
      </div>

      <textarea
        ref={textareaRef}
        id="fancy-text-input"
        data-testid="generator-input"
        value={value}
        onChange={(event) => {
          setPasteNotice("");
          onChange(event.target.value);
        }}
        rows={6}
        placeholder="Type or paste your text here... e.g. Create stylish text!"
        spellCheck={false}
        aria-describedby="character-limit-hint accessibility-unicode-notice"
        className="w-full resize-y rounded-xl border border-border-strong/80 bg-bg-main/90 px-4 py-3.5 text-base leading-relaxed text-text-main placeholder:text-text-secondary/65 transition-colors focus:border-brand-primary focus:outline-none"
      />

      <div id="character-limit-hint">
        <CharacterCounter
          current={characterCount}
          max={MAX_INPUT_LENGTH}
          wasTruncated={wasTruncated}
        />
      </div>

      {/* Primary Input Actions: Paste, Example, Clear */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handlePasteClick}
          data-testid="paste-button"
          className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border-strong bg-bg-card px-3 py-2 text-xs font-medium text-text-main transition-colors hover:border-brand-primary/70 hover:bg-bg-card-hover sm:text-sm"
        >
          <ClipboardPaste className="h-4 w-4 text-accent-blue" aria-hidden="true" />
          <span>Paste</span>
        </button>

        <button
          type="button"
          onClick={handleExampleClick}
          data-testid="example-button"
          className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border-strong bg-bg-card px-3 py-2 text-xs font-medium text-text-main transition-colors hover:border-brand-primary/70 hover:bg-bg-card-hover sm:text-sm"
        >
          <Sparkles className="h-4 w-4 text-brand-primary" aria-hidden="true" />
          <span>Example</span>
        </button>

        <button
          type="button"
          onClick={handleClearClick}
          disabled={value.length === 0}
          data-testid="clear-button"
          className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-bg-card/70 px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:border-accent-pink/60 hover:text-text-main disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>

      {pasteNotice ? (
        <p
          role="status"
          aria-live="polite"
          data-testid="paste-notice"
          className="rounded-xl border border-accent-blue/35 bg-accent-blue/10 px-3.5 py-2.5 text-xs leading-relaxed text-sky-200"
        >
          {pasteNotice}
        </p>
      ) : null}

      {/* PRD Section 5.3 — Mandatory Accessibility Warning & Plain-Text Copy */}
      <div
        id="accessibility-unicode-notice"
        data-testid="accessibility-warning"
        className="mt-1 space-y-3 rounded-xl border border-amber-400/30 bg-amber-400/5 p-3.5"
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-slate-200">
            Fancy Unicode text may not be accessible to screen readers. For
            important information, use normal readable text.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] text-text-secondary">
            Need accessible text instead?
          </span>
          <CopyButton
            text={value}
            label="Copy Plain Text"
            copiedLabel="Plain Text Copied"
            ariaLabel="Copy original plain text to clipboard"
            variant="secondary"
            size="sm"
            disabled={value.length === 0}
            testId="copy-plain-text-button"
          />
        </div>
      </div>
    </section>
  );
}
