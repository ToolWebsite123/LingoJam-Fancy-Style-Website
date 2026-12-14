"use client";

import type { KeyboardEvent, RefObject } from "react";
import { ClipboardPaste, Clock, Dices, Eraser, EyeOff, PenLine, X } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { MAX_INPUT_LENGTH } from "@/lib/unicode/limits";

interface StickyInputBarProps {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  characterCount: number;
  wasTruncated: boolean;
  placeholder?: string;
  getCopyAllPayload: () => string;
  copyAllDisabled: boolean;
  copyAllAriaLabel: string;
  recentInputs: readonly string[];
  onChange: (nextValue: string) => void;
  onCommitRecent?: () => void;
  onSelectRecent: (recentText: string) => void;
  onClearRecentHistory: () => void;
  onClear: () => void;
  onCopyAllResult: (ok: boolean) => void;
  onPaste?: () => void;
  onRandomExample?: () => void;
  onCopyInvisible?: () => void;
  onPlainText?: () => void;
}

/**
 * Sticky Live Input Bar for LingoJam.online tools.
 * - Clean white frosted surface matching the Maroon / Soft Pink / White brand system.
 * - Elevated studio text input, Clear (×), live 0/1,000 counter, and Copy All button.
 * - Compact Recent History chips below (shown only when saved entries exist in localStorage).
 */
