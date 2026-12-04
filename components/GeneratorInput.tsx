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
 * PRD v1.5 Section 3.2 — Premium "Command Bar" Input Card.
 * - Pure white 20px-radius card with soft layered shadow (no heavy border).
 * - Seamless 20px textarea (Enter to Generate, Shift+Enter for newline).
 * - Bottom bar inside card: muted character counter left; ghost Paste/Clear +
 *   rich violet (#6D4AFF) Generate button with "Enter ↵" hint on right (full-width on mobile).
 */
export function GeneratorInput({
  inputRef,
  value,
  characterCount,
  wasTruncated,
  canGenerate,
  hasGeneratedResults,
  hasUnappliedChanges,
  placeholder = "Type your name or text…",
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
    <section aria-label="Fancy text input" className="space-y-3">
      <div className="command-bar-surface rounded-[20px] bg-white ring-1 ring-[#0F0F14]/[0.07] transition-shadow focus-within:ring-2 focus-within:ring-brand-primary/45">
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
          rows={3}
          placeholder={placeholder}
          spellCheck={false}
          aria-describedby="generator-input-hint"
          className="block w-full resize-none rounded-t-[20px] bg-transparent px-5 pt-5 pb-3 text-[20px] leading-relaxed text-text-main placeholder:text-text-secondary/55 focus:outline-none sm:px-6 sm:pt-6"
        />

        {/* Bottom action bar inside the command card */}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3 border-t border-border-subtle/75 px-4 py-3 sm:flex-nowrap sm:px-6">
          <CharacterCounter
            current={characterCount}
            max={MAX_INPUT_LENGTH}
            wasTruncated={wasTruncated}
          />

          <div className="flex items-center gap-1 sm:ml-auto">
            <button
              type="button"
              onClick={handlePasteClick}
              data-testid="paste-button"
              className="inline-flex min-h-11 cursor-pointer items-center rounded-xl px-3 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-main"
            >
              Paste
            </button>

            <button
              type="button"
              onClick={handleClearClick}
              disabled={value.length === 0 && !hasGeneratedResults}
              data-testid="clear-button"
              className="inline-flex min-h-11 cursor-pointer items-center rounded-xl px-3 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-main disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setPasteNotice("");
              onGenerate("button");
            }}
            disabled={!canGenerate}
            data-testid="generate-button"
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-strong disabled:cursor-not-allowed disabled:bg-bg-subtle disabled:text-text-secondary/65 sm:ml-1.5 sm:w-auto"
          >
            <span>Generate</span>
            <kbd
              aria-hidden="true"
              className={`hidden items-center rounded-md px-1.5 py-0.5 font-sans text-[11px] font-medium tracking-tight sm:inline-flex ${
                canGenerate
                  ? "bg-white/20 text-white/95"
                  : "bg-black/[0.06] text-text-secondary/75"
              }`}
            >
              Enter ↵
            </kbd>
          </button>
        </div>
      </div>

      {/* Subtle status / hint bar below command bar (no extra box) */}
      <div className="flex min-h-5 flex-col items-center justify-center gap-1 text-center">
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

        {hasUnappliedChanges ? (
          <p
            role="status"
            aria-live="polite"
            data-testid="text-changed-notice"
            className="text-xs font-medium text-brand-primary"
          >
            Text changed — press Generate to update
          </p>
        ) : null}

        {pasteNotice ? (
          <p
            role="status"
            aria-live="polite"
            data-testid="paste-notice"
            className="text-xs leading-relaxed text-brand-primary"
          >
            {pasteNotice}
          </p>
        ) : null}
      </div>
    </section>
  );
}
