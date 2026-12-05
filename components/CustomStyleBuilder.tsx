"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import {
  BUILDER_BASE_STYLE_IDS,
  BUILDER_BORDERS,
  BUILDER_DECORATION_PRESETS,
  BUILDER_PREFIXES,
  BUILDER_SUFFIXES,
  BUILDER_SYMBOLS,
  composeCustomStyledText,
  type BuilderDecorationPreset,
} from "@/lib/generators/custom-builder";
import { TEXT_STYLES } from "@/lib/unicode/registry";
import { cn } from "@/lib/utils/cn";

/**
 * PRD Section 8 (Phase C) — Complete Custom Style Builder.
 * Combines borders, prefixes, suffixes, multiple symbol accents (up to 3),
 * one-click decoration combinations, and Unicode alphabets without ever
 * mutating the user's original input text.
 */
export function CustomStyleBuilder() {
  const [baseText, setBaseText] = useState<string>("Player");
  const [baseStyleId, setBaseStyleId] = useState<string>("plain");
  const [borderId, setBorderId] = useState<string>("wings");
  const [prefix, setPrefix] = useState<string>("");
  const [suffix, setSuffix] = useState<string>("");
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>([]);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const combinedOutput = useMemo(
    () =>
      composeCustomStyledText({
        baseText,
        baseStyleId,
        borderId,
        prefix,
        suffix,
        selectedSymbols,
      }),
    [baseText, baseStyleId, borderId, prefix, suffix, selectedSymbols],
  );

  function toggleSymbol(sym: string) {
    setActivePresetId(null);
    setSelectedSymbols((prev) =>
      prev.includes(sym)
        ? prev.filter((s) => s !== sym)
        : [...prev, sym].slice(0, 3),
    );
  }

  function applyPreset(preset: BuilderDecorationPreset) {
    setActivePresetId(preset.id);
    setBaseStyleId(preset.baseStyleId);
    setBorderId(preset.borderId);
    setPrefix(preset.prefix);
    setSuffix(preset.suffix);
    setSelectedSymbols([...preset.symbols]);
  }

  function handleReset() {
    setBaseText("Player");
    setBaseStyleId("plain");
    setBorderId("wings");
    setPrefix("");
    setSuffix("");
    setSelectedSymbols([]);
    setActivePresetId(null);
  }

  return (
    <section
      aria-labelledby="custom-builder-heading"
      data-testid="custom-style-builder"
      className="results-list-surface min-w-0 space-y-5 rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2
            id="custom-builder-heading"
            className="font-heading text-lg font-bold tracking-tight text-text-main sm:text-xl"
          >
            Custom Style Builder
          </h2>
          <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
            Combine borders, prefixes, suffixes, accent symbols (up to 3), and
            Unicode alphabets live — your original input stays intact.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          data-testid="custom-builder-reset"
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle bg-white px-3 text-xs font-semibold text-text-secondary hover:border-brand-primary hover:text-brand-primary"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Live Preview Box */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-brand-primary/25 bg-[#F3F1FF]/70 p-4 sm:flex-row sm:px-5">
        <p
          data-testid="custom-builder-output"
          className="font-unicode-preview min-w-0 flex-1 text-center text-xl font-medium break-words text-text-main sm:text-left sm:text-2xl"
        >
          {combinedOutput || "Enter text below…"}
        </p>
        <CopyButton
          text={combinedOutput}
          label="Copy Custom"
          copiedLabel="Copied ✓"
          ariaLabel="Copy Custom decorated text"
          testId="custom-builder-copy"
        />
      </div>

      {/* Text + Base Alphabet */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="custom-builder-input"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Your text (original never mutated)
          </label>
          <input
            id="custom-builder-input"
            type="text"
            maxLength={120}
            value={baseText}
            onChange={(e) => setBaseText(e.target.value)}
            data-testid="custom-builder-input"
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3.5 text-sm text-text-main focus:border-border-strong focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="custom-builder-style"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Letter style
          </label>
          <select
            id="custom-builder-style"
            value={baseStyleId}
            onChange={(e) => {
              setActivePresetId(null);
              setBaseStyleId(e.target.value);
            }}
            data-testid="custom-builder-style"
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3 text-sm text-text-main"
          >
            {BUILDER_BASE_STYLE_IDS.map((id) => {
              const found = TEXT_STYLES.find((s) => s.id === id);
              return (
                <option key={id} value={id}>
                  {id === "plain" ? "Plain (Keep Original Script)" : found?.name}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Quick Decoration Combinations */}
      <div className="space-y-1.5">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
          <Sparkles className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
          <span>Decoration combinations</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {BUILDER_DECORATION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              data-testid={`builder-preset-${preset.id}`}
              className={cn(
                "min-h-9 cursor-pointer rounded-full border px-3 text-xs font-semibold transition-colors",
                activePresetId === preset.id
                  ? "border-brand-primary bg-brand-primary text-white"
                  : "border-border-subtle bg-[#FAFAF7] text-text-main hover:border-brand-primary/50 hover:bg-[#F3F1FF] hover:text-brand-primary",
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Border Selection */}
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-text-secondary">
          Border frame
        </p>
        <div className="flex flex-wrap gap-1.5">
          {BUILDER_BORDERS.map((border) => (
            <button
              key={border.id}
              type="button"
              onClick={() => {
                setActivePresetId(null);
                setBorderId(border.id);
              }}
              data-testid={`builder-border-${border.id}`}
              className={cn(
                "min-h-9 cursor-pointer rounded-lg border px-2.5 text-xs font-medium transition-colors",
                borderId === border.id
                  ? "border-brand-primary bg-brand-primary text-white"
                  : "border-border-subtle bg-[#FAFAF7] text-text-main hover:border-brand-primary/50",
              )}
            >
              {border.label}
            </button>
          ))}
        </div>
      </div>

      {/* Prefix & Suffix Pickers */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-text-secondary">Prefix</p>
          <div className="flex flex-wrap gap-1.5">
            {BUILDER_PREFIXES.map((p) => (
              <button
                key={p || "none-p"}
                type="button"
                onClick={() => {
                  setActivePresetId(null);
                  setPrefix(p);
                }}
                data-testid={`builder-prefix-${p.trim() || "none"}`}
                className={cn(
                  "min-h-9 min-w-9 cursor-pointer rounded-lg border px-2.5 text-xs font-medium transition-colors",
                  prefix === p
                    ? "border-brand-primary bg-brand-primary text-white"
                    : "border-border-subtle bg-[#FAFAF7] text-text-main hover:border-brand-primary/50",
                )}
              >
                {p.trim() || "None"}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-text-secondary">Suffix</p>
          <div className="flex flex-wrap gap-1.5">
            {BUILDER_SUFFIXES.map((s) => (
              <button
                key={s || "none-s"}
                type="button"
                onClick={() => {
                  setActivePresetId(null);
                  setSuffix(s);
                }}
                data-testid={`builder-suffix-${s.trim() || "none"}`}
                className={cn(
                  "min-h-9 min-w-9 cursor-pointer rounded-lg border px-2.5 text-xs font-medium transition-colors",
                  suffix === s
                    ? "border-brand-primary bg-brand-primary text-white"
                    : "border-border-subtle bg-[#FAFAF7] text-text-main hover:border-brand-primary/50",
                )}
              >
                {s.trim() || "None"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Multi-Symbol Accent Selector */}
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-text-secondary">
          Extra accent symbols (select up to 3)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {BUILDER_SYMBOLS.map((sym) => {
            const active = selectedSymbols.includes(sym);
            return (
              <button
                key={sym}
                type="button"
                aria-pressed={active}
                data-testid={`builder-symbol-${sym}`}
                onClick={() => toggleSymbol(sym)}
                className={cn(
                  "min-h-10 min-w-10 cursor-pointer rounded-xl border px-3 text-sm transition-colors",
                  active
                    ? "border-brand-primary bg-brand-primary text-white"
                    : "border-border-subtle bg-[#FAFAF7] text-text-main hover:border-brand-primary/50",
                )}
              >
                {sym}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
