"use client";

import {
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Check,
  ClipboardPaste,
  Clock,
  Copy,
  Dices,
  Eraser,
  EyeOff,
  MoreHorizontal,
  PenLine,
  X,
} from "lucide-react";
import { ControlMenu, controlMenuItemClass } from "@/components/ControlMenu";
import {
  BOLD_IMAGE_FONTS,
  BUBBLE_IMAGE_FONTS,
  CursiveImageFonts,
  GOTHIC_IMAGE_FONTS,
  DISCORD_IMAGE_FONTS,
  INSTAGRAM_IMAGE_FONTS,
  TIKTOK_IMAGE_FONTS,
  ITALIC_IMAGE_FONTS,
  MONOSPACE_IMAGE_FONTS,
  SMALL_CAPS_IMAGE_FONTS,
  SMALL_IMAGE_FONTS,
} from "@/components/CursiveImageFonts";
import {
  GeneratorModeTabs,
  type GeneratorMode,
} from "@/components/GeneratorModeTabs";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { DiscordPanel } from "@/components/DiscordPanel";
import { InstagramBioBuilder } from "@/components/InstagramBioBuilder";
import { MonospaceMarkupPanel } from "@/components/MonospaceMarkupPanel";
import { TikTokPanel } from "@/components/TikTokPanel";
import { NameLimitChecker } from "@/components/NameLimitChecker";
import { PlatformPreview } from "@/components/PlatformPreview";
import { CURSIVE_EXAMPLE_PRESETS } from "@/lib/cursive/cursiveOptions";
import { normalizeFancyUnicodeToPlain } from "@/lib/unicode/utilities";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import {
  clearRecentInputs,
  getPreferencesSnapshot,
  getServerPreferencesSnapshot,
  recordRecentInput,
  subscribePreferences,
} from "@/lib/utils/preferences";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

interface CursiveToolProps {
  styleIds: readonly string[];
  toolPath: string;
  inputPlaceholder: string;
  curatedTitle: string;
  curatedFilterGroups: readonly {
    id: string;
    label: string;
    styleIds: readonly string[];
  }[];
  /** "bold"/"italic" reuse this shell with own presets/defaults/image fonts */
  variant?: "cursive" | "bold" | "italic" | "gothic" | "bubble" | "small" | "small-caps" | "monospace" | "instagram" | "discord" | "tiktok";
}



const RANDOM_EXAMPLES = [
  "Hello Beautiful",
  "Always Dreaming",
  "With Love",
  "Est. 2026",
  "Dream Big",
  "Stay Golden",
] as const;

const INVISIBLE_CHARACTER = "ㅤ"; // Hangul Filler U+3164

/**
 * Cursive page shell — ONE unified tool card:
 * presets → tabs (Copy & Paste | Image Fonts) → one shared input + Copy All
 * → utility row. Both tabs read the same inputText state, so there is never
 * a second text box. Below: controls/filters/decoration/cards (copy tab) or
 * font controls/cards (image tab), then Platform Preview.
 */
const ITALIC_PRESETS = [
  "Quote of the day",
  "Dear Diary",
  "Emphasis",
  "Poetry",
  "Book Title",
  "Est. 2026",
] as const;

const GOTHIC_PRESETS = [
  "Dark Knight",
  "Medieval",
  "Vampire",
  "Old English",
  "Tattoo",
  "Est. 2026",
] as const;

const BUBBLE_PRESETS = [
  "Bubble Tea",
  "Cute Name",
  "Hello",
  "Kawaii",
  "Party",
  "Est. 2026",
] as const;

const SMALL_PRESETS = [
  "tiny name",
  "aesthetic",
  "cute bio",
  "footnote",
  "Est. 2026",
  "mini note",
] as const;

/** Cursive recipes: context presets that set text + decoration + category. */
const CURSIVE_RECIPES = [
  { id: "wedding-invite", label: "Wedding Invite", text: "Emma & Liam", decorationId: "soft-heart", groupId: "classic" },
  { id: "tattoo", label: "Tattoo", text: "Forever Yours", decorationId: "none", groupId: "bold" },
  { id: "signature", label: "Signature", text: "Olivia Rose", decorationId: "signature-line", groupId: "classic" },
  { id: "instagram-bio", label: "Instagram Bio", text: "dreamer & believer", decorationId: "sparkles", groupId: "decorated" },
  { id: "logo", label: "Logo", text: "Bloom Studio", decorationId: "flower", groupId: "bold" },
  { id: "thank-you-note", label: "Thank You Note", text: "Thank You So Much", decorationId: "hearts", groupId: "classic" },
] as const;

