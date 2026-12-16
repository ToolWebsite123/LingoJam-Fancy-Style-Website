"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Eraser, ImageDown } from "lucide-react";
import {
  URDU_ALPHABET,
  URDU_CATEGORY_LABELS,
  URDU_NON_JOINERS_EXAMPLE,
  URDU_TRY_PRESETS,
  URDU_VARIANTS,
  containsArabicScript,
  getUrduVariantsByCategory,
  type UrduVariantCategory,
} from "@/lib/urdu/urdu";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { downloadStylePng } from "@/lib/utils/pngExport";
import { cn } from "@/lib/utils/cn";

const CATEGORIES: readonly (UrduVariantCategory | "all")[] = [
  "all",
  "kashida",
  "frames",
  "ornaments",
  "islamic",
  "brackets",
];

/**
 * Urdu Stylish Text tool: RTL input, kashida/frame/ornament variants as
 * copy cards (same compact card UI as the other tool pages), TRY presets,
 * an Urdu alphabet grid, and per-card PNG download rendered with the
 * device's own Urdu font (no Nastaliq webfont is bundled, so the PNG
 * honestly uses whatever Urdu font the visitor's device provides).
 */
export function UrduStylishText() {
  const [text, setText] = useState("احمد");
  const [category, setCategory] = useState<UrduVariantCategory | "all">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const variants = useMemo(
    () => getUrduVariantsByCategory(category),
    [category],
  );
  const hasUrdu = containsArabicScript(text);

  const showFeedback = (message: string) => {
    setFeedback(message);
    window.setTimeout(() => setFeedback(null), 2200);
  };

  const copy = async (id: string, value: string) => {
    const result = await copyTextToClipboard(value);
    if (result.ok) {
      setCopiedId(id);
      showFeedback("Copied ✓ — paste it anywhere");
      window.setTimeout(() => setCopiedId(null), 1600);
    } else {
      showFeedback("Copy blocked in this browser");
    }
  };

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all",
      active
        ? "border-transparent bg-[#800F3A] text-white shadow hover:bg-[#52001F]"
        : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
    );

  return (
    <section
      aria-label="Urdu stylish text generator"
      data-testid="urdu-stylish-text"
      className="space-y-5"
    >
      {/* RTL input */}
      <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
        <label
          htmlFor="urdu-input"
          className="text-xs font-bold tracking-wide text-text-secondary uppercase"
        >
          Your Urdu text — اپنا اردو متن لکھیں
        </label>
        <div className="mt-2 flex items-stretch gap-2">
          <input
            id="urdu-input"
            data-testid="urdu-input"
            type="text"
            dir="rtl"
            lang="ur"
            value={text}
            maxLength={200}
            onChange={(e) => setText(e.target.value)}
            placeholder="یہاں نام یا جملہ لکھیں…"
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-border-subtle bg-bg-main px-4 text-right text-xl text-text-main outline-none focus:border-brand-primary/60"
          />
          <button
            type="button"
            data-testid="urdu-clear"
            aria-label="Clear Urdu text"
            onClick={() => setText("")}
            className="inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
          >
            <Eraser className="h-4 w-4" aria-hidden="true" />
            Clear
          </button>
        </div>

        <div
          className="mt-3 flex flex-wrap items-center gap-1.5"
          aria-label="Try an Urdu name or phrase"
          data-testid="urdu-try-presets"
        >
          <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
            Try:
          </span>
          {URDU_TRY_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              dir="rtl"
              lang="ur"
              data-testid={`urdu-try-${preset}`}
              onClick={() => setText(preset)}
              className={cn(
                chip(text === preset),
                "text-sm font-medium normal-case",
              )}
            >
              {preset}
            </button>
          ))}
        </div>

        {text.trim() && !hasUrdu ? (
          <p
            role="note"
            data-testid="urdu-no-arabic-note"
            className="mt-3 rounded-xl border border-border-subtle bg-bg-subtle px-3 py-2 text-[13px] text-text-secondary"
          >
            This text has no Urdu/Arabic letters yet, so kashida stretching
            has nothing to stretch — frames and ornaments still apply. Type
            Urdu above (or tap a Try preset) for the full effect.
          </p>
        ) : null}

        <p className="mt-3 text-[13px] leading-relaxed text-text-secondary">
          Kashida (ـ) is inserted only between letters that actually join.
          Non-joining letters such as{" "}
          <span dir="rtl" lang="ur" className="font-medium text-text-main">
            {URDU_NON_JOINERS_EXAMPLE}
          </span>{" "}
          are never stretched across, and لا / اللہ are left untouched, so
          your words stay readable. Copy-and-paste text cannot change the
          Urdu typeface itself — these styles decorate your own letters.
        </p>
      </div>

      {/* Category filter */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="tablist"
        aria-label="Urdu style categories"
        data-testid="urdu-categories"
      >
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            data-testid={`urdu-category-${cat}`}
            onClick={() => setCategory(cat)}
            className={chip(category === cat)}
          >
            {URDU_CATEGORY_LABELS[cat]} (
            {cat === "all"
              ? URDU_VARIANTS.length
              : getUrduVariantsByCategory(cat).length}
            )
          </button>
        ))}
      </div>

      {/* Copy cards */}
      <ul
        className="grid gap-2.5 sm:grid-cols-2"
        data-testid="urdu-variant-cards"
      >
        {variants.map((variant) => {
          const output = text.trim() ? variant.transform(text) : "";
          return (
            <li
              key={variant.id}
              data-testid={`urdu-card-${variant.id}`}
              className="flex min-h-[68px] items-center gap-3 rounded-2xl border border-border-subtle bg-bg-card px-4 py-3 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)]"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
                  {variant.name}
                </p>
                <p
                  dir="rtl"
                  lang="ur"
                  data-testid={`urdu-output-${variant.id}`}
                  className="truncate text-right text-xl leading-relaxed text-text-main"
                >
                  {output || "یہاں نتیجہ آئے گا"}
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-1.5">
                <button
                  type="button"
                  data-testid={`urdu-copy-${variant.id}`}
                  aria-label={`Copy ${variant.name} style`}
                  disabled={!output}
                  onClick={() => void copy(variant.id, output)}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copiedId === variant.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copiedId === variant.id ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  data-testid={`urdu-png-${variant.id}`}
                  aria-label={`Download ${variant.name} as PNG image`}
                  disabled={!output}
                  onClick={() => {
                    const ok = downloadStylePng(output, `Urdu ${variant.name}`);
                    showFeedback(
                      ok
                        ? "PNG downloaded ✓ (rendered with your device Urdu font)"
                        : "PNG download unavailable in this browser",
                    );
                  }}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                  PNG
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Urdu alphabet */}
      <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
        <h2 className="text-lg font-bold text-text-main">
          Urdu Alphabet — اردو حروف تہجی
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Tap a letter to add it to your text above, or copy the full
          alphabet.
        </p>
        <div
          dir="rtl"
          lang="ur"
          data-testid="urdu-alphabet"
          className="mt-3 flex flex-wrap gap-1.5"
        >
          {URDU_ALPHABET.map((letter) => (
            <button
              key={letter}
              type="button"
              data-testid={`urdu-letter-${letter}`}
              aria-label={`Add Urdu letter ${letter}`}
              onClick={() => setText((prev) => prev + letter)}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-bg-main text-xl text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
            >
              {letter}
            </button>
          ))}
        </div>
        <button
          type="button"
          data-testid="urdu-copy-alphabet"
          onClick={() => void copy("alphabet", URDU_ALPHABET.join(" "))}
          className="mt-3 inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
        >
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          Copy full alphabet
        </button>
      </div>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="urdu-toast"
          data-floating-toast="true"
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#52001F] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#F294B4]" aria-hidden="true" />
          {feedback}
        </div>
      ) : null}
    </section>
  );
}
