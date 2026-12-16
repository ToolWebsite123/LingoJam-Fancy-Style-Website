"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Bookmark,
  Check,
  Dices,
  Link2,
  PenLine,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { CompactStyleCard } from "@/components/CompactStyleCard";
import { CopyButton } from "@/components/CopyButton";
import {
  CursiveImageFonts,
  FANCY_IMAGE_FONTS,
} from "@/components/CursiveImageFonts";
import {
  GeneratorModeTabs,
  type GeneratorMode,
} from "@/components/GeneratorModeTabs";
import { NameLimitChecker } from "@/components/NameLimitChecker";
import { PlatformPreview } from "@/components/PlatformPreview";
import {
  ALL_CURSIVE_DECORATIONS,
  CURSIVE_DECORATION_CATEGORIES,
} from "@/lib/cursive/cursiveOptions";
import {
  BUILDER_BASE_ALPHABET_IDS,
  BUILDER_MARKS,
  BUILDER_RECIPES,
  BUILDER_SYMBOL_PALETTE,
  DEFAULT_BUILDER_SETTINGS,
  SAVED_STYLES_STORAGE_KEY,
  composeBuilderText,
  decodeBuilderShare,
  encodeBuilderShare,
  parseSavedStyles,
  randomBuilderSettings,
  serializeSavedStyles,
  xWeightedLength,
  type BuilderCaseMode,
  type BuilderDigitsMode,
  type BuilderSettings,
  type SavedBuilderStyle,
} from "@/lib/generators/custom-builder";
import { countUnicodeCharacters } from "@/lib/unicode/limits";
import { TEXT_STYLES } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

const TRY_PRESETS = [
  "Player One",
  "Dream Big",
  "Est. 2026",
  "Shadow Fox",
  "Hello Beautiful",
  "Nova",
] as const;

const CASE_OPTIONS: readonly { id: BuilderCaseMode; label: string }[] = [
  { id: "keep", label: "As typed" },
  { id: "uppercase", label: "UPPER" },
  { id: "lowercase", label: "lower" },
  { id: "title", label: "Title Case" },
  { id: "alternating", label: "aLtErNaTiNg" },
];

const DIGITS_OPTIONS: readonly { id: BuilderDigitsMode; label: string }[] = [
  { id: "base", label: "Match base alphabet" },
  { id: "plain", label: "Plain 123" },
  { id: "superscript", label: "Superscript ¹²³" },
  { id: "subscript", label: "Subscript ₁₂₃" },
  { id: "circled", label: "Circled ①②③" },
];

const PLAIN_STYLE: TextStyle = {
  id: "plain",
  name: "Plain",
  category: "popular",
  description: "Unstyled text",
  compatibilityNotes: "Works everywhere",
  transform: (input) => input,
  example: "Plain",
};

function baseStyle(id: string): TextStyle {
  if (id === "plain") return PLAIN_STYLE;
  return TEXT_STYLES.find((s) => s.id === id) ?? PLAIN_STYLE;
}

const chipClass = (active: boolean) =>
  cn(
    "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all duration-150 hover:-translate-y-px sm:min-h-8",
    active
      ? "border-transparent bg-[#800F3A] hover:bg-[#52001F] text-white shadow"
      : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
  );

const sectionLabelClass =
  "text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase";

/**
 * Custom Style Generator — the full builder no competitor ships:
 * base alphabet (36) + frame (31) + letter spacing + case + stackable
 * combining marks + symbol palette + digits, live preview, variations
 * grid, saved styles (localStorage), share link (URL hash), and the
 * Mixed Display image-fonts tab. One shared input across both tabs.
 */