export function StickyInputBar({
  inputRef,
  value,
  characterCount,
  wasTruncated,
  placeholder = "Type any name, word, or sentence…",
  getCopyAllPayload,
  copyAllDisabled,
  copyAllAriaLabel,
  recentInputs,
  onChange,
  onCommitRecent,
  onSelectRecent,
  onClearRecentHistory,
  onClear,
  onCopyAllResult,
  onPaste,
  onRandomExample,
  onCopyInvisible,
  onPlainText,
}: StickyInputBarProps) {
  const isAtLimit = characterCount >= MAX_INPUT_LENGTH;

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && value.trim().length > 0) {
      onCommitRecent?.();
    }
  }

  return (
    <div
      data-testid="sticky-input-bar"
      className="sticky top-16 z-30 border-y border-border-subtle bg-white/95 backdrop-blur-md"
    >
      <div className="mx-auto max-w-[1200px] px-3 py-3 sm:px-6 sm:py-3.5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {/* Elevated studio live input container */}
          <div className="command-bar-surface relative flex min-w-0 flex-1 items-center rounded-2xl border-2 border-brand-primary/35 bg-bg-card transition-all duration-150 hover:border-brand-primary/60 focus-within:border-brand-primary focus-within:shadow-[0_0_0_4px_rgba(217,70,120,0.16),0_14px_30px_-14px_rgba(128,15,58,0.45)]">
            <label htmlFor="fancy-text-input" className="sr-only">
              Type any name, word, or sentence
            </label>

            <span
              aria-hidden="true"
              className="ml-2.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#52001F] to-[#800F3A] text-white shadow-2xs min-[480px]:flex sm:ml-3"
            >
              <PenLine className="h-4 w-4" />
            </span>

            <input
              ref={inputRef}
              id="fancy-text-input"
              type="text"
              data-testid="generator-input"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              spellCheck={false}
              autoComplete="off"
              className="min-h-[52px] min-w-0 flex-1 bg-transparent py-2.5 pr-1 pl-3 text-base font-medium text-text-main placeholder:font-normal placeholder:text-text-secondary/65 focus:outline-none focus-visible:outline-none sm:min-h-[56px] sm:pr-2 sm:pl-3.5 sm:text-lg"
            />

            {/* Inline Clear (×) button inside input */}
            {value.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  inputRef.current?.focus();
                }}
                aria-label="Clear text"
                data-testid="clear-button"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}

            {/* Live character counter pill inside input */}
            <span
              data-testid="character-count"
              className={`mr-2.5 shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap tabular-nums sm:mr-3 sm:text-xs ${
                isAtLimit
                  ? "bg-bg-subtle text-brand-primary ring-1 ring-brand-primary/25"
                  : "bg-bg-subtle/80 text-text-secondary"
              }`}
            >
              {characterCount.toLocaleString("en-US")} /{" "}
              {MAX_INPUT_LENGTH.toLocaleString("en-US")}
            </span>
          </div>

          {/* Copy All action on the right */}
          <CopyButton
            getText={getCopyAllPayload}
            disabled={copyAllDisabled}
            label="Copy All"
            copiedLabel="Copied ✓"
            ariaLabel={copyAllAriaLabel}
            variant="primary"
            size="md"
            onCopied={onCopyAllResult}
            testId="copy-all-button"
            className="min-h-[52px] rounded-2xl border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] px-3.5 text-xs font-bold text-white shadow-[0_14px_28px_-12px_rgba(128,15,58,0.65)] transition-transform hover:scale-[1.03] hover:from-[#6D0B31] hover:to-[#C22A63] disabled:opacity-50 disabled:hover:scale-100 sm:min-h-[56px] sm:px-6 sm:text-sm"
          />
        </div>


        {/* Utility actions: paste, random example, invisible space, plain-text decode */}
        {onPaste || onRandomExample || onCopyInvisible || onPlainText ? (
          <div
            data-testid="input-utility-bar"
            className="mt-2.5 flex min-w-0 flex-wrap items-center gap-1.5 pb-0.5"
          >
            {onPaste ? (
              <button
                type="button"
                onClick={onPaste}
                data-testid="paste-button"
                className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold whitespace-nowrap text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
              >
                <ClipboardPaste className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                Paste
              </button>
            ) : null}
            {onRandomExample ? (
              <button
                type="button"
                onClick={onRandomExample}
                data-testid="random-example-button"
                className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold whitespace-nowrap text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
              >
                <Dices className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                Random example
              </button>
            ) : null}
            {onCopyInvisible ? (
              <button
                type="button"
                onClick={onCopyInvisible}
                data-testid="copy-invisible-button"
                title="Copies the invisible Hangul filler character gamers use as a space in names"
                className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold whitespace-nowrap text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
              >
                <EyeOff className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                Copy invisible space (gaming name)
              </button>
            ) : null}
            {onPlainText ? (
              <button
                type="button"
                onClick={onPlainText}
                data-testid="plain-text-button"
                title="Convert fancy Unicode text in the box back to normal plain text"
                className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold whitespace-nowrap text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
              >
                <Eraser className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                Fancy → Plain text
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Recent History chip strip (appears only when saved entries exist in localStorage) */}
        {recentInputs.length > 0 ? (
          <div
            data-testid="recent-history-bar"
            className="tabs-scroll-hidden mt-2.5 flex min-w-0 items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold tracking-wide text-text-secondary uppercase">
              <Clock className="h-3 w-3 text-brand-primary" aria-hidden="true" />
              <span>Recent:</span>
            </span>

            {recentInputs.map((entry, idx) => (
              <button
                key={`${entry}-${idx}`}
                type="button"
                onClick={() => onSelectRecent(entry)}
                data-testid={`recent-history-item-${idx}`}
                className="inline-flex min-h-8 max-w-[160px] shrink-0 cursor-pointer items-center truncate rounded-full border border-border-subtle bg-bg-card px-3 py-1 text-xs font-medium text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
              >
                <span className="truncate">{entry}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={onClearRecentHistory}
              data-testid="clear-recent-history"
              className="ml-1 shrink-0 cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-text-secondary transition-colors hover:text-brand-primary"
            >
              Clear
            </button>
          </div>
        ) : null}

        {/* Limit warning only shown when user hits 1,000 characters */}
        {wasTruncated || isAtLimit ? (
          <p
            role="status"
            aria-live="polite"
            data-testid="input-limit-message"
            className="mt-1.5 text-xs font-medium text-brand-primary"
          >
            Maximum limit of {MAX_INPUT_LENGTH.toLocaleString("en-US")}{" "}
            characters reached. Extra text was trimmed cleanly.
          </p>
        ) : null}
      </div>
    </div>
  );
}
