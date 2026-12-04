"use client";

import type { KeyboardEvent, RefObject } from "react";
import { useState } from "react";
import { CharacterCounter } from "@/components/CharacterCounter";
import { MAX_INPUT_LENGTH } from "@/lib/unicode/limits";
import { readTextFromClipboard } from "@/lib/utils/clipboard";

interface GeneratorInputProps {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  characterCount: number;
  wasTruncated: boolean;
  canGenerate: boolean;
  hasGeneratedResults: boolean;
  hasUnappliedChanges: boolean;
  placeholder?: string;
  onChange: (nextValue: string) => void;
  onGenerate: (trigger: "button" | "enter") => void;
  onClear: () => void;
}

/**
 * PRD v1.3 Section 3.2 & 3.3 — Centered Input Card.
 * - Large textarea with Enter to Generate and Shift+Enter for newline.
 * - Character counter (0 / 1,000) and short hint "Type your text and press Generate."
 * - Paste and Clear as small secondary text buttons.
 * - Large full-width primary Generate button (disabled when empty/whitespace-only).
 * - Stale-input notice when text is edited after generating.
 */
export function GeneratorInput({
  inputRef,
  value,
  characterCount,
  wasTruncated,
  canGenerate,
  hasGeneratedResults,
  hasUnappliedChanges,
  placeholder = "Enter or paste your text...",
  onChange,
  onGenerate,
  onClear,
}: GeneratorInputProps) {
  const [pasteNotice, setPasteNotice] = useState<string>("");

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canGenerate) {
        setPasteNotice("");
        onGenerate("enter");
      }
    }
  }

  async function handlePasteClick() {
    setPasteNotice("");
    const result = await readTextFromClipboard();

    if (result.ok && result.text !== undefined) {
      if (result.text.length === 0) {
        setPasteNotice("Your clipboard is currently empty.");
        return;
      }
      onChange(result.text);
      inputRef.current?.focus();
    } else {
      setPasteNotice(
        result.errorMessage ??
          "Clipboard access was blocked. Click in the text box and press Ctrl+V (or Cmd+V).",
      );
      inputRef.current?.focus();
    }
  }

  function handleClearClick() {
    setPasteNotice("");
    onClear();
    inputRef.current?.focus();
  }

  return (
    <section
      aria-label="Fancy text input"
      className="style-box-surface rounded-2xl border border-border-subtle bg-bg-secondary p-4 sm:p-6"
    >
      <label htmlFor="fancy-text-input" className="sr-only">
        Enter your text
      </label>

      <textarea
        ref={inputRef}
        id="fancy-text-input"
        data-testid="generator-input"
        value={value}
        onChange={(event) => {
          setPasteNotice("");
          onChange(event.target.value);
        }}
        onKeyDown={handleKeyDown}
        rows={4}
        placeholder={placeholder}
        spellCheck={false}
        aria-describedby="generator-input-hint"
        className="w-full resize-y rounded-xl border border-border-subtle bg-bg-main px-4 py-3.5 text-base leading-relaxed text-text-main placeholder:text-text-secondary/65 transition-colors focus:border-brand-primary focus:outline-none sm:text-lg"
      />

      {/* Character counter, short hint, and secondary Paste / Clear text buttons */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CharacterCounter
            current={characterCount}
            max={MAX_INPUT_LENGTH}
            wasTruncated={wasTruncated}
          />
          {!hasGeneratedResults ? (
            <p
              id="generator-input-hint"
              data-testid="empty-input-hint"
              className="text-xs text-text-secondary"
            >
              Type your text and press Generate.
            </p>
          ) : (
            <p id="generator-input-hint" className="sr-only">
              Press Enter to generate styles, or Shift+Enter for a new line.
            </p>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePasteClick}
            data-testid="paste-button"
            className="inline-flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-xs font-medium text-text-secondary transition-colors hover:text-text-main sm:text-sm"
          >
            Paste
          </button>

          <button
            type="button"
            onClick={handleClearClick}
            disabled={value.length === 0 && !hasGeneratedResults}
            data-testid="clear-button"
            className="inline-flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-xs font-medium text-text-secondary transition-colors hover:text-text-main disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            Clear
          </button>
        </div>
      </div>

      {pasteNotice ? (
        <p
          role="status"
          aria-live="polite"
          data-testid="paste-notice"
          className="mt-2 text-xs leading-relaxed text-brand-primary-soft"
        >
          {pasteNotice}
        </p>
      ) : null}

      {hasUnappliedChanges ? (
        <p
          role="status"
          aria-live="polite"
          data-testid="text-changed-notice"
          className="mt-3 text-xs font-medium text-brand-primary-soft"
        >
          Text changed — press Generate to update
        </p>
      ) : null}

      <button
        type="button"
        onClick={() => {
          setPasteNotice("");
          onGenerate("button");
        }}
        disabled={!canGenerate}
        data-testid="generate-button"
        className="mt-4 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-brand-primary-strong px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:bg-bg-card-hover disabled:text-text-secondary/70"
      >
        Generate
      </button>
    </section>
  );
}