export function CustomStyleBuilder({
  showPlatformPreview = false,
}: {
  showPlatformPreview?: boolean;
}) {
  const [text, setText] = useState<string>("Player");
  const [settings, setSettings] = useState<BuilderSettings>(
    DEFAULT_BUILDER_SETTINGS,
  );
  const [tab, setTab] = useState<GeneratorMode>("copy");
  const [activeRecipeId, setActiveRecipeId] = useState<string | null>(null);
  const [symbolTarget, setSymbolTarget] = useState<"prefix" | "suffix">(
    "suffix",
  );
  const [savedStyles, setSavedStyles] = useState<SavedBuilderStyle[]>([]);
  const [saveName, setSaveName] = useState<string>("");
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(new Set());
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showFeedback = useCallback((message: string) => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setFeedback(message);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 2400);
  }, []);

  // Restore share link (#b=…&t=…) and saved styles once on mount.
  // One-time sync from external systems (URL hash + localStorage) after
  // hydration — lazy initializers would mismatch the server HTML.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const decoded = decodeBuilderShare(window.location.hash);
    if (decoded) {
      setSettings(decoded.settings);
      if (decoded.text) setText(decoded.text);
      showFeedback("Shared style loaded ✓");
    }
    try {
      setSavedStyles(
        parseSavedStyles(window.localStorage.getItem(SAVED_STYLES_STORAGE_KEY)),
      );
    } catch {
      // localStorage unavailable (private mode) — saved styles just stay empty.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const output = useMemo(
    () => composeBuilderText(settings, text),
    [settings, text],
  );

  const update = useCallback((patch: Partial<BuilderSettings>) => {
    setActiveRecipeId(null);
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleReset = useCallback(() => {
    setText("Player");
    setSettings(DEFAULT_BUILDER_SETTINGS);
    setActiveRecipeId(null);
    showFeedback("Reset ✓");
  }, [showFeedback]);

  const handleRandom = useCallback(() => {
    setActiveRecipeId(null);
    setSettings(randomBuilderSettings());
    showFeedback("Random mix 🎲");
  }, [showFeedback]);

  const handleShare = useCallback(async () => {
    const hash = encodeBuilderShare(settings, text);
    const url = `${window.location.origin}${window.location.pathname}#${hash}`;
    window.history.replaceState(null, "", `#${hash}`);
    const result = await copyTextToClipboard(url);
    showFeedback(
      result.ok ? "Share link copied ✓" : "Copy blocked — link is in the address bar",
    );
  }, [settings, text, showFeedback]);

  const persistSaved = useCallback((next: SavedBuilderStyle[]) => {
    setSavedStyles(next);
    try {
      window.localStorage.setItem(
        SAVED_STYLES_STORAGE_KEY,
        serializeSavedStyles(next),
      );
    } catch {
      // ignore storage failures
    }
  }, []);

  const handleSave = useCallback(() => {
    const name =
      saveName.trim() || `My style ${savedStyles.length + 1}`;
    const entry: SavedBuilderStyle = {
      id: `${Date.now()}`,
      name,
      settings: { ...settings, markIds: [...settings.markIds] },
    };
    persistSaved([entry, ...savedStyles].slice(0, 50));
    setSaveName("");
    showFeedback(`Saved “${name}” ✓`);
  }, [saveName, savedStyles, settings, persistSaved, showFeedback]);

  const toggleMark = useCallback(
    (markId: string) => {
      setActiveRecipeId(null);
      setSettings((prev) => ({
        ...prev,
        markIds: prev.markIds.includes(markId)
          ? prev.markIds.filter((id) => id !== markId)
          : [...prev.markIds, markId],
      }));
    },
    [],
  );

  const insertSymbol = useCallback(
    (symbol: string) => {
      setActiveRecipeId(null);
      setSettings((prev) =>
        symbolTarget === "prefix"
          ? { ...prev, prefix: `${symbol} ${prev.prefix}`.slice(0, 24) }
          : { ...prev, suffix: `${prev.suffix} ${symbol}`.slice(0, 24) },
      );
    },
    [symbolTarget],
  );

  const variations = useMemo(
    () =>
      BUILDER_BASE_ALPHABET_IDS.map((id) => ({
        style: baseStyle(id),
        output: composeBuilderText({ ...settings, baseStyleId: id }, text),
      })),
    [settings, text],
  );

  return (
    <section
      aria-labelledby="custom-builder-heading"
      data-testid="custom-style-builder"
      className="min-w-0"
    >
      <h2 id="custom-builder-heading" className="sr-only">
        Custom Style Builder
      </h2>

      <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
        {/* TRY presets */}
        <div
          className="flex flex-wrap items-center justify-center gap-1.5"
          aria-label="Example phrases"
        >
          <span className={sectionLabelClass}>Try:</span>
          {TRY_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              data-testid={`custom-preset-${preset.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              onClick={() => setText(preset)}
              className={chipClass(text === preset)}
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Starter recipes — one click sets every control */}
        <div
          className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5"
          aria-label="Starter recipes"
          data-testid="custom-recipes"
        >
          <span className={sectionLabelClass}>Recipes:</span>
          {BUILDER_RECIPES.map((recipe) => (
            <button
              key={recipe.id}
              type="button"
              data-testid={`builder-preset-${recipe.id}`}
              aria-pressed={activeRecipeId === recipe.id}
              onClick={() => {
                setText(recipe.text);
                setSettings(recipe.settings);
                setActiveRecipeId(recipe.id);
                setTab("copy");
              }}
              className={cn(
                chipClass(activeRecipeId === recipe.id),
                activeRecipeId !== recipe.id &&
                  "border-dashed border-brand-primary/40 bg-[#FFF8FB] text-brand-primary",
              )}
            >
              {recipe.label}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <GeneratorModeTabs
            mode={tab}
            onModeChange={setTab}
            testIdPrefix="custom"
            ariaLabel="Custom style generator mode"
          />
        </div>

        {/* One shared input for both tabs */}
        <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
          <div className="relative flex min-w-0 flex-1 basis-full items-center rounded-2xl border-2 border-brand-primary/60 bg-bg-main sm:basis-auto transition-all duration-150 focus-within:border-brand-primary focus-within:shadow-[0_0_0_3px_rgba(217,70,120,0.12)]">
            <span
              aria-hidden="true"
              className="ml-2.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white min-[480px]:flex sm:ml-3"
            >
              <PenLine className="h-4 w-4" aria-hidden="true" />
            </span>
            <label htmlFor="custom-builder-input" className="sr-only">
              Type your text
            </label>
            <input
              id="custom-builder-input"
              data-testid="custom-builder-input"
              type="text"
              value={text}
              maxLength={1000}
              onChange={(event) => setText(event.target.value)}
              placeholder="Type your name or text…"
              className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-text-main outline-none"
            />
            {text ? (
              <button
                type="button"
                aria-label="Clear text"
                data-testid="custom-clear-input"
                onClick={() => setText("")}
                className="mr-2 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary hover:bg-bg-subtle hover:text-brand-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
            <span className="mr-3 shrink-0 text-xs text-text-secondary tabular-nums">
              {text.length} / 1,000
            </span>
          </div>
          <CopyButton
            text={output}
            label="Copy Style"
            copiedLabel="Copied ✓"
            ariaLabel="Copy custom styled text"
            variant="primary"
            size="md"
            testId="custom-builder-copy"
            disabled={!output}
            wrapperClassName="min-w-0 flex-1 sm:flex-none"
            className="min-h-12 w-full rounded-full sm:w-auto"
          />
        </div>

        <NameLimitChecker text={output} compact />

        {tab === "image" ? (
          <div className="mt-4">
            <CursiveImageFonts
              text={text}
              fonts={FANCY_IMAGE_FONTS}
              fontDir="fancy"
              filePrefix="lingojam-custom"
              ariaLabel="Mixed display image fonts"
              fallbackText="Player One"
              genericFamily="sans-serif"
              note="Mixed Display fonts as images — 24 display typefaces to download as PNG or SVG for logos, thumbnails and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
            />
          </div>
        ) : (
          <>
            {/* Live big preview */}
            <div className="mt-4 rounded-2xl border border-border-subtle bg-[#FFF8FB] px-4 py-5 text-center">
              <p
                data-testid="custom-builder-output"
                className="min-h-10 text-2xl leading-snug font-semibold break-words text-text-main sm:text-[32px]"
              >
                {output || "Your custom style will appear here"}
              </p>
              <p
                data-testid="custom-builder-counts"
                className="mt-2 text-xs text-text-secondary tabular-nums"
              >
                {countUnicodeCharacters(output)} characters · {output.length}{" "}
                UTF-16 units · {xWeightedLength(output)} on X
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  data-testid="custom-builder-random"
                  onClick={handleRandom}
                  className={chipClass(false)}
                >
                  <Dices className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                  Random Mix
                </button>
                <button
                  type="button"
                  data-testid="custom-builder-share"
                  onClick={handleShare}
                  className={chipClass(false)}
                >
                  <Link2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                  Copy Share Link
                </button>
                <button
                  type="button"
                  data-testid="custom-builder-reset"
                  onClick={handleReset}
                  className={chipClass(false)}
                >
                  <RotateCcw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>

            {/* Controls */}
            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="space-y-5">
                {/* Base alphabet */}
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className={sectionLabelClass}>
                      1 · Base alphabet ({BUILDER_BASE_ALPHABET_IDS.length})
                    </span>
                    <label className="sr-only" htmlFor="custom-builder-style">
                      Base alphabet
                    </label>
                    <select
                      id="custom-builder-style"
                      data-testid="custom-builder-style"
                      value={settings.baseStyleId}
                      onChange={(e) => update({ baseStyleId: e.target.value })}
                      className="min-h-9 max-w-[180px] rounded-full border border-border-subtle bg-bg-card px-2.5 text-xs font-semibold text-text-main focus:border-brand-primary focus:outline-none"
                    >
                      {BUILDER_BASE_ALPHABET_IDS.map((id) => (
                        <option key={id} value={id}>
                          {baseStyle(id).transform("Ag")} {baseStyle(id).name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div
                    data-testid="custom-base-grid"
                    className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pr-1"
                  >
                    {BUILDER_BASE_ALPHABET_IDS.map((id) => {
                      const style = baseStyle(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          data-testid={`custom-base-${id}`}
                          aria-pressed={settings.baseStyleId === id}
                          title={style.name}
                          onClick={() => update({ baseStyleId: id })}
                          className={cn(
                            chipClass(settings.baseStyleId === id),
                            "min-w-11 justify-center px-2 text-sm",
                          )}
                        >
                          {style.transform("Ag")}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Frame */}
                <div>
                  <span className={sectionLabelClass}>
                    2 · Frame ({ALL_CURSIVE_DECORATIONS.length} + None)
                  </span>
                  <div
                    data-testid="custom-frame-grid"
                    className="mt-2 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pr-1"
                  >
                    <button
                      type="button"
                      data-testid="builder-border-none"
                      aria-pressed={settings.frameId === "none"}
                      onClick={() => update({ frameId: "none" })}
                      className={chipClass(settings.frameId === "none")}
                    >
                      None
                    </button>
                    {CURSIVE_DECORATION_CATEGORIES.map((category) =>
                      category.decorations.map((decoration) => (
                        <button
                          key={decoration.id}
                          type="button"
                          data-testid={`builder-border-${decoration.id}`}
                          aria-pressed={settings.frameId === decoration.id}
                          title={`${category.label} · ${decoration.label}`}
                          onClick={() => update({ frameId: decoration.id })}
                          className={chipClass(
                            settings.frameId === decoration.id,
                          )}
                        >
                          {decoration.prefix.trim()} Ag{" "}
                          {decoration.suffix.trim()}
                        </button>
                      )),
                    )}
                  </div>
                </div>

                {/* Symbols */}
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className={sectionLabelClass}>3 · Symbols</span>
                    <div className="flex gap-1" role="group" aria-label="Symbol insert target">
                      {(["prefix", "suffix"] as const).map((target) => (
                        <button
                          key={target}
                          type="button"
                          data-testid={`custom-symbol-target-${target}`}
                          aria-pressed={symbolTarget === target}
                          onClick={() => setSymbolTarget(target)}
                          className={cn(chipClass(symbolTarget === target), "min-h-8 px-2.5")}
                        >
                          Add to {target}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div
                    data-testid="custom-symbol-palette"
                    className="flex flex-wrap gap-1.5"
                  >
                    {BUILDER_SYMBOL_PALETTE.map((symbol) => (
                      <button
                        key={symbol}
                        type="button"
                        data-testid={`custom-symbol-${symbol}`}
                        aria-label={`Insert ${symbol} at ${symbolTarget}`}
                        onClick={() => insertSymbol(symbol)}
                        className={cn(chipClass(false), "min-w-10 justify-center px-2 text-sm")}
                      >
                        {symbol}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="sr-only">Prefix</span>
                      <input
                        data-testid="custom-prefix-input"
                        type="text"
                        value={settings.prefix}
                        maxLength={24}
                        onChange={(e) => update({ prefix: e.target.value })}
                        placeholder="Prefix…"
                        className="min-h-10 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main focus:border-brand-primary focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="sr-only">Suffix</span>
                      <input
                        data-testid="custom-suffix-input"
                        type="text"
                        value={settings.suffix}
                        maxLength={24}
                        onChange={(e) => update({ suffix: e.target.value })}
                        placeholder="Suffix…"
                        className="min-h-10 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main focus:border-brand-primary focus:outline-none"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                {/* Letter spacing */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="custom-spacing"
                      className={sectionLabelClass}
                    >
                      4 · Letter spacing
                    </label>
                    <span
                      data-testid="custom-spacing-value"
                      className="text-xs font-semibold text-brand-primary tabular-nums"
                    >
                      {settings.spacing} space{settings.spacing === 1 ? "" : "s"}
                    </span>
                  </div>
                  <input
                    id="custom-spacing"
                    data-testid="custom-spacing"
                    type="range"
                    min={0}
                    max={3}
                    step={1}
                    value={settings.spacing}
                    onChange={(e) =>
                      update({ spacing: Number(e.target.value) })
                    }
                    className="w-full accent-[#800F3A]"
                  />
                  <div className="flex justify-between text-[11px] text-text-secondary">
                    <span>Normal</span>
                    <span>1</span>
                    <span>2</span>
                    <span>Wide 3</span>
                  </div>
                </div>

                {/* Case */}
                <div>
                  <span className={sectionLabelClass}>5 · Case</span>
                  <div className="mt-2 flex flex-wrap gap-1.5" data-testid="custom-case-group">
                    {CASE_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        data-testid={`custom-case-${option.id}`}
                        aria-pressed={settings.caseMode === option.id}
                        onClick={() => update({ caseMode: option.id })}
                        className={chipClass(settings.caseMode === option.id)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Combining marks (stackable) */}
                <div>
                  <span className={sectionLabelClass}>
                    6 · Line &amp; mark layer (stackable)
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5" data-testid="custom-marks-group">
                    {BUILDER_MARKS.map((mark) => (
                      <button
                        key={mark.id}
                        type="button"
                        data-testid={`custom-mark-${mark.id}`}
                        aria-pressed={settings.markIds.includes(mark.id)}
                        onClick={() => toggleMark(mark.id)}
                        className={chipClass(settings.markIds.includes(mark.id))}
                      >
                        {`A${mark.mark}`} {mark.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Digits */}
                <div>
                  <label htmlFor="custom-digits" className={sectionLabelClass}>
                    7 · Digits style
                  </label>
                  <select
                    id="custom-digits"
                    data-testid="custom-digits"
                    value={settings.digitsMode}
                    onChange={(e) =>
                      update({ digitsMode: e.target.value as BuilderDigitsMode })
                    }
                    className="mt-2 min-h-10 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm font-semibold text-text-main focus:border-brand-primary focus:outline-none"
                  >
                    {DIGITS_OPTIONS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Save style */}
                <div>
                  <span className={sectionLabelClass}>8 · Save this style</span>
                  <div className="mt-2 flex gap-2">
                    <label className="min-w-0 flex-1">
                      <span className="sr-only">Saved style name</span>
                      <input
                        data-testid="custom-save-name"
                        type="text"
                        value={saveName}
                        maxLength={40}
                        onChange={(e) => setSaveName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSave();
                        }}
                        placeholder="Name it… e.g. My Royal"
                        className="min-h-10 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main focus:border-brand-primary focus:outline-none"
                      />
                    </label>
                    <button
                      type="button"
                      data-testid="custom-save-button"
                      onClick={handleSave}
                      className={cn(chipClass(false), "min-h-10 shrink-0")}
                    >
                      <Save className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      Save
                    </button>
                  </div>
                  {savedStyles.length > 0 ? (
                    <ul className="mt-2 space-y-1.5" data-testid="custom-saved-list">
                      {savedStyles.map((saved) => (
                        <li
                          key={saved.id}
                          className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5"
                        >
                          <Bookmark
                            className="h-3.5 w-3.5 shrink-0 text-brand-primary"
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main">
                            {saved.name}
                          </span>
                          <span className="hidden max-w-[40%] truncate text-sm text-text-secondary sm:block">
                            {composeBuilderText(saved.settings, text || "Ag")}
                          </span>
                          <button
                            type="button"
                            data-testid={`custom-saved-apply-${saved.id}`}
                            onClick={() => {
                              setSettings(saved.settings);
                              setActiveRecipeId(null);
                              showFeedback(`Applied “${saved.name}” ✓`);
                            }}
                            className={cn(chipClass(false), "min-h-8 shrink-0 px-2.5")}
                          >
                            Apply
                          </button>
                          <button
                            type="button"
                            data-testid={`custom-saved-delete-${saved.id}`}
                            aria-label={`Delete saved style ${saved.name}`}
                            onClick={() =>
                              persistSaved(
                                savedStyles.filter((s) => s.id !== saved.id),
                              )
                            }
                            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary hover:bg-bg-subtle hover:text-brand-primary"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1.5 text-xs text-text-secondary">
                      Saved styles stay in this browser — apply them any time.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {tab === "copy" ? (
        <>
          {/* Variations: same settings across every base alphabet */}
          <div className="mt-8">
            <h3 className="font-heading text-lg font-bold tracking-tight text-text-main sm:text-xl">
              Variations — your settings in every alphabet
            </h3>
            <p className="mt-1 text-xs text-text-secondary sm:text-sm">
              Same frame, spacing, case and marks across all{" "}
              {BUILDER_BASE_ALPHABET_IDS.length} base alphabets. Click any card
              to copy.
            </p>
            <div
              data-testid="custom-variations"
              className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2"
            >
              {variations.map(({ style, output: variationOutput }) => (
                <CompactStyleCard
                  key={style.id}
                  styleItem={style}
                  output={variationOutput}
                  rawInput={text}
                  toolPath="/custom-style-builder"
                  isFavorite={favorites.has(style.id)}
                  showCharCount
                  onToggleFavorite={(id) =>
                    setFavorites((prev) => {
                      const next = new Set(prev);
                      if (next.has(id)) next.delete(id);
                      else next.add(id);
                      return next;
                    })
                  }
                  onStyleCopied={() => showFeedback("Copied ✓")}
                  onShareFeedback={showFeedback}
                />
              ))}
            </div>
          </div>

          {showPlatformPreview ? (
            <div className="mt-8">
              <PlatformPreview
                text={text}
                onTextChange={setText}
                exactText={output}
              />
            </div>
          ) : null}
        </>
      ) : null}

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="custom-toast"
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
