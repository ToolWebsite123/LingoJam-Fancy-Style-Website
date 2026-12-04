"use client";

import type { KeyboardEvent, RefObject } from "react";
import { Clock, Search, X } from "lucide-react";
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
}

/**
 * PRD v1.7 Section 3.2 — Sticky Live Input Bar directly beneath the hero & header.
 * - Large search-style input ("Type or paste your text here…"), Clear (×), live 0/1,000 counter.
 * - "Copy All" button on the right.
 * - Compact Recent History chips below (shown only when saved entries exist in localStorage).
 * - Zero horizontal overflow from 320px to 1920px.
 */
export function StickyInputBar({
  inputRef,
  value,
  characterCount,
  wasTruncated,
  placeholder = "Type or paste your text here…",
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
      className="sticky top-16 z-30 border-b border-border-subtle/85 bg-[#FAFAF7]"
    >
      <div className="mx-auto max-w-[1280px] px-3 py-2.5 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {/* Elevated white live input container */}
          <div className="command-bar-surface relative flex min-w-0 flex-1 items-center rounded-2xl bg-white ring-1 ring-[#0F0F14]/[0.1] transition-shadow focus-within:ring-2 focus-within:ring-brand-primary">
            <label htmlFor="fancy-text-input" className="sr-only">
              Type or paste your text here
            </label>

            <Search
              className="ml-3 h-4 w-4 shrink-0 text-text-secondary sm:ml-4 sm:h-[18px] sm:w-[18px]"
              aria-hidden="true"
            />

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
              className="min-h-12 min-w-0 flex-1 bg-transparent py-2.5 pr-1 pl-2 text-base text-text-main placeholder:text-text-secondary/65 focus:outline-none focus-visible:outline-none sm:pr-2 sm:pl-3 sm:text-[17px]"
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
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-main"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}

            {/* Live character counter inside input */}
            <span
              data-testid="character-count"
              className={`shrink-0 pr-2.5 text-[11px] font-medium whitespace-nowrap tabular-nums sm:pr-4 sm:text-xs ${
                isAtLimit ? "text-brand-primary" : "text-text-secondary"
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
            variant="outline"
            size="md"
            onCopied={onCopyAllResult}
            testId="copy-all-button"
            className="px-2.5 text-xs sm:px-4 sm:text-sm"
          />
        </div>

        {/* Recent History chip strip (appears only when saved entries exist in localStorage) */}
        {recentInputs.length > 0 ? (
          <div
            data-testid="recent-history-bar"
            className="mt-2 flex min-w-0 items-center gap-1.5 overflow-x-auto pb-0.5 tabs-scroll-hidden"
          >
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold tracking-wide text-text-secondary uppercase">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <span>Recent:</span>
            </span>

            {recentInputs.map((entry, idx) => (
              <button
                key={`${entry}-${idx}`}
                type="button"
                onClick={() => onSelectRecent(entry)}
                data-testid={`recent-history-item-${idx}`}
                className="inline-flex min-h-8 max-w-[160px] shrink-0 cursor-pointer items-center truncate rounded-full border border-border-subtle bg-white px-2.5 py-1 text-xs font-medium text-text-main transition-colors hover:border-brand-primary/50 hover:bg-[#F3F1FF] hover:text-brand-primary"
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
