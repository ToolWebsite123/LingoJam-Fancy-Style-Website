"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { reverseTextByMode } from "@/lib/converters";
import { splitGraphemes } from "@/lib/unicode/limits";
import { getStyleById } from "@/lib/unicode/registry";
import { toGlitch, toMirrorText, toZalgo } from "@/lib/unicode/transforms";
import { SYMBOL_PICKER_GROUPS } from "@/lib/unicode/utilities";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

/**
 * Dedicated merged-tool panels (v6 dedupe):
 * - Zalgo & Glitch intensity slider tool
 * - Mirror & Reverse 3-mode tabs tool
 * - Fancy Symbols library (click-to-copy, no text input)
 * - Instagram Bio Fonts section with 150-character bio preview
 * All reuse the existing conversion functions and copy helper unchanged.
 */

function useCopyToast() {
  const [toast, setToast] = useState<string | null>(null);
  async function copy(text: string, label = "Copied ✓") {
    if (!text) return;
    const res = await copyTextToClipboard(text);
    setToast(res.ok ? label : "Copy blocked by browser");
    window.setTimeout(() => setToast(null), 2200);
  }
  return { toast, copy };
}

function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      data-floating-toast="true"
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#24121D] px-4 py-2 text-sm font-semibold text-white shadow-lg"
    >
      {message}
    </div>
  );
}

const inputClass =
  "w-full rounded-2xl border-2 border-brand-primary/40 bg-white px-4 py-3.5 text-base text-text-main placeholder:text-text-secondary/65 focus:border-brand-primary focus:outline-none";

function OutputCard({
  label,
  value,
  onCopy,
  testId,
}: {
  label: string;
  value: string;
  onCopy: (text: string) => void;
  testId: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={() => onCopy(value)}
      className="group w-full cursor-pointer rounded-2xl border border-border-subtle bg-white p-4 text-left transition-colors hover:border-brand-primary/50 hover:bg-[#FFF8FB]"
      aria-label={`Copy ${label} result`}
    >
      <span className="mb-1.5 flex items-center justify-between text-[11px] font-bold tracking-[0.06em] text-text-secondary uppercase">
        {label}
        <Copy
          className="h-3.5 w-3.5 text-text-secondary group-hover:text-brand-primary"
          aria-hidden="true"
        />
      </span>
      <span className="font-unicode-preview block min-h-8 text-xl break-words text-text-main">
        {value || "Type text above…"}
      </span>
    </button>
  );
}

/* ---------------- Zalgo & Glitch intensity tool ---------------- */

const INTENSITY_LEVELS = [
  { label: "Light", zalgoMarks: 2, glitchMarks: 1 },
  { label: "Medium", zalgoMarks: 6, glitchMarks: 3 },
  { label: "Crazy", zalgoMarks: 10, glitchMarks: 6 },
] as const;

