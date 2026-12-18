"use client";

import type { KeyboardEvent, ReactNode, RefObject } from "react";
import { ClipboardPaste, Clock, Dices, Eraser, EyeOff, MoreHorizontal, Share2, X } from "lucide-react";
import { ControlMenu, controlMenuItemClass } from "@/components/ControlMenu";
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
  /** Share button next to Copy All (Part B item 2); omitted = no button */
  onShare?: () => void;
  shareDisabled?: boolean;
  onPaste?: () => void;
  onRandomExample?: () => void;
  onCopyInvisible?: () => void;
  onPlainText?: () => void;
  /** Simplified 3-row control layout (fancy page): icon menus inside the input */
  simplified?: boolean;
  /** Extra line rendered inside the sticky card under the input (name-limit line) */
  footer?: ReactNode;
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
  onShare,
  shareDisabled = false,
  onPaste,
  onRandomExample,
  onCopyInvisible,
  onPlainText,
  simplified = false,
  footer,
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
      className="relative border-y border-border-subtle bg-white/95"
    >
      <div className="mx-auto max-w-[1200px] px-3 py-2.5 sm:px-6 sm:py-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
          {/* Elevated studio live input container — full-width own row on mobile */}
          <div className="command-bar-surface relative flex min-w-0 flex-1 basis-full items-center rounded-2xl sm:basis-auto border-2 border-brand-primary/35 bg-bg-card transition-all duration-150 hover:border-brand-primary/60 focus-within:border-brand-primary focus-within:shadow-[0_0_0_3px_rgba(217,70,120,0.12),0_6px_16px_-10px_rgba(128,15,58,0.25)]">
            <label htmlFor="fancy-text-input" className="sr-only">
              Type any name, word, or sentence
            </label>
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
              className="min-h-[48px] min-w-0 flex-1 bg-transparent py-2 px-4 text-base font-medium text-text-main placeholder:font-normal placeholder:text-text-secondary/65 focus:outline-none focus-visible:outline-none sm:min-h-[50px] sm:text-[17px]"
            />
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
            wrapperClassName="min-w-0 flex-1 sm:flex-none"
            className="min-h-[48px] w-full rounded-full sm:w-auto border-transparent bg-[#800F3A] hover:bg-[#52001F] px-3 text-xs font-bold text-white shadow-[0_6px_16px_-8px_rgba(128,15,58,0.45)] transition-transform hover:scale-[1.03]  disabled:opacity-50 disabled:hover:scale-100 sm:min-h-[50px] sm:px-6 sm:text-sm"
          />
          {onShare ? (
            <button
              type="button"
              onClick={onShare}
              disabled={shareDisabled}
              aria-label="Share"
              title="Share"
              data-testid="share-button"
              className="inline-flex min-h-[48px] min-w-[52px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-4 text-xs font-bold text-brand-primary transition-colors hover:border-brand-primary/50 hover:bg-bg-subtle disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[50px] sm:min-w-0 sm:px-5 sm:text-sm"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Share</span>
            </button>
          ) : null}
        </div>


        {/* Input utility row: Clear/Paste/Recent/More below the clean bar */}
        {simplified ? (
          <div
            data-testid="input-utility-bar"
            className="mt-2.5 flex min-w-0 flex-wrap items-center gap-1.5"
          >
            {value.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  inputRef.current?.focus();
                }}
                aria-label="Clear text"
                data-testid="clear-button"
                className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
              >
                <X className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                Clear
              </button>
            ) : null}
            {onPaste ? (
              <button
                type="button"
                onClick={onPaste}
                aria-label="Paste from clipboard"
                title="Paste"
                data-testid="paste-button"
                className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
              >
                <ClipboardPaste className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                Paste
              </button>
            ) : null}
            <ControlMenu
              testId="recent-history-menu"
              ariaLabel="Recent texts"
              buttonClassName="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
              label={(
                <>
                  <Clock className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                  Recent
                </>
              )}
            >
              {(close) => (
                <div data-testid="recent-history-bar">
                  {recentInputs.length > 0 ? (
                    <>
                      {recentInputs.slice(0, 5).map((entry, idx) => (
                        <button
                          key={`${entry}-${idx}`}
                          type="button"
                          role="menuitem"
                          data-testid={`recent-history-item-${idx}`}
                          onClick={() => {
                            onSelectRecent(entry);
                            close();
                          }}
                          className={controlMenuItemClass}
                        >
                          <Clock className="menu-icon" aria-hidden="true" />
                          <span className="min-w-0 truncate">{entry}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        role="menuitem"
                        data-testid="clear-recent-history"
                        onClick={() => {
                          onClearRecentHistory();
                          close();
                        }}
                        className="menu-item menu-muted"
                      >
                        Clear
                      </button>
                    </>
                  ) : (
                    <p className="menu-muted px-3 py-2 text-sm">
                      No recent texts yet
                    </p>
                  )}
                </div>
              )}
            </ControlMenu>
            <ControlMenu
              testId="input-more-menu"
              ariaLabel="More input actions"
              buttonClassName="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
              label={(
                <>
                  <MoreHorizontal className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                  More
                </>
              )}
            >
              {(close) => (
                <>
                  {onRandomExample ? (
                    <button
                      type="button"
                      role="menuitem"
                      data-testid="random-example-button"
                      onClick={() => {
                        onRandomExample();
                        close();
                      }}
                      className={controlMenuItemClass}
                    >
                      <Dices className="menu-icon" aria-hidden="true" />
                      Random example
                    </button>
                  ) : null}
                  {onCopyInvisible ? (
                    <button
                      type="button"
                      role="menuitem"
                      data-testid="copy-invisible-button"
                      title="Copies the invisible Hangul filler character gamers use as a space in names"
                      onClick={() => {
                        onCopyInvisible();
                        close();
                      }}
                      className={controlMenuItemClass}
                    >
                      <EyeOff className="menu-icon" aria-hidden="true" />
                      Copy invisible space (gaming name)
                    </button>
                  ) : null}
                  {onPlainText ? (
                    <button
                      type="button"
                      role="menuitem"
                      data-testid="plain-text-button"
                      title="Convert fancy Unicode text in the box back to normal plain text"
                      onClick={() => {
                        onPlainText();
                        close();
                      }}
                      className={controlMenuItemClass}
                    >
                      <Eraser className="menu-icon" aria-hidden="true" />
                      Fancy → Plain text
                    </button>
                  ) : null}
                </>
              )}
            </ControlMenu>
            <span
              data-testid="character-count"
              className={`ml-auto shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap tabular-nums sm:text-xs ${
                isAtLimit
                  ? "bg-bg-subtle text-brand-primary ring-1 ring-brand-primary/25"
                  : "bg-bg-subtle/80 text-text-secondary"
              }`}
            >
              {characterCount.toLocaleString("en-US")} /{" "}
              {MAX_INPUT_LENGTH.toLocaleString("en-US")}
            </span>
          </div>
        ) : null}

        {footer}

        {/* Utility actions: paste, random example, invisible space, plain-text decode */}
        {!simplified ? (
          <div
            data-testid="input-utility-bar"
            className="mt-2.5 flex min-w-0 flex-wrap items-center gap-1.5 pb-0.5"
          >
            {value.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  inputRef.current?.focus();
                }}
                aria-label="Clear text"
                data-testid="clear-button"
                className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
              >
                <X className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                Clear
              </button>
            ) : null}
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
            <span
              data-testid="character-count"
              className={`ml-auto shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap tabular-nums sm:text-xs ${
                isAtLimit
                  ? "bg-bg-subtle text-brand-primary ring-1 ring-brand-primary/25"
                  : "bg-bg-subtle/80 text-text-secondary"
              }`}
            >
              {characterCount.toLocaleString("en-US")} /{" "}
              {MAX_INPUT_LENGTH.toLocaleString("en-US")}
            </span>
          </div>
        ) : null}

        {/* Recent History chip strip (appears only when saved entries exist in localStorage) */}
        {!simplified && recentInputs.length > 0 ? (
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
              className="ml-1 shrink-0 cursor-pointer rounded-full px-2 py-1 text-xs font-medium text-text-secondary transition-colors hover:text-brand-primary"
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
