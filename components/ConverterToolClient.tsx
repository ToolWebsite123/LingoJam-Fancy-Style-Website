"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, X } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import type { Phase5TranslatorSlug } from "@/content/tools/phase5-translators";
import {
  binaryToText,
  convertOldEnglishStyle,
  convertUnicodeRepresentations,
  MAX_REPEAT_COUNT,
  morseToText,
  repeatTextSafely,
  reverseTextByMode,
  textToBinary,
  textToMorse,
  textToPigLatin,
  type ReverseMode,
} from "@/lib/converters";
import { MAX_INPUT_LENGTH } from "@/lib/unicode/limits";
import { cn } from "@/lib/utils/cn";

interface ConverterToolClientProps {
  slug: Phase5TranslatorSlug;
  placeholder: string;
}

/**
 * PRD Section 6.1 — Shared Interactive Converter/Translator UI.
 * Live browser-only conversion with clear input/output fields, Clear button,
 * Copy button, and accessibility notice.
 */
export function ConverterToolClient({
  slug,
  placeholder,
}: ConverterToolClientProps) {
  const [input, setInput] = useState<string>("");
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  const [reverseMode, setReverseMode] = useState<ReverseMode>("characters");
  const [repeatCount, setRepeatCount] = useState<number>(5);
  const [separatorPreset, setSeparatorPreset] = useState<
    "space" | "newline" | "comma" | "none" | "custom"
  >("space");
  const [customSep, setCustomSep] = useState<string>(" · ");

  const activeSeparator =
    separatorPreset === "space"
      ? " "
      : separatorPreset === "newline"
        ? "\n"
        : separatorPreset === "comma"
          ? ", "
          : separatorPreset === "none"
            ? ""
            : customSep;

  const singleResult = useMemo(() => {
    if (slug === "morse-code-translator") {
      return {
        output:
          direction === "encode" ? textToMorse(input) : morseToText(input),
      };
    }
    if (slug === "pig-latin-translator") {
      return { output: textToPigLatin(input) };
    }
    if (slug === "binary-text-converter") {
      if (direction === "encode") {
        return { output: textToBinary(input) };
      }
      const decoded = binaryToText(input);
      return { output: decoded.text, error: decoded.error };
    }
    if (slug === "text-reverser") {
      return { output: reverseTextByMode(input, reverseMode) };
    }
    if (slug === "text-repeater") {
      const rep = repeatTextSafely(input, repeatCount, activeSeparator);
      return {
        output: rep.output,
        note: rep.clamped
          ? `Safely capped at ${rep.effectiveCount} repetitions (max 20,000 characters).`
          : undefined,
      };
    }
    return { output: "" };
  }, [slug, input, direction, reverseMode, repeatCount, activeSeparator]);

  const oldEnglishVariants = useMemo(
    () =>
      slug === "old-english-text-generator"
        ? convertOldEnglishStyle(input)
        : null,
    [slug, input],
  );

  const unicodeInspection = useMemo(
    () =>
      slug === "unicode-text-converter"
        ? convertUnicodeRepresentations(input)
        : null,
    [slug, input],
  );

  const isBidirectional =
    slug === "morse-code-translator" || slug === "binary-text-converter";

  return (
    <div className="mx-auto max-w-[1000px] space-y-5 px-3 pt-5 pb-10 sm:px-6">
      {/* Explicit PRD Section 6 disclaimer banner on Old English Style Converter */}
      {slug === "old-english-text-generator" ? (
        <div
          data-testid="old-english-disclaimer"
          className="rounded-2xl border border-brand-primary/25 bg-[#F3F1FF] px-4 py-3 text-xs leading-relaxed text-text-main sm:text-sm"
        >
          <strong>Visual Style Notice:</strong> This converter maps modern
          English letters into Gothic / Blackletter Unicode visuals (Fraktur) —
          it does <strong>not</strong> translate modern English into the
          historical Old English (Anglo-Saxon) language.
        </div>
      ) : null}

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {isBidirectional ? (
          <div className="inline-flex rounded-xl bg-bg-subtle p-1">
            <button
              type="button"
              data-testid="converter-dir-encode"
              onClick={() => setDirection("encode")}
              className={cn(
                "min-h-10 cursor-pointer rounded-lg px-3.5 text-xs font-semibold transition-colors sm:text-sm",
                direction === "encode"
                  ? "bg-brand-primary text-white"
                  : "text-text-secondary hover:text-text-main",
              )}
            >
              {slug === "morse-code-translator"
                ? "Text → Morse"
                : "Text → Binary"}
            </button>
            <button
              type="button"
              data-testid="converter-dir-decode"
              onClick={() => setDirection("decode")}
              className={cn(
                "min-h-10 cursor-pointer rounded-lg px-3.5 text-xs font-semibold transition-colors sm:text-sm",
                direction === "decode"
                  ? "bg-brand-primary text-white"
                  : "text-text-secondary hover:text-text-main",
              )}
            >
              {slug === "morse-code-translator"
                ? "Morse → Text"
                : "Binary → Text"}
            </button>
          </div>
        ) : null}

        {slug === "text-reverser" ? (
          <div className="inline-flex flex-wrap rounded-xl bg-bg-subtle p-1">
            {(
              [
                ["characters", "Reverse Characters"],
                ["words", "Reverse Words"],
                ["lines", "Reverse Lines"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                data-testid={`reverse-mode-${mode}`}
                onClick={() => setReverseMode(mode)}
                className={cn(
                  "min-h-10 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors sm:text-sm",
                  reverseMode === mode
                    ? "bg-brand-primary text-white"
                    : "text-text-secondary hover:text-text-main",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}

        {slug === "text-repeater" ? (
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
              <span>Times (1–{MAX_REPEAT_COUNT}):</span>
              <input
                type="number"
                min={1}
                max={MAX_REPEAT_COUNT}
                value={repeatCount}
                onChange={(e) => setRepeatCount(Number(e.target.value) || 1)}
                data-testid="repeat-count-input"
                className="min-h-10 w-20 rounded-xl border border-border-subtle bg-white px-2.5 text-sm text-text-main"
              />
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
              <span>Separator:</span>
              <select
                value={separatorPreset}
                onChange={(e) =>
                  setSeparatorPreset(
                    e.target.value as
                      | "space"
                      | "newline"
                      | "comma"
                      | "none"
                      | "custom",
                  )
                }
                data-testid="repeat-separator-select"
                className="min-h-10 rounded-xl border border-border-subtle bg-white px-3 text-sm text-text-main"
              >
                <option value="space">Space</option>
                <option value="newline">New line</option>
                <option value="comma">Comma (, )</option>
                <option value="none">None</option>
                <option value="custom">Custom</option>
              </select>
            </label>

            {separatorPreset === "custom" ? (
              <input
                type="text"
                maxLength={32}
                value={customSep}
                onChange={(e) => setCustomSep(e.target.value)}
                aria-label="Custom separator"
                className="min-h-10 w-28 rounded-xl border border-border-subtle bg-white px-2.5 text-sm text-text-main"
              />
            ) : null}
          </div>
        ) : null}

        {isBidirectional && singleResult.output ? (
          <button
            type="button"
            onClick={() => {
              setInput(singleResult.output);
              setDirection((d) => (d === "encode" ? "decode" : "encode"));
            }}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle bg-white px-3 text-xs font-semibold text-text-main hover:border-brand-primary hover:text-brand-primary"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Swap</span>
          </button>
        ) : null}
      </div>

      {/* Input Card */}
      <div className="results-list-surface rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="converter-input"
            className="text-xs font-semibold tracking-[0.06em] text-text-secondary uppercase"
          >
            Input
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs tabular-nums text-text-secondary">
              {input.length} / {MAX_INPUT_LENGTH}
            </span>
            {input.length > 0 ? (
              <button
                type="button"
                onClick={() => setInput("")}
                data-testid="converter-clear-button"
                className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs font-medium text-text-secondary hover:bg-bg-subtle hover:text-text-main"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            ) : null}
          </div>
        </div>
        <textarea
          id="converter-input"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          data-testid="converter-input"
          placeholder={placeholder}
          className="w-full resize-y rounded-xl border border-border-subtle bg-[#FAFAF7] p-3.5 text-base text-text-main placeholder:text-text-secondary/65 focus:border-border-strong focus:bg-white focus:outline-none"
        />
      </div>

      {/* Multi-card Output for Old English Style Converter */}
      {oldEnglishVariants ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {(
            [
              ["fraktur", "Old English (Fraktur)", oldEnglishVariants.fraktur],
              [
                "bold-fraktur",
                "Bold Blackletter",
                oldEnglishVariants.boldFraktur,
              ],
              [
                "double-struck",
                "Double-Struck Gothic",
                oldEnglishVariants.doubleStruck,
              ],
            ] as const
          ).map(([id, label, value]) => (
            <div
              key={id}
              className="results-list-surface flex flex-col justify-between gap-3 rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4"
            >
              <span className="text-[11px] font-semibold tracking-[0.06em] text-text-secondary uppercase">
                {label}
              </span>
              <p
                data-testid={`converter-output-${id}`}
                className="font-unicode-preview min-h-[3.5rem] break-words text-xl text-text-main"
              >
                {value || "Type text above…"}
              </p>
              <CopyButton
                text={value}
                label="Copy"
                ariaLabel={`Copy ${label}`}
                testId={`copy-converter-${id}`}
              />
            </div>
          ))}
        </div>
      ) : unicodeInspection ? (
        /* Multi-card Output for Unicode Text Converter */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 text-xs font-medium text-text-secondary">
            <span>Graphemes: {unicodeInspection.characterCount}</span>
            <span>·</span>
            <span>UTF-16 units: {unicodeInspection.utf16Units}</span>
            <span>·</span>
            <span>UTF-8 bytes: {unicodeInspection.utf8Bytes}</span>
          </div>
          <div className="grid gap-4">
            {(
              [
                [
                  "codepoints",
                  "Unicode Code Points (U+XXXX)",
                  unicodeInspection.codePoints,
                ],
                [
                  "escapes",
                  "JavaScript / JSON Escapes",
                  unicodeInspection.jsEscapes,
                ],
                [
                  "entities",
                  "HTML Hex Entities",
                  unicodeInspection.htmlEntities,
                ],
              ] as const
            ).map(([id, label, value]) => (
              <div
                key={id}
                className="results-list-surface rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-[0.06em] text-text-secondary uppercase">
                    {label}
                  </span>
                  <CopyButton
                    text={value}
                    label="Copy"
                    ariaLabel={`Copy ${label}`}
                    testId={`copy-converter-${id}`}
                  />
                </div>
                <pre
                  data-testid={`converter-output-${id}`}
                  className="overflow-x-auto rounded-xl bg-[#FAFAF7] p-3 font-mono text-xs break-all whitespace-pre-wrap text-text-main sm:text-sm"
                >
                  {value || "Type or paste any Unicode text above…"}
                </pre>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Standard Single Output Card */
        <div className="results-list-surface rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-[0.06em] text-text-secondary uppercase">
              Output
            </span>
            <CopyButton
              text={singleResult.output}
              label="Copy Output"
              copiedLabel="Copied ✓"
              ariaLabel="Copy converted output"
              testId="converter-copy-button"
            />
          </div>

          {singleResult.error ? (
            <p
              role="alert"
              data-testid="converter-error"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
            >
              {singleResult.error}
            </p>
          ) : (
            <pre
              data-testid="converter-output"
              className="min-h-[6rem] overflow-x-auto rounded-xl bg-[#FAFAF7] p-3.5 font-mono text-sm break-words whitespace-pre-wrap text-text-main sm:text-base"
            >
              {singleResult.output || "Your converted output will appear here…"}
            </pre>
          )}

          {singleResult.note ? (
            <p className="mt-2 text-xs font-medium text-brand-primary">
              {singleResult.note}
            </p>
          ) : null}
        </div>
      )}

      {/* PRD Section 5.3 — Accessibility Warning + Plain Text Copy */}
      <p
        data-testid="accessibility-warning"
        className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-text-secondary"
      >
        <span>
          Fancy Unicode text may not be accessible to screen readers. For
          important information, use normal readable text.
        </span>
        <CopyButton
          text={input}
          label="Copy plain text"
          copiedLabel="Plain text copied ✓"
          ariaLabel="Copy plain input text"
          variant="link"
        />
      </p>
    </div>
  );
}