const SMALL_CAPS_PRESETS = [
  "Minimal Bio",
  "Design Studio",
  "Royal Name",
  "Est. 2026",
  "Chapter One",
  "Location",
] as const;

/** Small caps recipes: context presets that set text + decoration + category. */
const SMALL_CAPS_RECIPES = [
  { id: "logo", label: "Logo", text: "Bloom Studio", decorationId: "none", groupId: "classic" },
  { id: "instagram-bio", label: "Instagram Bio", text: "location · contact", decorationId: "sparkles", groupId: "classic" },
  { id: "heading", label: "Heading", text: "Chapter One", decorationId: "signature-line", groupId: "classic" },
  { id: "royal-name", label: "Royal Name", text: "King Arthur", decorationId: "crown", groupId: "framed" },
  { id: "discord-channel", label: "Discord Channel", text: "announcements", decorationId: "brackets", groupId: "decorated" },
  { id: "wedding", label: "Wedding", text: "Emma & Liam", decorationId: "soft-heart", groupId: "framed" },
] as const;

const MONOSPACE_PRESETS = [
  "dev.mode 2026",
  "Hello World",
  "Typewriter",
  "v1.0.4",
  "Hacker Name",
  "Est. 2026",
] as const;

/** Monospace recipes: context presets that set text + decoration + category. */
const MONOSPACE_RECIPES = [
  { id: "terminal", label: "Terminal", text: "user@lingojam:~$ hello", decorationId: "none", groupId: "classic" },
  { id: "code-comment", label: "Code Comment", text: "TODO: ship it", decorationId: "none", groupId: "framed" },
  { id: "typewriter", label: "Typewriter", text: "Dear Diary 2026", decorationId: "signature-line", groupId: "classic" },
  { id: "hacker-name", label: "Hacker Name", text: "Shadow Fox 07", decorationId: "brackets", groupId: "decorated" },
  { id: "discord-code", label: "Discord Code", text: "server-info", decorationId: "none", groupId: "framed" },
  { id: "retro", label: "Retro", text: "Retro Wave 84", decorationId: "retro-wave", groupId: "fullwidth" },
] as const;

const INSTAGRAM_PRESETS = [
  "Digital Creator",
  "soft heart, loud dreams",
  "Welcome to my feed",
  "dm for collabs",
  "Est. 2026",
  "new post live",
] as const;

/** Instagram recipes: context presets that set text + decoration + category. */
const INSTAGRAM_RECIPES = [
  { id: "bio-heading", label: "Bio Heading", text: "Digital Creator", decorationId: "sparkles", groupId: "script" },
  { id: "aesthetic-bio", label: "Aesthetic Bio", text: "soft heart, loud dreams", decorationId: "soft-heart", groupId: "aesthetic" },
  { id: "cute-name", label: "Cute Name", text: "hello cuties", decorationId: "flower", groupId: "cute" },
  { id: "attitude", label: "Attitude", text: "born to stand out", decorationId: "crown", groupId: "bold" },
  { id: "caption-hook", label: "Caption Hook", text: "new post live", decorationId: "hearts", groupId: "decorated" },
  { id: "minimal", label: "Minimal", text: "less, but better", decorationId: "none", groupId: "aesthetic" },
] as const;

const DISCORD_PRESETS = [
  "Shadow Fox",
  "Server Admin",
  "general chat",
  "gg only",
  "Est. 2026",
  "Night Owl",
] as const;

/** Discord recipes: context presets that set text + decoration + category. */
const DISCORD_RECIPES = [
  { id: "gaming-name", label: "Gaming Name", text: "Shadow Fox 07", decorationId: "warrior", groupId: "gaming" },
  { id: "server-admin", label: "Server Admin", text: "Server Admin", decorationId: "crown", groupId: "bold" },
  { id: "channel-name", label: "Channel Name", text: "announcements", decorationId: "brackets", groupId: "decorated" },
  { id: "cute-nickname", label: "Cute Nickname", text: "mochi chan", decorationId: "soft-heart", groupId: "cute" },
  { id: "gothic-clan", label: "Gothic Clan", text: "Dark Legion", decorationId: "none", groupId: "gothic" },
  { id: "aesthetic-bio", label: "Aesthetic Bio", text: "soft heart, loud dreams", decorationId: "sparkles", groupId: "aesthetic" },
] as const;

