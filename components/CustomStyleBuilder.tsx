"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Sparkles, Wand2 } from "lucide-react";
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
 * Full-width Horizontal 2-Pane Custom Style Builder Workbench.
 * - Clean single-line top bar with Reset pinned right (zero orphan wrapping).
 * - Left pane: Dedicated live preview stage + primary Copy CTA + text/alphabet inputs.
 * - Right pane: Spacious, neatly sectioned presets, borders, prefix/suffix, and symbol pickers.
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
      className="results-list-surface min-w-0 overflow-hidden rounded-3xl border border-border-subtle bg-bg-card"
    >
      {/* Top Workbench Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bg-subtle text-brand-primary"
          >
            <Wand2 className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3
              id="custom-builder-heading"
              className="font-heading text-base font-bold tracking-tight text-text-main sm:text-lg"
            >
              Custom Style Builder
            </h3>
            <p className="text-xs text-text-secondary sm:text-[13px]">
              Combine borders, prefixes, suffixes, accent symbols, and Unicode
              alphabets live.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          data-testid="custom-builder-reset"
          className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3.5 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary hover:bg-bg-subtle hover:text-brand-primary"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Horizontal 2-Pane Studio Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[390px_minmax(0,1fr)]">
        {/* Left Pane: Live Preview Stage & Text Inputs */}
        <div className="flex flex-col justify-between gap-5 border-b border-border-subtle bg-[#FFF8FB] p-5 sm:p-6 lg:border-r lg:border-b-0">
          {/* Elevated Live Output Stage */}
          <div className="space-y-4 rounded-2xl border border-border-subtle bg-bg-card p-5 text-center shadow-2xs">
            <p className="text-[10px] font-bold tracking-[0.12em] text-text-secondary uppercase">
              Live Preview
            </p>
            <div className="flex min-h-[76px] items-center justify-center px-2">
              <p
                data-testid="custom-builder-output"
                className="font-unicode-preview text-2xl leading-snug font-medium break-words text-text-main sm:text-[26px]"
              >
                {combinedOutput || "Enter text below…"}
              </p>
            </div>
            <CopyButton
              text={combinedOutput}
              label="Copy Custom"
              copiedLabel="Copied ✓"
              ariaLabel="Copy Custom decorated text"
              variant="primary"
              size="md"
              fullWidth
              testId="custom-builder-copy"
              className="rounded-full font-semibold"
            />
          </div>

          {/* Text & Alphabet Controls */}
          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="custom-builder-input"
                className="mb-1.5 block text-xs font-semibold text-text-secondary"
              >
                Your text{" "}
                <span className="font-normal opacity-80">
                  (original stays intact)
                </span>
              </label>
              <input
                id="custom-builder-input"
                type="text"
                maxLength={120}
                value={baseText}
                onChange={(e) => setBaseText(e.target.value)}
                data-testid="custom-builder-input"
                className="min-h-11 w-full rounded-xl border border-border-subtle bg-bg-card px-3.5 text-sm font-medium text-text-main transition-colors focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="custom-builder-style"
                className="mb-1.5 block text-xs font-semibold text-text-secondary"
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
                className="min-h-11 w-full rounded-xl border border-border-subtle bg-bg-card px-3 text-sm text-text-main transition-colors focus:border-brand-primary focus:outline-none"
              >
                {BUILDER_BASE_STYLE_IDS.map((id) => {
                  const found = TEXT_STYLES.find((s) => s.id === id);
                  return (
                    <option key={id} value={id}>
                      {id === "plain"
                        ? "Plain (Keep Original Script)"
                        : found?.name}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </div>

        {/* Right Pane: Structured Customization Controls */}
        <div className="divide-y divide-border-subtle/75 bg-bg-card p-5 sm:p-6">
          {/* 1. Quick Presets */}
          <div className="space-y-2.5 pb-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.04em] text-text-secondary uppercase">
              <Sparkles
                className="h-3.5 w-3.5 text-brand-primary"
                aria-hidden="true"
              />
              <span>Quick Presets</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {BUILDER_DECORATION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  data-testid={`builder-preset-${preset.id}`}
                  className={cn(
                    "min-h-9 cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition-colors",
                    activePresetId === preset.id
                      ? "border-[#800F3A] bg-[#800F3A] text-white"
                      : "border-border-subtle bg-[#FFF8FB] text-text-main hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary",
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Border Frame */}
          <div className="space-y-2.5 py-4">
            <p className="text-xs font-bold tracking-[0.04em] text-text-secondary uppercase">
              Border Frame
            </p>
            <div className="flex flex-wrap gap-2">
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
                    "min-h-9 cursor-pointer rounded-xl border px-3 text-xs font-medium transition-colors",
                    borderId === border.id
                      ? "border-[#800F3A] bg-[#800F3A] text-white"
                      : "border-border-subtle bg-[#FFF8FB] text-text-main hover:border-brand-primary/45 hover:bg-bg-subtle",
                  )}
                >
                  {border.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Prefix & Suffix */}
          <div className="grid gap-5 py-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-bold tracking-[0.04em] text-text-secondary uppercase">
                Prefix
              </p>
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
                      "min-h-9 min-w-9 cursor-pointer rounded-xl border px-2.5 text-xs font-medium transition-colors",
                      prefix === p
                        ? "border-[#800F3A] bg-[#800F3A] text-white"
                        : "border-border-subtle bg-[#FFF8FB] text-text-main hover:border-brand-primary/45 hover:bg-bg-subtle",
                    )}
                  >
                    {p.trim() || "None"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold tracking-[0.04em] text-text-secondary uppercase">
                Suffix
              </p>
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
                      "min-h-9 min-w-9 cursor-pointer rounded-xl border px-2.5 text-xs font-medium transition-colors",
                      suffix === s
                        ? "border-[#800F3A] bg-[#800F3A] text-white"
                        : "border-border-subtle bg-[#FFF8FB] text-text-main hover:border-brand-primary/45 hover:bg-bg-subtle",
                    )}
                  >
                    {s.trim() || "None"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Accent Symbols */}
          <div className="space-y-2.5 pt-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold tracking-[0.04em] text-text-secondary uppercase">
                Accent Symbols
              </p>
              <span className="rounded-full bg-bg-subtle px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary tabular-nums">
                {selectedSymbols.length} / 3 selected
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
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
                        ? "border-[#800F3A] bg-[#800F3A] text-white"
                        : "border-border-subtle bg-[#FFF8FB] text-text-main hover:border-brand-primary/45 hover:bg-bg-subtle",
                    )}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
