"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Heart, Search, Shuffle, Sparkles, X } from "lucide-react";
import { CompatibilityChecker } from "@/components/CompatibilityChecker";
import { CopyButton } from "@/components/CopyButton";
import {
  GAMING_CATEGORIES,
  GAMING_PREFIXES,
  GAMING_SUFFIXES,
  GAMING_SYMBOLS,
  generateGamingNames,
  type GamingCategoryId,
} from "@/lib/generators/gaming";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";
import { safeGetStorageItem, safeSetStorageItem } from "@/lib/utils/storage";
import type { CompatibilityTargetId } from "@/types/compatibility";

const GAMING_FAVS_KEY = "lingojam:gaming-favorites:v1";

interface GamingNameGeneratorProps {
  defaultCategory?: GamingCategoryId | "all";
  defaultCompatTarget?: CompatibilityTargetId;
  inputPlaceholder?: string;
}

/**
 * PRD Section 7 — Interactive Gaming Name Generator.
 * Supports all 9 gaming categories, custom prefix/suffix/symbol combinators,
 * shuffle, one-click copy + toast, localStorage Favorites, and honest compatibility checker.
 */
export function GamingNameGenerator({
  defaultCategory = "all",
  defaultCompatTarget = "free-fire",
  inputPlaceholder = "Enter your gamer tag or squad name...",
}: GamingNameGeneratorProps) {
  const [nameInput, setNameInput] = useState<string>("");
  const [category, setCategory] = useState<GamingCategoryId | "all">(
    defaultCategory,
  );
  const [prefix, setPrefix] = useState<string>("");
  const [suffix, setSuffix] = useState<string>("");
  const [symbol, setSymbol] = useState<string>("");
  const [shuffleOffset, setShuffleOffset] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    const raw = safeGetStorageItem(GAMING_FAVS_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === "string")
        : [];
    } catch {
      return [];
    }
  });

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  }, []);

  const hasInput = nameInput.trim().length > 0;

  const generatedNames = useMemo(
    () =>
      generateGamingNames(nameInput, {
        category,
        prefix,
        suffix,
        symbol,
        shuffleOffset,
      }),
    [nameInput, category, prefix, suffix, symbol, shuffleOffset],
  );

  const toggleFavorite = useCallback((outputText: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(outputText);
      const next = exists
        ? prev.filter((item) => item !== outputText)
        : [outputText, ...prev].slice(0, 30);
      safeSetStorageItem(GAMING_FAVS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleCopy = useCallback(
    async (id: string, outputText: string) => {
      const res = await copyTextToClipboard(outputText);
      if (res.ok) {
        setCopiedId(id);
        showToast("Copied ✓");
        setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1600);
      }
    },
    [showToast],
  );

  const firstGeneratedOutput = generatedNames[0]?.output ?? "亗 𝐒𝐡𝐚𝐝𝐨𝐰 亗";

  return (
    <div className="w-full">
      {/* Live Input Bar (scrolls with page; only navbar stays sticky) */}
      <div className="relative border-b border-border-subtle/85 bg-[#FAFAF7]">
        <div className="mx-auto max-w-[1280px] px-3 py-2.5 sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="command-bar-surface relative flex min-w-0 flex-1 items-center rounded-2xl border border-[#0F0F14]/[0.1] bg-white transition-colors focus-within:border-[#0F0F14]/[0.24]">
              <label htmlFor="gaming-name-input" className="sr-only">
                Enter your gaming name
              </label>
              <Search
                className="ml-3 h-4 w-4 shrink-0 text-text-secondary sm:ml-4"
                aria-hidden="true"
              />
              <input
                id="gaming-name-input"
                type="text"
                maxLength={60}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                data-testid="gaming-name-input"
                placeholder={inputPlaceholder}
                spellCheck={false}
                autoComplete="off"
                className="min-h-12 min-w-0 flex-1 bg-transparent py-2.5 pr-1 pl-2 text-base text-text-main placeholder:text-text-secondary/65 focus:outline-none focus-visible:outline-none sm:pl-3"
              />
              {nameInput.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setNameInput("")}
                  aria-label="Clear gaming name"
                  data-testid="gaming-clear-button"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-text-secondary hover:bg-bg-subtle hover:text-text-main"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
              <span className="shrink-0 pr-3 text-xs font-medium tabular-nums text-text-secondary">
                {nameInput.length} / 60
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShuffleOffset((prev) => prev + 2)}
              disabled={!hasInput}
              data-testid="gaming-shuffle-button"
              className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle bg-white px-3.5 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary hover:bg-[#F3F1FF] hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
            >
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Shuffle</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="mx-auto max-w-[1280px] space-y-6 px-3 pt-5 pb-10 sm:px-6 sm:pt-6">
        {!hasInput ? (
          <section
            data-testid="gaming-empty-state"
            className="results-list-surface mx-auto flex max-w-2xl flex-col items-center justify-center rounded-2xl border border-[#0F0F14]/[0.08] bg-white px-6 py-12 text-center sm:py-16"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F1FF] text-brand-primary">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-heading text-lg font-bold text-text-main sm:text-xl">
              Enter your gamer tag above to generate stylish names
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-text-secondary">
              Explore 9 gaming categories, customize prefixes, suffixes, and
              emblem symbols, copy in one click, and check game compatibility.
            </p>
          </section>
        ) : (
          <>
            {/* 9 Gaming Category Pills */}
            <nav
              aria-label="Gaming name categories"
              data-testid="gaming-categories"
              className="tabs-scroll-hidden flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            >
              <button
                type="button"
                onClick={() => setCategory("all")}
                aria-pressed={category === "all"}
                data-testid="gaming-cat-all"
                className={cn(
                  "inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full px-3.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm",
                  category === "all"
                    ? "bg-brand-primary text-white"
                    : "border border-border-subtle bg-white text-text-main hover:border-brand-primary/45 hover:bg-[#F3F1FF]",
                )}
              >
                All Categories
              </button>
              {GAMING_CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    aria-pressed={isSelected}
                    data-testid={`gaming-cat-${cat.id}`}
                    className={cn(
                      "inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full px-3.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm",
                      isSelected
                        ? "bg-brand-primary text-white"
                        : "border border-border-subtle bg-white text-text-main hover:border-brand-primary/45 hover:bg-[#F3F1FF]",
                    )}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </nav>

            {/* Prefix / Symbol / Suffix Customizer Bar */}
            <div className="grid gap-3 rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="gaming-prefix-select"
                  className="mb-1 block text-xs font-semibold text-text-secondary"
                >
                  Prefix
                </label>
                <select
                  id="gaming-prefix-select"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value)}
                  data-testid="gaming-prefix-select"
                  className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3 text-sm text-text-main"
                >
                  {GAMING_PREFIXES.map((opt) => (
                    <option key={opt.label} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="gaming-symbol-select"
                  className="mb-1 block text-xs font-semibold text-text-secondary"
                >
                  Accent Symbol
                </label>
                <select
                  id="gaming-symbol-select"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  data-testid="gaming-symbol-select"
                  className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3 text-sm text-text-main"
                >
                  {GAMING_SYMBOLS.map((opt) => (
                    <option key={opt.label} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="gaming-suffix-select"
                  className="mb-1 block text-xs font-semibold text-text-secondary"
                >
                  Suffix
                </label>
                <select
                  id="gaming-suffix-select"
                  value={suffix}
                  onChange={(e) => setSuffix(e.target.value)}
                  data-testid="gaming-suffix-select"
                  className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3 text-sm text-text-main"
                >
                  {GAMING_SUFFIXES.map((opt) => (
                    <option key={opt.label} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Generated Gaming Name Cards (4 cols desktop, 2 tablet, 1 mobile) */}
            <div
              data-testid="gaming-results-grid"
              className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 lg:grid-cols-4"
            >
              {generatedNames.map((item) => {
                const isCopied = copiedId === item.id;
                const isFav = favorites.includes(item.output);
                return (
                  <article
                    key={item.id}
                    data-testid={`gaming-card-${item.id}`}
                    onClick={() => void handleCopy(item.id, item.output)}
                    className={cn(
                      "flex h-full min-h-[172px] cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border p-4 transition-all duration-200",
                      isCopied
                        ? "border-brand-primary/50 bg-[#F3F1FF]"
                        : "border-[#0F0F14]/[0.08] bg-white shadow-[0_1px_2px_rgba(15,15,20,0.04)] hover:-translate-y-0.5 hover:border-brand-primary/45 hover:bg-[#FAF9FF]",
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-[11px] font-semibold tracking-[0.06em] text-text-secondary uppercase">
                        {item.label}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(item.output);
                        }}
                        aria-pressed={isFav}
                        aria-label={
                          isFav
                            ? `Remove ${item.label} from saved gaming names`
                            : `Save ${item.label} to favorites`
                        }
                        className={cn(
                          "-mt-2 -mr-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors",
                          isFav
                            ? "text-brand-primary"
                            : "text-text-secondary/65 hover:text-brand-primary",
                        )}
                      >
                        <Heart
                          className={cn("h-4 w-4", isFav ? "fill-current" : "")}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <p
                      data-testid={`gaming-output-${item.id}`}
                      className="font-unicode-preview py-2 text-center text-lg font-medium break-words text-text-main"
                    >
                      {item.output}
                    </p>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCopy(item.id, item.output);
                      }}
                      className={cn(
                        "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors",
                        isCopied
                          ? "border-brand-primary bg-brand-primary text-white"
                          : "border-border-subtle bg-white text-text-secondary hover:border-brand-primary hover:text-brand-primary",
                      )}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied ✓</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>

            {/* Saved Gaming Favorites Shelf */}
            {favorites.length > 0 ? (
              <section
                aria-label="Saved gaming name favorites"
                className="space-y-3 rounded-2xl border border-border-subtle bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-sm font-bold text-text-main">
                    Saved Gaming Names ({favorites.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setFavorites([]);
                      safeSetStorageItem(GAMING_FAVS_KEY, "[]");
                    }}
                    className="cursor-pointer text-xs font-medium text-text-secondary hover:text-brand-primary"
                  >
                    Clear saved
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {favorites.map((fav) => (
                    <div
                      key={fav}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-[#FAFAF7] px-3 py-1.5 text-sm"
                    >
                      <span className="font-unicode-preview text-text-main">
                        {fav}
                      </span>
                      <CopyButton
                        text={fav}
                        label="Copy"
                        ariaLabel={`Copy saved gaming name ${fav}`}
                        variant="ghost"
                        size="sm"
                      />
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* PRD Section 5.3 — Accessibility Warning + Plain-Text Copy */}
            <p
              data-testid="accessibility-warning"
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-text-secondary"
            >
              <span>
                Fancy Unicode text may not be accessible to screen readers. For
                important information, use normal readable text.
              </span>
              <CopyButton
                text={nameInput}
                label="Copy plain text"
                copiedLabel="Plain text copied ✓"
                ariaLabel="Copy plain gaming name"
                variant="link"
                onCopied={(ok) => {
                  if (ok) showToast("Plain text copied ✓");
                }}
              />
            </p>
          </>
        )}

        {/* Built-in Honest Compatibility Checker */}
        <CompatibilityChecker
          defaultTarget={defaultCompatTarget}
          initialText={firstGeneratedOutput}
        />
      </div>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="copy-toast"
          data-floating-toast="true"
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex items-center gap-2 rounded-full bg-[#0F0F14] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-brand-primary"
          />
          <span>{toast}</span>
        </div>
      ) : null}
    </div>
  );
}