const TIKTOK_PRESETS = [
  "new video live",
  "daily edits",
  "soft heart loud dreams",
  "pov: it worked",
  "gg only",
  "Est. 2026",
] as const;

/** TikTok recipes: context presets that set text + decoration + category. */
const TIKTOK_RECIPES = [
  { id: "bio-heading", label: "Bio Heading", text: "daily videos", decorationId: "sparkles", groupId: "script" },
  { id: "aesthetic-bio", label: "Aesthetic Bio", text: "soft heart loud dreams", decorationId: "soft-heart", groupId: "aesthetic" },
  { id: "cute-name", label: "Cute Name", text: "hello cuties", decorationId: "flower", groupId: "cute" },
  { id: "gaming-name", label: "Gaming Name", text: "Shadow Fox 07", decorationId: "warrior", groupId: "gaming" },
  { id: "caption-hook", label: "Caption Hook", text: "new video live", decorationId: "hearts", groupId: "decorated" },
  { id: "bold-name", label: "Bold Name", text: "born to stand out", decorationId: "crown", groupId: "bold" },
] as const;

const BOLD_PRESETS = [
  "Breaking News",
  "Important",
  "Sale 50% Off",
  "New Video",
  "Read This",
  "Est. 2026",
] as const;

export function CursiveTool({
  styleIds,
  toolPath,
  inputPlaceholder,
  curatedTitle,
  curatedFilterGroups,
  variant = "cursive",
}: CursiveToolProps) {
  const isBold = variant === "bold";
  const isItalic = variant === "italic";
  const isGothic = variant === "gothic";
  const isBubble = variant === "bubble";
  const isSmall = variant === "small";
  const isSmallCaps = variant === "small-caps";
  const isMonospace = variant === "monospace";
  const isInstagram = variant === "instagram";
  const isDiscord = variant === "discord";
  const isTikTok = variant === "tiktok";
  const prefix = variant;
  const presets = isBold
    ? BOLD_PRESETS
    : isItalic
      ? ITALIC_PRESETS
      : isGothic
        ? GOTHIC_PRESETS
        : isBubble
          ? BUBBLE_PRESETS
          : isSmall
            ? SMALL_PRESETS
            : isSmallCaps
              ? SMALL_CAPS_PRESETS
              : isMonospace
                ? MONOSPACE_PRESETS
                : isInstagram
                  ? INSTAGRAM_PRESETS
                  : isDiscord
                    ? DISCORD_PRESETS
                    : isTikTok
                      ? TIKTOK_PRESETS
                      : CURSIVE_EXAMPLE_PRESETS;
  const [inputText, setInputText] = useState<string>(
    isBold ? "Make It Bold" : isItalic ? "Stay Curious" : isGothic ? "Dark Knight" : isBubble ? "Bubble Tea" : isSmall ? "tiny name" : isSmallCaps ? "Minimal Bio" : isMonospace ? "dev.mode 2026" : isInstagram ? "Digital Creator" : isDiscord ? "Shadow Fox" : isTikTok ? "new video live" : "Hello Beautiful",
  );
  const [previewStyleId, setPreviewStyleId] = useState<string>(
    isBold ? "bold" : isItalic ? "italic" : isGothic ? "bold-fraktur" : isBubble ? "bubble" : isSmall ? "superscript" : isSmallCaps ? "small-text" : isMonospace ? "monospace" : isInstagram ? "bold-script" : isDiscord ? "bold-sans" : isTikTok ? "bold-sans" : "bold-script",
  );
  const [tab, setTab] = useState<GeneratorMode>("copy");
  const [activeRecipeId, setActiveRecipeId] = useState<string | null>(null);
  const [recipeSignal, setRecipeSignal] = useState<{
    decorationId: string;
    groupId: string;
    nonce: number;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyAllRef = useRef<{ getter: () => string; disabled: boolean }>({
    getter: () => "",
    disabled: true,
  });
  const [copyAllDisabled, setCopyAllDisabled] = useState<boolean>(true);
  const { recentInputs } = useSyncExternalStore(
    subscribePreferences,
    getPreferencesSnapshot,
    getServerPreferencesSnapshot,
  );

  const showFeedback = useCallback((message: string) => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    setFeedback(message);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 2200);
  }, []);

  const handleStyleCardClick = useCallback((style: TextStyle) => {
    setPreviewStyleId(style.id);
  }, []);

  const handleCopyAllRegister = useCallback(
    (getter: () => string, disabled: boolean) => {
      copyAllRef.current = { getter, disabled };
      setCopyAllDisabled(disabled);
    },
    [],
  );

  const handleCopyAll = useCallback(async () => {
    const payload = copyAllRef.current.getter();
    if (!payload) {
      return;
    }
    const result = await copyTextToClipboard(payload);
    if (result.ok && inputText.trim().length > 0) {
      recordRecentInput(inputText);
    }
    showFeedback(result.ok ? "Copied all ✓" : "Copy blocked in this browser");
  }, [showFeedback, inputText]);

  const handlePaste = useCallback(async () => {
    try {
      const pasted = await navigator.clipboard.readText();
      if (pasted) {
        setInputText(pasted.slice(0, 1000));
        showFeedback("Pasted ✓");
      } else {
        showFeedback("Clipboard is empty");
      }
    } catch {
      showFeedback("Paste blocked — press Ctrl+V in the box");
    }
  }, [showFeedback]);

  const handleRandom = useCallback(() => {
    const pool = isBold ? BOLD_PRESETS : isItalic ? ITALIC_PRESETS : isGothic ? GOTHIC_PRESETS : isBubble ? BUBBLE_PRESETS : isSmall ? SMALL_PRESETS : isSmallCaps ? SMALL_CAPS_PRESETS : isMonospace ? MONOSPACE_PRESETS : isInstagram ? INSTAGRAM_PRESETS : isDiscord ? DISCORD_PRESETS : isTikTok ? TIKTOK_PRESETS : RANDOM_EXAMPLES;
    const candidates = pool.filter((item) => item !== inputText);
    const picked =
      candidates[Math.floor(Math.random() * candidates.length)] ??
      pool[0];
    setInputText(picked);
  }, [inputText, isBold, isItalic, isGothic, isBubble, isSmall, isSmallCaps, isMonospace, isInstagram, isDiscord, isTikTok]);

  const handleCopyInvisible = useCallback(async () => {
    const result = await copyTextToClipboard(INVISIBLE_CHARACTER);
    showFeedback(
      result.ok
        ? "Invisible space copied — paste it between name words ✓"
        : "Copy blocked in this browser",
    );
  }, [showFeedback]);

  const handlePlainText = useCallback(() => {
    // Reverse-map styled letters/digits (incl. enclosed bubble forms
    // and whole numbers like ⑩) back to plain text.
    setInputText((prev) => normalizeFancyUnicodeToPlain(prev));
    showFeedback("Converted to plain text ✓");
  }, [showFeedback]);

  return (
    <>
      {/* Unified tool card: presets, tabs, one shared input, utilities */}
      <div className="mx-auto max-w-[1200px] px-4 pt-5 sm:px-6">
        <div
          data-testid={`${prefix}-tool-card`}
          className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5"
        >
          <div
            className="flex flex-wrap items-center justify-center gap-1.5"
            aria-label="Example phrases"
          >
            <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Try:
            </span>
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                data-testid={`${prefix}-preset-${preset.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                onClick={() => setInputText(preset)}
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all duration-150 hover:-translate-y-px sm:min-h-8",
                  inputText === preset
                    ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
                    : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
                )}
              >
                {preset}
              </button>
            ))}
          </div>

          {variant === "cursive" || variant === "small-caps" || variant === "monospace" || variant === "instagram" || variant === "discord" || variant === "tiktok" ? (
            <div
              className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5"
              aria-label={`${variant} recipes`}
              data-testid={`${prefix}-recipes`}
            >
              <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
                Recipes:
              </span>
              {(isTikTok ? TIKTOK_RECIPES : isDiscord ? DISCORD_RECIPES : isInstagram ? INSTAGRAM_RECIPES : isMonospace ? MONOSPACE_RECIPES : isSmallCaps ? SMALL_CAPS_RECIPES : CURSIVE_RECIPES).map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  data-testid={`${prefix}-recipe-${recipe.id}`}
                  aria-pressed={activeRecipeId === recipe.id}
                  onClick={() => {
                    setInputText(recipe.text);
                    setActiveRecipeId(recipe.id);
                    setTab("copy");
                    setRecipeSignal({
                      decorationId: recipe.decorationId,
                      groupId: recipe.groupId,
                      nonce: Date.now(),
                    });
                  }}
                  className={cn(
                    "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all duration-150 hover:-translate-y-px sm:min-h-8",
                    activeRecipeId === recipe.id
                      ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
                      : "border-dashed border-brand-primary/40 bg-[#FFF8FB] text-brand-primary hover:border-brand-primary",
                  )}
                >
                  {recipe.label}
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-4">
            <GeneratorModeTabs
              mode={tab}
              onModeChange={setTab}
              testIdPrefix={prefix}
              ariaLabel={`${variant[0]!.toUpperCase()}${variant.slice(1)} generator mode`}
            />
          </div>

          {/* One shared input for both tabs */}
          <div className="mt-4 flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="relative flex min-w-0 flex-1 items-center rounded-2xl border-2 border-brand-primary/60 bg-bg-main transition-all duration-150 focus-within:border-brand-primary focus-within:shadow-[0_0_0_3px_rgba(217,70,120,0.12)]">
              <span
                aria-hidden="true"
                className="ml-2.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#52001F] to-[#800F3A] text-white min-[480px]:flex sm:ml-3"
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
              </span>
              <label htmlFor={`${prefix}-shared-input`} className="sr-only">
                Type your text
              </label>
              <input
                id={`${prefix}-shared-input`}
                data-testid={`${prefix}-shared-input`}
                type="text"
                value={inputText}
                maxLength={1000}
                onChange={(event) => setInputText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && inputText.trim().length > 0) {
                    recordRecentInput(inputText);
                  }
                }}
                placeholder={inputPlaceholder}
                className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-text-main outline-none"
              />
              {inputText ? (
                <button
                  type="button"
                  aria-label="Clear text"
                  data-testid={`${prefix}-clear-input`}
                  onClick={() => setInputText("")}
                  className="mr-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => void handlePaste()}
                aria-label="Paste from clipboard"
                title="Paste"
                data-testid={`${prefix}-paste`}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-[#f5f5f5] hover:text-brand-primary dark:hover:bg-white/5"
              >
                <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
              </button>
              <ControlMenu
                testId={`${prefix}-recent-menu`}
                ariaLabel="Recent texts"
                buttonClassName="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-[#f5f5f5] hover:text-brand-primary dark:hover:bg-white/5"
                label={<Clock className="h-4 w-4" aria-hidden="true" />}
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
                              setInputText(entry);
                              close();
                            }}
                            className={controlMenuItemClass}
                          >
                            <Clock className="h-3.5 w-3.5 shrink-0 text-white/70" aria-hidden="true" />
                            <span className="min-w-0 truncate">{entry}</span>
                          </button>
                        ))}
                        <button
                          type="button"
                          role="menuitem"
                          data-testid="clear-recent-history"
                          onClick={() => {
                            clearRecentInputs();
                            close();
                          }}
                          className="flex min-h-9 w-full cursor-pointer items-center rounded-xl px-3 text-left text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          Clear
                        </button>
                      </>
                    ) : (
                      <p className="px-3 py-2 text-sm text-white/70">
                        No recent texts yet
                      </p>
                    )}
                  </div>
                )}
              </ControlMenu>
              <ControlMenu
                testId={`${prefix}-more-menu`}
                ariaLabel="More input actions"
                buttonClassName="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-[#f5f5f5] hover:text-brand-primary dark:hover:bg-white/5"
                label={<MoreHorizontal className="h-4 w-4" aria-hidden="true" />}
              >
                {(close) => (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${prefix}-random`}
                      onClick={() => {
                        handleRandom();
                        close();
                      }}
                      className={controlMenuItemClass}
                    >
                      <Dices className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                      Random example
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${prefix}-copy-invisible`}
                      title="Copies the invisible Hangul filler character gamers use as a space in names"
                      onClick={() => {
                        void handleCopyInvisible();
                        close();
                      }}
                      className={controlMenuItemClass}
                    >
                      <EyeOff className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                      Copy invisible space (gaming name)
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${prefix}-plain-text`}
                      title="Convert fancy Unicode text in the box back to normal plain text"
                      onClick={() => {
                        handlePlainText();
                        close();
                      }}
                      className={controlMenuItemClass}
                    >
                      <Eraser className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                      Fancy → Plain text
                    </button>
                  </>
                )}
              </ControlMenu>
              <span className="mr-3 hidden shrink-0 text-xs font-medium text-text-secondary tabular-nums min-[480px]:block">
                {inputText.length} / 1,000
              </span>
            </div>
            {tab === "copy" ? (
              <button
                type="button"
                data-testid={`${prefix}-copy-all`}
                disabled={copyAllDisabled}
                onClick={() => void handleCopyAll()}
                className="inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#800F3A] to-[#D94678] px-4 text-sm font-bold whitespace-nowrap text-white shadow transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy All
              </button>
            ) : null}
          </div>

          {/* Compact name-limit line (same as Fancy page, under the input) */}
          <NameLimitChecker text={inputText} compact />
        </div>
      </div>

      {tab === "copy" ? (
        <>
          <FancyTextGenerator
            styleIds={styleIds}
            toolPath={toolPath}
            defaultInputText={isBold ? "Make It Bold" : isItalic ? "Stay Curious" : isGothic ? "Dark Knight" : isBubble ? "Bubble Tea" : isSmall ? "tiny name" : isSmallCaps ? "Minimal Bio" : isMonospace ? "dev.mode 2026" : isInstagram ? "Digital Creator" : isDiscord ? "Shadow Fox" : isTikTok ? "new video live" : "Hello Beautiful"}
            inputPlaceholder={inputPlaceholder}
            curatedTitle={curatedTitle}
            compactCards
            showUtilityStrip
            showSearch
            curatedFilterGroups={curatedFilterGroups}
            initialVisibleCount={styleIds.length}
            inputText={inputText}
            onInputTextChange={setInputText}
            onStyleCardClick={handleStyleCardClick}
            cursiveOptions
            hideStickyInput
            onCopyAllRegister={handleCopyAllRegister}
            recipeSignal={variant === "cursive" || variant === "small-caps" || variant === "monospace" || variant === "instagram" || variant === "discord" || variant === "tiktok" ? recipeSignal : null}
          />

          {isMonospace ? <MonospaceMarkupPanel text={inputText} /> : null}

          {isTikTok ? (
            <TikTokPanel
              inputText={inputText}
              selectedStyleId={previewStyleId}
            />
          ) : isDiscord ? (
            <DiscordPanel
              inputText={inputText}
              selectedStyleId={previewStyleId}
            />
          ) : isInstagram ? (
            <InstagramBioBuilder
              inputText={inputText}
              selectedStyleId={previewStyleId}
            />
          ) : (
          <section aria-label="Platform preview" className="fancy-band-preview mt-2">
            <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
              <PlatformPreview
                text={inputText}
                onTextChange={setInputText}
                selectedStyleId={previewStyleId}
                onSelectedStyleIdChange={setPreviewStyleId}
              />
            </div>
          </section>
          )}
        </>
      ) : isTikTok ? (
          <CursiveImageFonts
            text={inputText}
            fonts={TIKTOK_IMAGE_FONTS}
            fontDir="tiktok"
            filePrefix="lingojam-tiktok"
            ariaLabel="TikTok image fonts"
            fallbackText="new video live"
            genericFamily="sans-serif"
            initialColor="#ffffff"
            initialBackgroundId="dark"
            note="Real bold, aesthetic and display fonts as images — white on dark by default for video overlays, cover text and logos. Download PNG or SVG. For your name, bio, captions and comments use the Copy & Paste tab, because TikTok fields need text, not pictures."
          />
        ) : isDiscord ? (
          <CursiveImageFonts
            text={inputText}
            fonts={DISCORD_IMAGE_FONTS}
            fontDir="discord"
            filePrefix="lingojam-discord"
            ariaLabel="Discord image fonts"
            fallbackText="Shadow Fox"
            genericFamily="sans-serif"
            initialColor="#ffffff"
            initialBackgroundId="dark"
            note="Real gaming and display fonts as images — white on dark by default for server banners, role icons, stream overlays and logos. Download PNG or SVG. For display names, nicknames and bios use the Copy & Paste tab, because Discord fields need text, not pictures."
          />
        ) : isInstagram ? (
          <CursiveImageFonts
            text={inputText}
            fonts={INSTAGRAM_IMAGE_FONTS}
            fontDir="instagram"
            filePrefix="lingojam-instagram"
            ariaLabel="Instagram image fonts"
            fallbackText="Digital Creator"
            genericFamily="cursive"
            note="Real aesthetic, script and display fonts as images — download PNG or SVG for highlight covers, quote posts, story text and logos. For your bio and name use the Copy & Paste tab, because Instagram fields need text, not pictures."
          />
        ) : isMonospace ? (
          <CursiveImageFonts
            text={inputText}
            fonts={MONOSPACE_IMAGE_FONTS}
            fontDir="monospace"
            filePrefix="lingojam-monospace"
            ariaLabel="Monospace image fonts"
            fallbackText="dev.mode 2026"
            genericFamily="monospace"
            initialColor="#4ADE80"
            initialBackgroundId="dark"
            note="Real monospace typefaces as images — terminal green on dark by default; download PNG or SVG for code screenshots, dev logos, stream overlays and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isSmallCaps ? (
          <CursiveImageFonts
            text={inputText}
            fonts={SMALL_CAPS_IMAGE_FONTS}
            fontDir="small-caps"
            filePrefix="lingojam-small-caps"
            ariaLabel="Small caps image fonts"
            fallbackText="Minimal Bio"
            genericFamily="serif"
            note="Real elegant caps and serif fonts as images — text renders exactly as typed, and capitals in these fonts give the refined small-caps look for logos, headings and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isSmall ? (
          <CursiveImageFonts
            text={inputText}
            fonts={SMALL_IMAGE_FONTS}
            fontDir="small"
            filePrefix="lingojam-small"
            ariaLabel="Small image fonts"
            fallbackText="tiny name"
            genericFamily="sans-serif"
            minSize={12}
            defaultSize={36}
            note="Real clean minimal fonts as images — drag Size down to 12px for truly small PNG labels, watermarks and footnotes. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isBubble ? (
          <CursiveImageFonts
            text={inputText}
            fonts={BUBBLE_IMAGE_FONTS}
            fontDir="bubble"
            filePrefix="lingojam-bubble"
            ariaLabel="Bubble image fonts"
            fallbackText="Bubble Tea"
            genericFamily="sans-serif"
            note="Real rounded bubble fonts as images — download PNG for stickers, party invites, logos and thumbnails. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isGothic ? (
          <CursiveImageFonts
            text={inputText}
            fonts={GOTHIC_IMAGE_FONTS}
            fontDir="gothic"
            filePrefix="lingojam-gothic"
            ariaLabel="Gothic image fonts"
            fallbackText="Dark Knight"
            genericFamily="serif"
            note="Real blackletter fonts as images — download PNG for tattoos, band logos, posters and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isItalic ? (
          <CursiveImageFonts
            text={inputText}
            fonts={ITALIC_IMAGE_FONTS}
            fontDir="italic"
            filePrefix="lingojam-italic"
            ariaLabel="Italic image fonts"
            fallbackText="Stay Curious"
            genericFamily="serif"
            note="Real italic fonts as images — download PNG for quote cards, book covers, posters and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isBold ? (
          <CursiveImageFonts
            text={inputText}
            fonts={BOLD_IMAGE_FONTS}
            fontDir="bold"
            filePrefix="lingojam-bold"
            ariaLabel="Bold image fonts"
            fallbackText="Make It Bold"
            genericFamily="sans-serif"
            note="Real heavyweight fonts as images — download PNG for thumbnails, posters, logos and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : (
          <CursiveImageFonts text={inputText} />
      )}

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          data-testid={`${prefix}-toast`}
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#52001F] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#F294B4]" aria-hidden="true" />
          {feedback}
        </div>
      ) : null}
    </>
  );
}
