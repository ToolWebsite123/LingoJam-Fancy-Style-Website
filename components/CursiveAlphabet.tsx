"use client";

import { useCallback, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  toBold,
  toBoldFraktur,
  toBoldSans,
  toBubble,
  toBoldScript,
  toFraktur,
  toFullwidth,
  toItalic,
  toMonospace,
  toNegativeCircle,
  toSansItalic,
  toScript,
  toSmallCaps,
  toSmallText,
  toSubscript,
  toSuperscript,
} from "@/lib/unicode/transforms";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { formatCodePoints } from "@/lib/image/svgExport";
import { cn } from "@/lib/utils/cn";

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const BOLD_DIGITS = "𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗";
const DOUBLE_STRUCK_DIGITS = "𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡";
const BOLD_SANS_DIGITS = "𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵";

type AlphabetTabId =
  | "script"
  | "bold-script"
  | "bold-serif"
  | "bold-sans"
  | "serif-italic"
  | "sans-italic"
  | "bubble"
  | "black-bubble"
  | "fraktur"
  | "bold-fraktur"
  | "superscript"
  | "subscript"
  | "small-caps"
  | "keep-capitals"
  | "monospace"
  | "fullwidth"
  | "numbers";

const CURSIVE_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "script", label: "Cursive Script" },
  { id: "bold-script", label: "Bold Cursive" },
  { id: "numbers", label: "Numbers" },
];

const BOLD_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "bold-serif", label: "Bold Serif" },
  { id: "bold-sans", label: "Bold Sans" },
  { id: "numbers", label: "Numbers" },
];

const ITALIC_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "serif-italic", label: "Serif Italic" },
  { id: "sans-italic", label: "Sans Italic" },
  { id: "numbers", label: "Numbers" },
];

const GOTHIC_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "fraktur", label: "Fraktur" },
  { id: "bold-fraktur", label: "Bold Fraktur" },
  { id: "numbers", label: "Numbers" },
];

const BUBBLE_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "bubble", label: "Circled" },
  { id: "black-bubble", label: "Black Bubble" },
  { id: "numbers", label: "Numbers" },
];

const SMALL_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "superscript", label: "Superscript" },
  { id: "subscript", label: "Subscript" },
  { id: "numbers", label: "Numbers" },
];

const SMALL_CAPS_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "small-caps", label: "Small Caps" },
  { id: "keep-capitals", label: "Keep Capitals" },
  { id: "numbers", label: "Numbers" },
];

const MONOSPACE_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "monospace", label: "Monospace" },
  { id: "fullwidth", label: "Fullwidth" },
  { id: "numbers", label: "Numbers" },
];

const INSTAGRAM_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "script", label: "Script" },
  { id: "bold-sans", label: "Bold Sans" },
  { id: "small-caps", label: "Small Caps" },
  { id: "numbers", label: "Numbers" },
];

const DISCORD_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "bold-sans", label: "Bold Sans" },
  { id: "bold-fraktur", label: "Bold Fraktur" },
  { id: "small-caps", label: "Small Caps" },
  { id: "numbers", label: "Numbers" },
];

const TIKTOK_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "script", label: "Script" },
  { id: "bold-sans", label: "Bold Sans" },
  { id: "bubble", label: "Bubble" },
  { id: "numbers", label: "Numbers" },
];

const FANCY_TABS: { id: AlphabetTabId; label: string }[] = [
  { id: "bold-serif", label: "Bold" },
  { id: "script", label: "Cursive Script" },
  { id: "bubble", label: "Bubble" },
  { id: "numbers", label: "Numbers" },
];

const TRANSFORMS = {
  script: toScript,
  "bold-script": toBoldScript,
  "bold-serif": toBold,
  "bold-sans": toBoldSans,
  "serif-italic": toItalic,
  "sans-italic": toSansItalic,
  bubble: toBubble,
  "black-bubble": toNegativeCircle,
  fraktur: toFraktur,
  "bold-fraktur": toBoldFraktur,
  superscript: toSuperscript,
  subscript: toSubscript,
  "small-caps": toSmallText,
  "keep-capitals": toSmallCaps,
  monospace: toMonospace,
  fullwidth: toFullwidth,
} as const;