export function ZalgoGlitchTool({ placeholder }: { placeholder: string }) {
  const [input, setInput] = useState("Glitch Mode");
  const [intensity, setIntensity] = useState(1);
  const { toast, copy } = useCopyToast();
  const level = INTENSITY_LEVELS[intensity] ?? INTENSITY_LEVELS[1];

  const zalgo = useMemo(
    () => toZalgo(input, level.zalgoMarks),
    [input, level],
  );
  const glitch = useMemo(
    () => toGlitch(input, level.glitchMarks),
    [input, level],
  );

  return (
    <div className="mx-auto max-w-[1000px] space-y-5 px-3 pt-5 pb-10 sm:px-6">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholder}
        data-testid="zalgo-input"
        aria-label="Text to zalgo and glitch"
        className={inputClass}
      />

      <div className="rounded-2xl border border-border-subtle bg-white p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="zalgo-intensity"
            className="text-xs font-bold tracking-[0.06em] text-text-secondary uppercase"
          >
            Intensity
          </label>
          <span
            data-testid="zalgo-intensity-label"
            className="rounded-full bg-bg-subtle px-2.5 py-0.5 text-xs font-bold text-brand-primary"
          >
            {level.label}
          </span>
        </div>
        <input
          id="zalgo-intensity"
          type="range"
          min={0}
          max={2}
          step={1}
          value={intensity}
          onChange={(e) => setIntensity(Number(e.target.value))}
          data-testid="zalgo-intensity-slider"
          aria-label="Zalgo and glitch intensity: Light, Medium, or Crazy"
          className="w-full accent-[#800F3A]"
        />
        <div className="mt-1 flex justify-between text-xs font-semibold text-text-secondary">
          {INTENSITY_LEVELS.map((item, index) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setIntensity(index)}
              aria-pressed={intensity === index}
              className={cn(
                "cursor-pointer rounded-full px-2 py-0.5 transition-colors",
                intensity === index
                  ? "text-brand-primary"
                  : "hover:text-brand-primary",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-text-secondary">
          Combining marks stay capped at the safe limit of 10 per character,
          even on Crazy, so browsers and chat apps stay responsive.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <OutputCard
          label={`Zalgo · ${level.label}`}
          value={zalgo}
          onCopy={(t) => void copy(t)}
          testId="zalgo-output"
        />
        <OutputCard
          label={`Glitch · ${level.label}`}
          value={glitch}
          onCopy={(t) => void copy(t)}
          testId="glitch-output"
        />
      </div>
      <Toast message={toast} />
    </div>
  );
}

/* ---------------- Mirror & Reverse 3-mode tool ---------------- */

const MIRROR_MODES = [
  {
    id: "letters",
    label: "Reverse letters",
    hint: "The exact same letters, backwards: Hello → olleH.",
  },
  {
    id: "words",
    label: "Reverse words",
    hint: "Word order flips, each word stays readable.",
  },
  {
    id: "mirror",
    label: "Mirror (flipped characters)",
    hint: "Order reverses and letters become flipped mirror look-alikes.",
  },
] as const;

type MirrorMode = (typeof MIRROR_MODES)[number]["id"];

export function MirrorReverseTool({ placeholder }: { placeholder: string }) {
  const [input, setInput] = useState("Hello World");
  const [mode, setMode] = useState<MirrorMode>("mirror");
  const { toast, copy } = useCopyToast();

  const output = useMemo(() => {
    if (mode === "letters") return reverseTextByMode(input, "characters");
    if (mode === "words") return reverseTextByMode(input, "words");
    return toMirrorText(input);
  }, [input, mode]);

  const activeMode = MIRROR_MODES.find((m) => m.id === mode) ?? MIRROR_MODES[2];

  return (
    <div className="mx-auto max-w-[1000px] space-y-5 px-3 pt-5 pb-10 sm:px-6">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholder}
        data-testid="mirror-input"
        aria-label="Text to mirror or reverse"
        className={inputClass}
      />

      <div
        role="tablist"
        aria-label="Mirror and reverse modes"
        className="flex flex-wrap gap-1.5"
      >
        {MIRROR_MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={mode === item.id}
            data-testid={`mirror-mode-${item.id}`}
            onClick={() => setMode(item.id)}
            className={cn(
              "min-h-10 cursor-pointer rounded-full border px-4 text-sm font-semibold transition-colors",
              mode === item.id
                ? "border-[#800F3A] bg-[#800F3A] text-white"
                : "border-border-subtle bg-white text-text-main hover:border-brand-primary/50 hover:text-brand-primary",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <OutputCard
        label={activeMode.label}
        value={output}
        onCopy={(t) => void copy(t)}
        testId="mirror-output"
      />
      <p className="text-xs text-text-secondary">{activeMode.hint}</p>
      <Toast message={toast} />
    </div>
  );
}

/* ---------------- Fancy Symbols library (no text input) ---------------- */

export function SymbolLibrary() {
  const { toast, copy } = useCopyToast();
  const [copiedSymbol, setCopiedSymbol] = useState<string | null>(null);

  async function handleCopy(symbol: string) {
    await copy(symbol, `Copied ${symbol} ✓`);
    setCopiedSymbol(symbol);
    window.setTimeout(() => setCopiedSymbol(null), 1600);
  }

  return (
    <div
      data-testid="symbol-library"
      className="mx-auto max-w-[1000px] space-y-8 px-3 pt-6 pb-10 sm:px-6"
    >
      <p className="text-center text-sm text-text-secondary">
        Click any symbol to copy it. Want your text wrapped in frames instead?
        Use the Decorated Text Generator.
      </p>
      {SYMBOL_PICKER_GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={`symbols-${group.id}`}>
          <h2
            id={`symbols-${group.id}`}
            className="font-heading mb-3 text-lg font-bold text-text-main"
          >
            {group.label}
          </h2>
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {group.items.map((symbol) => (
              <li key={`${group.id}-${symbol}`}>
                <button
                  type="button"
                  data-testid="symbol-button"
                  data-symbol={symbol}
                  onClick={() => void handleCopy(symbol)}
                  aria-label={`Copy symbol ${symbol}`}
                  className={cn(
                    "flex min-h-14 w-full cursor-pointer items-center justify-center rounded-xl border px-1 text-xl transition-colors",
                    copiedSymbol === symbol
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-border-subtle bg-white text-text-main hover:border-brand-primary/50 hover:bg-[#FFF8FB]",
                  )}
                >
                  {copiedSymbol === symbol ? (
                    <Check className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <span className="font-unicode-preview">{symbol}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Toast message={toast} />
    </div>
  );
}

/* ---------------- Instagram Bio Fonts section ---------------- */

const BIO_STYLE_IDS = [
  "bold-sans",
  "script",
  "bold-script",
  "small-caps",
  "sans-italic",
  "bubble",
] as const;

const BIO_LIMIT = 150;

export function InstagramBioSection() {
  const [bioText, setBioText] = useState(
    "Digital Creator | Welcome to my feed",
  );
  const [styleId, setStyleId] = useState<string>("bold-sans");
  const { toast, copy } = useCopyToast();

  const style = getStyleById(styleId);
  const styledBio = useMemo(
    () => (style ? style.transform(bioText) : bioText),
    [style, bioText],
  );
  const charCount = splitGraphemes(styledBio).length;
  const overLimit = charCount > BIO_LIMIT;

  return (
    <section
      aria-labelledby="instagram-bio-heading"
      data-testid="instagram-bio-section"
      className="mx-auto max-w-[1000px] px-3 pb-10 sm:px-6"
    >
      <h2
        id="instagram-bio-heading"
        className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
      >
        Instagram Bio Fonts
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">
        Style your bio line and preview it exactly as it will sit on your
        profile. Instagram bios allow {BIO_LIMIT} characters — watch the
        counter, because some fancy Unicode letters count double.
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <label
            htmlFor="instagram-bio-input"
            className="block text-xs font-bold tracking-[0.06em] text-text-secondary uppercase"
          >
            Your bio text
          </label>
          <textarea
            id="instagram-bio-input"
            rows={3}
            value={bioText}
            onChange={(e) => setBioText(e.target.value)}
            data-testid="instagram-bio-input"
            placeholder="Type your Instagram bio line…"
            className={cn(inputClass, "resize-y")}
          />
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="instagram-bio-style"
              className="text-xs font-bold tracking-[0.06em] text-text-secondary uppercase"
            >
              Bio font
            </label>
            <select
              id="instagram-bio-style"
              value={styleId}
              onChange={(e) => setStyleId(e.target.value)}
              data-testid="instagram-bio-style-select"
              className="min-h-10 rounded-xl border border-border-subtle bg-white px-3 text-sm text-text-main"
            >
              {BIO_STYLE_IDS.map((id) => {
                const option = getStyleById(id);
                return option ? (
                  <option key={id} value={id}>
                    {option.name}
                  </option>
                ) : null;
              })}
            </select>
            <span
              data-testid="instagram-bio-counter"
              className={cn(
                "text-sm font-semibold tabular-nums",
                overLimit ? "text-rose-600" : "text-text-secondary",
              )}
            >
              {charCount} / {BIO_LIMIT} characters
              {overLimit ? " — over the bio limit" : ""}
            </span>
          </div>
        </div>

        <div className="rounded-3xl border border-border-subtle bg-white p-5 shadow-xs">
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-xl font-bold text-white"
            >
              L
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-text-main">
                your.username
              </p>
              <p className="text-xs text-text-secondary">
                128 posts · 4,096 followers · 312 following
              </p>
            </div>
          </div>
          <p
            data-testid="instagram-bio-preview"
            className="font-unicode-preview mt-4 min-h-10 text-base break-words whitespace-pre-wrap text-text-main"
          >
            {styledBio || "Your styled bio preview will appear here…"}
          </p>
          <button
            type="button"
            onClick={() => void copy(styledBio, "Bio copied ✓")}
            data-testid="instagram-bio-copy"
            className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#800F3A] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#52001F]"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copy bio
          </button>
        </div>
      </div>
      <Toast message={toast} />
    </section>
  );
}