/**
 * Tabbed click-to-copy cursive alphabet. One style set at a time
 * (Cursive Script / Bold Cursive / Numbers) so the section stays compact
 * instead of stacking every grid. Functional tool section, not content.
 */
export function CursiveAlphabet({
  variant = "cursive",
}: {
  variant?: "cursive" | "bold" | "italic" | "fancy" | "gothic" | "bubble" | "small" | "small-caps" | "monospace" | "instagram" | "discord" | "tiktok";
}) {
  const isBold = variant === "bold";
  const isItalic = variant === "italic";
  const isFancy = variant === "fancy";
  const isGothic = variant === "gothic";
  const isBubble = variant === "bubble";
  const isSmall = variant === "small";
  const isSmallCaps = variant === "small-caps";
  const isMonospace = variant === "monospace";
  const isInstagram = variant === "instagram";
  const isDiscord = variant === "discord";
  const isTikTok = variant === "tiktok";
  const tabs = isTikTok
    ? TIKTOK_TABS
    : isDiscord
    ? DISCORD_TABS
    : isInstagram
    ? INSTAGRAM_TABS
    : isMonospace
    ? MONOSPACE_TABS
    : isSmallCaps
    ? SMALL_CAPS_TABS
    : isSmall
    ? SMALL_TABS
    : isBubble
    ? BUBBLE_TABS
    : isFancy
    ? FANCY_TABS
    : isBold
      ? BOLD_TABS
      : isItalic
        ? ITALIC_TABS
        : isGothic
          ? GOTHIC_TABS
          : CURSIVE_TABS;
  const [activeTab, setActiveTab] = useState<AlphabetTabId>(
    isDiscord ? "bold-sans" : isMonospace ? "monospace" : isSmallCaps ? "small-caps" : isSmall ? "superscript" : isBubble ? "bubble" : isFancy || isBold ? "bold-serif" : isItalic ? "serif-italic" : isGothic ? "fraktur" : "script",
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const handleCopy = useCallback(async (key: string, text: string) => {
    const result = await copyTextToClipboard(text);
    if (result.ok) {
      setCopiedKey(key);
      setToast(text.length <= 2 ? `Copied ${text} ✓` : "Copied ✓");
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
        setToast(null);
      }, 1500);
    }
  }, []);

  const renderTile = (
    key: string,
    glyph: string,
    plain: string,
    ariaLabel: string,
    testId: string,
  ) => {
    const isCopied = copiedKey === key;
    return (
      <button
        key={key}
        type="button"
        data-testid={testId}
        aria-label={ariaLabel}
        title={`Copy ${glyph}`}
        onClick={() => handleCopy(key, glyph)}
        className={cn(
          "flex min-h-13 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 transition-colors",
          isCopied
            ? "border-emerald-500 bg-emerald-50 text-emerald-700"
            : "border-border-subtle bg-bg-main text-text-main hover:border-brand-primary/50 hover:bg-bg-subtle",
        )}
      >
        <span className="text-xl leading-none" aria-hidden="true">
          {isCopied ? "✓" : glyph}
        </span>
        <span
          className={cn(
            "text-[10px] leading-none font-medium",
            isCopied ? "text-emerald-600" : "text-text-secondary",
          )}
          aria-hidden="true"
        >
          {plain}
        </span>
        <span
          data-testid={`alphabet-codepoint-${testId}`}
          className={cn(
            "text-[8px] leading-none font-medium tracking-tight",
            isCopied ? "text-emerald-600" : "text-text-secondary/70",
          )}
          aria-hidden="true"
        >
          {formatCodePoints(glyph)}
        </span>
      </button>
    );
  };

  const gridClass =
    "grid grid-cols-6 gap-1.5 min-[420px]:grid-cols-7 sm:grid-cols-9 lg:grid-cols-[repeat(13,minmax(0,1fr))]";

  const renderLetterRows = (tabId: Exclude<AlphabetTabId, "numbers">) => {
    const transform = TRANSFORMS[tabId];
    return (
      <div className="space-y-4">
        {(tabId === "black-bubble"
          ? [
              {
                label:
                  "Capital letters (lowercase becomes capital too — Unicode has no small black bubbles)",
                letters: UPPERCASE,
              },
            ]
          : tabId === "small-caps" || tabId === "keep-capitals"
            ? [
                {
                  label:
                    tabId === "small-caps"
                      ? "Small capitals (x stays plain — Unicode has no small-capital x; q uses the lookalike ǫ, f is ꜰ)"
                      : "Keep capitals: uppercase stays full-height, lowercase becomes small capitals (x plain, q = ǫ)",
                  letters: LOWERCASE,
                },
              ]
            : tabId === "subscript"
            ? [
                {
                  label:
                    "Small letters (partial alphabet — b c d f g q w y z stay full-size, Unicode has no subscript for them)",
                  letters: LOWERCASE,
                },
              ]
            : [
              { label: "Capital letters", letters: UPPERCASE },
              { label: "Small letters", letters: LOWERCASE },
            ]
        ).map(({ label, letters }) => (
          <div key={label}>
            <h3 className="mb-1.5 text-xs font-bold tracking-wide text-text-secondary uppercase">
              {label}
            </h3>
            <div className={gridClass}>
              {letters
                .split("")
                .map((letter) =>
                  renderTile(
                    `${tabId}-${letter}`,
                    transform(letter),
                    letter,
                    `Copy ${variant} letter ${letter}`,
                    `alphabet-letter-${tabId}-${letter}`,
                  ),
                )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderNumberRows = () => (
    <div className="space-y-4">
      {(isMonospace
        ? [
            {
              label: "Monospace digits",
              glyphs: toMonospace("0123456789"),
              prefix: "number-monospace",
            },
            {
              label: "Fullwidth digits",
              glyphs: toFullwidth("0123456789"),
              prefix: "number-fullwidth",
            },
          ]
        : isSmall || isSmallCaps
        ? [
            {
              label: "Superscript digits",
              glyphs: toSuperscript("0123456789"),
              prefix: "number-superscript",
            },
            {
              label: "Subscript digits",
              glyphs: toSubscript("0123456789"),
              prefix: "number-subscript",
            },
          ]
        : isBubble
        ? [
            {
              label: "Circled digits",
              glyphs: toBubble("0123456789"),
              prefix: "number-bubble",
            },
            {
              label: "Black bubble digits",
              glyphs: toNegativeCircle("0123456789"),
              prefix: "number-black",
            },
            {
              label: "Double-circled digits",
              glyphs: "⓵⓶⓷⓸⓹⓺⓻⓼⓽⓾",
              prefix: "number-double-circled",
            },
            {
              label: "Whole circled numbers",
              glyphs: "⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳",
              prefix: "number-whole",
            },
          ]
        : [
            {
              label: isItalic
                ? "Bold digits (no italic digits in Unicode)"
                : isGothic
                  ? "Bold digits (no fraktur digits in Unicode)"
                  : isBold || isFancy
                    ? "Bold serif digits"
                    : "Bold digits",
              glyphs: BOLD_DIGITS,
              prefix: "number",
            },
            ...(isBold || isFancy
              ? [
                  {
                    label: "Bold sans digits",
                    glyphs: BOLD_SANS_DIGITS,
                    prefix: "number-sans",
                  },
                ]
              : []),
            ...(isFancy
              ? [
                  {
                    label: "Bubble digits",
                    glyphs: toBubble("0123456789"),
                    prefix: "number-bubble",
                  },
                ]
              : []),
            {
              label: "Double-struck digits",
              glyphs: DOUBLE_STRUCK_DIGITS,
              prefix: "number-double",
            },
          ]
      ).map(({ label, glyphs, prefix }) => (
        <div key={label}>
          <h3 className="mb-1.5 text-xs font-bold tracking-wide text-text-secondary uppercase">
            {label}
          </h3>
          <div className="grid grid-cols-5 gap-1.5 min-[420px]:grid-cols-10">
            {Array.from(glyphs).map((glyph, index) =>
              renderTile(
                `${prefix}-${index}`,
                glyph,
                String(prefix === "number-whole" ? index + 10 : prefix === "number-double-circled" ? index + 1 : index),
                `Copy ${label.toLowerCase()} ${prefix === "number-whole" ? index + 10 : prefix === "number-double-circled" ? index + 1 : index}`,
                `alphabet-${prefix}-${index}`,
              ),
            )}
          </div>
        </div>
      ))}
      <p className="text-xs text-text-secondary">
        {isMonospace
          ? "Monospace and fullwidth both convert digits — every letter and number is the same fixed width, so columns and tables line up in plain text."
          : isSmallCaps
          ? "Small caps never converts digits, so numbers stay plain in the styles — superscript and subscript digits pair best, or pick them in the Decorate digits menu. x stays plain and q uses ǫ because Unicode has no small-capital x or q."
          : isSmall
          ? "Superscript q uses the tiny lookalike ᑫ (Unicode has no superscript q). Subscript letters are partial — use Subscript Filled in the tool for whole words."
          : isBubble
          ? "Whole numbers ⑩–⑳ are single glyphs — pick Whole numbers in the Decorate digits menu to use them automatically."
          : isFancy
          ? "Bold, bold sans, bubble and double-struck digits pair with fancy names and bios."
          : isBold
            ? "Bold serif digits 𝟎–𝟗 and bold sans digits pair with bold names; double-struck is the outline alternative."
            : isItalic
            ? "Unicode has no italic digits, so numbers stay upright — bold and double-struck digits pair best with italic text."
            : isGothic
              ? "Unicode has no fraktur digits, so numbers stay upright — bold and double-struck digits pair best with gothic names."
              : "Unicode has no cursive digits, so bold and double-struck digits pair best with cursive names."}
      </p>
    </div>
  );

  const copyAllText =
    activeTab === "numbers"
      ? isMonospace
        ? toMonospace("0123456789")
        : isSmall || isSmallCaps
        ? toSuperscript("0123456789")
        : isBubble
          ? toBubble("0123456789")
          : BOLD_DIGITS
      : activeTab === "black-bubble" || activeTab === "subscript" || activeTab === "small-caps" || activeTab === "keep-capitals"
        ? TRANSFORMS[activeTab](LOWERCASE)
        : `${TRANSFORMS[activeTab](UPPERCASE)} ${TRANSFORMS[activeTab](LOWERCASE)}`;
  const copyAllKey = `${activeTab}-all`;

  return (
    <section
      aria-labelledby={`${variant}-alphabet-heading`}
      data-testid={`${variant}-alphabet`}
      className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6"
    >
      <div className="rounded-3xl border border-border-subtle bg-bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id={`${variant}-alphabet-heading`}
              className="font-heading text-xl font-bold tracking-[-0.02em] text-text-main sm:text-2xl"
            >
              {isMonospace
                ? "Monospace Alphabet"
                : isSmallCaps
                ? "Small Caps Alphabet"
                : isSmall
                ? "Small Alphabet"
                : isBubble
                ? "Bubble Alphabet"
                : isFancy
                  ? "Fancy Alphabet"
                : isBold
                  ? "Bold Alphabet"
                  : isItalic
                    ? "Italic Alphabet"
                    : isGothic
                      ? "Gothic Alphabet"
                      : "Cursive Alphabet"}
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Tap a letter or number to copy it. The U+ code under each
              glyph is its Unicode code point.
            </p>
          </div>
          <button
            type="button"
            data-testid={`alphabet-copy-all-${activeTab}`}
            onClick={() => handleCopy(copyAllKey, copyAllText)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-[#FFF8FB] px-3.5 text-xs font-semibold text-brand-primary transition-colors hover:border-brand-primary/50"
          >
            {copiedKey === copyAllKey ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copiedKey === copyAllKey
              ? "Copied ✓"
              : activeTab === "numbers"
                ? "Copy all numbers"
                : "Copy whole alphabet"}
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Alphabet style"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`alphabet-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex min-h-10 cursor-pointer items-center rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition-all sm:px-4 sm:text-sm",
                  isActive
                    ? "bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
                    : "border border-border-subtle bg-bg-main text-text-main hover:border-brand-primary/50 hover:bg-bg-subtle",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4" role="tabpanel">
          {activeTab === "numbers"
            ? renderNumberRows()
            : renderLetterRows(activeTab)}
        </div>
      </div>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="alphabet-toast"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#2B0A18] px-4 py-2 text-sm font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </section>
  );
}
