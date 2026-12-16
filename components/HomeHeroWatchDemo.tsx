"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gamepad2,
  Heart,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { BRAND_NAME, SITE_DOMAIN, TEXT_STYLE_COUNT } from "@/lib/site-config";

interface DemoSceneMeta {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}

const DEFAULT_SCENE: DemoSceneMeta = {
  id: "fancy-fonts",
  shortLabel: "Fancy Fonts",
  title: `${TEXT_STYLE_COUNT} Instant Unicode Font Styles`,
  subtitle: "Type once — Bold, Cursive, Gothic, Bubble & more update live",
  ctaLabel: "Try Fancy Text Generator",
  ctaHref: "/fancy-text-generator",
};

const DEMO_SCENES: readonly DemoSceneMeta[] = [
  DEFAULT_SCENE,
  {
    id: "social-media",
    shortLabel: "Social Media",
    title: "Stylish Bios for Social Apps",
    subtitle: "Copy & paste directly into Instagram, TikTok, Discord & WhatsApp",
    ctaLabel: "Open Instagram Fonts",
    ctaHref: "/instagram-fonts",
  },
  {
    id: "gaming-names",
    shortLabel: "Gaming Names",
    title: "Pro Gaming & Clan Nicknames",
    subtitle: "Stylish symbols & tags ready for PUBG, Free Fire, BGMI & Roblox",
    ctaLabel: "Open Gaming Name Generator",
    ctaHref: "/gaming-name-generator",
  },
  {
    id: "translators",
    shortLabel: "Translators",
    title: "Text Converters & Translators",
    subtitle: "Flip, reverse, or encode text to Morse Code & UTF-8 Binary instantly",
    ctaLabel: "Open Text Converters",
    ctaHref: "/morse-code-translator",
  },
  {
    id: "custom-studio",
    shortLabel: "Custom Studio",
    title: "Custom Borders, Favorites & PNG Export",
    subtitle: "Combine alphabets, borders & symbols — 100% free & private",
    ctaLabel: "Start Creating Now",
    ctaHref: "/fancy-text-generator",
  },
];

// 5 scenes x 48 ticks x 100ms = 24.0s full interactive product demo
const TICKS_PER_SCENE = 48;
const TOTAL_TICKS = DEMO_SCENES.length * TICKS_PER_SCENE;

const FANCY_DEMO_INPUT = BRAND_NAME; // styled outputs below match the placeholder name
const FANCY_STYLES = [
  { id: "bold", name: "Bold", output: "𝐋𝐢𝐧𝐠𝐨𝐉𝐚𝐦" },
  { id: "cursive", name: "Cursive Script", output: "𝐿𝑖𝑛𝑔𝑜𝐽𝑎𝑚" },
  { id: "gothic", name: "Gothic Fraktur", output: "𝔏𝔦𝔫𝔤𝔬𝔍𝔞𝔪" },
  { id: "bubble", name: "Bubble", output: "ⓁⓘⓝⓖⓞⒿⓐⓜ" },
] as const;

const GAMING_DEMO_INPUT = "Shadow";
const GAMING_RESULTS = [
  { id: "g1", tag: "Pro Clan", output: "꧁༒☬𝐒𝐡𝐚𝐝𝐨𝐰☬༒꧂" },
  { id: "g2", tag: "Aesthetic", output: "⚡ ᏕᏂᏗᎴᎧᏇ 亗" },
  { id: "g3", tag: "Clean Tag", output: "★ 𝕊𝕙𝕒𝕕𝕠𝕨 ★" },
] as const;

const TRANSLATOR_INPUT = "Hello";
const TRANSLATOR_RESULTS = [
  { id: "t1", label: "Reverse Text", output: "olleH" },
  { id: "t2", label: "Upside Down", output: "oןןǝH" },
  { id: "t3", label: "Morse Code", output: ".... . .-.. .-.. ---" },
  { id: "t4", label: "Binary UTF-8", output: "01001000 01100101 01101100 ..." },
] as const;

function formatTime(ticks: number): string {
  const totalSeconds = Math.floor(ticks / 10);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Interactive "Watch Demo" trigger and complete 5-scene animated product demo player
 * for the Hero section. Covers Fancy Fonts, Social Media Bios, Gaming Names,
 * Translators, and Custom Studio inside a sleek media-player modal.
 */
export function HomeHeroWatchDemo() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [tick, setTick] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      } else if (event.key === " ") {
        const tag = (event.target as HTMLElement | null)?.tagName;
        if (tag !== "BUTTON" && tag !== "A") {
          event.preventDefault();
          setPlaying((prev) => !prev);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open || !playing) return;

    const timer = window.setInterval(() => {
      setTick((prev) => (prev >= TOTAL_TICKS - 1 ? 0 : prev + 1));
    }, 100);

    return () => window.clearInterval(timer);
  }, [open, playing]);

  function handleOpen() {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCopiedId(null);
    setTick(prefersReducedMotion ? 34 : 0);
    setPlaying(!prefersReducedMotion);
    setOpen(true);
  }

  function handleSelectScene(sceneIndex: number) {
    const clamped = Math.max(0, Math.min(DEMO_SCENES.length - 1, sceneIndex));
    setTick(clamped * TICKS_PER_SCENE + 2);
  }

  function handleReplay() {
    setTick(0);
    setPlaying(true);
  }

  async function handleCopySample(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1500);
    } catch {
      // Ignore blocked clipboard permissions gracefully
    }
  }

  const sceneIndex = Math.min(
    DEMO_SCENES.length - 1,
    Math.floor(tick / TICKS_PER_SCENE),
  );
  const localTick = tick - sceneIndex * TICKS_PER_SCENE;
  const activeScene = DEMO_SCENES[sceneIndex] ?? DEFAULT_SCENE;
  const progressPercent = Math.min(100, (tick / (TOTAL_TICKS - 1)) * 100);

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-testid="hero-watch-demo"
        className="group inline-flex min-h-12 cursor-pointer items-center gap-3 rounded-full pr-2 text-sm font-semibold text-[#52001F] transition-colors hover:text-[#800F3A] sm:text-[15px]"
      >
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FCEAF1] text-[#800F3A] transition-colors group-hover:bg-[#800F3A] group-hover:text-white"
        >
          <Play className="ml-0.5 h-4 w-4 fill-current" />
        </span>
        <span>Watch Demo</span>
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="hero-demo-title"
              data-testid="hero-demo-modal"
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#24121D]/65 p-3 backdrop-blur-xs sm:p-5"
              onClick={() => setOpen(false)}
            >
              <div
                className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#F1DCE5] bg-white shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                {/* Modal Top Bar */}
                <div className="flex items-center justify-between gap-3 border-b border-[#F1DCE5] px-5 py-3.5 sm:px-6">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FCEAF1] text-[#800F3A]">
                      <Play
                        className="ml-0.5 h-4 w-4 fill-current"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0">
                      <h2
                        id="hero-demo-title"
                        className="font-display truncate text-base font-bold text-[#24121D] sm:text-lg"
                      >
                        {BRAND_NAME} Complete Tour
                      </h2>
                      <p className="truncate text-xs text-[#70616A]">
                        Scene {sceneIndex + 1} of {DEMO_SCENES.length} &middot;{" "}
                        {activeScene.title}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close demo"
                    data-testid="hero-demo-close"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#F1DCE5] text-[#70616A] transition-colors hover:bg-[#FCEAF1] hover:text-[#800F3A]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Clickable Chapter Tabs */}
                <div
                  role="tablist"
                  aria-label="Demo chapters"
                  className="tabs-scroll-hidden flex items-center gap-1.5 overflow-x-auto border-b border-[#F1DCE5] bg-[#FCEAF1]/35 px-4 py-2.5 sm:px-6"
                >
                  {DEMO_SCENES.map((scene, idx) => {
                    const isCurrent = idx === sceneIndex;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        data-testid={`demo-chapter-${scene.id}`}
                        onClick={() => handleSelectScene(idx)}
                        className={cn(
                          "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors",
                          isCurrent
                            ? "bg-[#800F3A] text-white"
                            : "bg-white text-[#70616A] hover:bg-[#FCEAF1] hover:text-[#800F3A]",
                        )}
                      >
                        <span className="opacity-75">{idx + 1}.</span>
                        <span>{scene.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Cinematic Interactive Video Stage */}
                <div className="flex-1 overflow-y-auto bg-gradient-to-b from-[#FFF9FB] to-white px-4 py-4 sm:px-6 sm:py-5">
                  {/* Mock Browser Frame */}
                  <div className="overflow-hidden rounded-2xl border border-[#F1DCE5] bg-white shadow-[0_14px_34px_-18px_rgba(128,15,58,0.18)]">
                    {/* Browser Chrome Header */}
                    <div className="flex items-center justify-between border-b border-[#F1DCE5] bg-[#FCEAF1]/40 px-4 py-2">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#800F3A]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#52001F]/70" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#D8B4C4]" />
                      </div>
                      <span className="rounded-full bg-white px-3 py-0.5 text-[11px] font-medium text-[#70616A]">
                        {SITE_DOMAIN}{activeScene.ctaHref}
                      </span>
                      <span className="text-[11px] font-semibold text-[#800F3A]">
                        LIVE DEMO
                      </span>
                    </div>

                    {/* Scene Viewport Body (Fixed Comfortable Min-Height to Prevent Jump) */}
                    <div className="min-h-[268px] p-4 sm:p-5">
                      {/* SCENE 1: FANCY FONTS */}
                      {sceneIndex === 0 ? (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between rounded-xl border border-[#F1DCE5] bg-[#FCEAF1]/25 px-3.5 py-2.5">
                            <div className="flex items-center font-heading text-sm font-semibold text-[#24121D] sm:text-base">
                              <span>
                                {FANCY_DEMO_INPUT.slice(
                                  0,
                                  Math.min(
                                    FANCY_DEMO_INPUT.length,
                                    Math.floor(localTick / 1.4) + 1,
                                  ),
                                )}
                              </span>
                              {playing ? (
                                <span
                                  aria-hidden="true"
                                  className="hero-caret-blink ml-0.5 inline-block h-4 w-0.5 bg-[#800F3A]"
                                />
                              ) : null}
                            </div>
                            <span className="rounded-full bg-[#FCEAF1] px-2.5 py-0.5 text-[11px] font-semibold text-[#800F3A]">
                              90 Styles Ready
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {FANCY_STYLES.map((style, idx) => {
                              const visible = localTick >= 8 + idx * 4;
                              const isHighlighted =
                                (localTick >= 30 && style.id === "cursive") ||
                                copiedId === style.id;
                              const isFav =
                                localTick >= 37 && style.id === "bold";
                              return (
                                <div
                                  key={style.id}
                                  className={cn(
                                    "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-all duration-300",
                                    visible
                                      ? "translate-y-0 opacity-100"
                                      : "translate-y-2 opacity-20",
                                    isHighlighted
                                      ? "border-[#800F3A] bg-[#FCEAF1]/55"
                                      : "border-[#F1DCE5] bg-white",
                                  )}
                                >
                                  <div className="min-w-0">
                                    <p className="text-[11px] font-medium text-[#70616A]">
                                      {style.name}
                                    </p>
                                    <p className="font-unicode-preview truncate text-base text-[#24121D]">
                                      {visible ? style.output : "—"}
                                    </p>
                                  </div>
                                  <div className="flex shrink-0 items-center gap-1">
                                    <span
                                      aria-hidden="true"
                                      className={cn(
                                        "flex h-7 w-7 items-center justify-center rounded-full border text-xs transition-colors",
                                        isFav
                                          ? "border-[#800F3A] bg-[#FCEAF1] text-[#800F3A]"
                                          : "border-[#F1DCE5] text-[#70616A]",
                                      )}
                                    >
                                      <Heart
                                        className={cn(
                                          "h-3.5 w-3.5",
                                          isFav && "fill-[#800F3A]",
                                        )}
                                      />
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopySample(style.id, style.output)
                                      }
                                      className={cn(
                                        "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors",
                                        isHighlighted
                                          ? "bg-[#800F3A] text-white"
                                          : "bg-[#FCEAF1] text-[#800F3A] hover:bg-[#800F3A] hover:text-white",
                                      )}
                                    >
                                      {isHighlighted ? (
                                        <>
                                          <Check className="h-3 w-3" />
                                          <span>Copied</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="h-3 w-3" />
                                          <span>Copy</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}

                      {/* SCENE 2: SOCIAL MEDIA BIOS */}
                      {sceneIndex === 1 ? (
                        <div className="space-y-4">
                          <div className="rounded-2xl border border-[#F1DCE5] bg-[#FCEAF1]/25 p-4">
                            <div className="flex items-center gap-3">
                              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#800F3A] font-display text-lg font-bold text-white">
                                LJ
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="font-unicode-preview text-sm font-bold text-[#24121D] sm:text-base">
                                  {localTick >= 10
                                    ? "✨ 𝒞𝓇𝑒𝒶𝓉𝒾𝓋𝑒 𝒮𝓉𝓊𝒹𝒾𝑜 ✨"
                                    : "Creative Studio"}
                                </p>
                                <p className="text-xs text-[#70616A]">
                                  @lingojam.creator
                                </p>
                              </div>
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                                  localTick >= 18
                                    ? "bg-[#800F3A] text-white"
                                    : "bg-[#FCEAF1] text-[#800F3A]",
                                )}
                              >
                                {localTick >= 18 ? "Bio Styled ✓" : "Styling..."}
                              </span>
                            </div>

                            <div className="mt-3 rounded-xl border border-[#F1DCE5] bg-white px-3.5 py-2.5">
                              <p className="font-unicode-preview text-sm leading-relaxed text-[#24121D]">
                                {localTick >= 16
                                  ? "𝐁𝐨𝐥𝐝 𝐈𝐝𝐞𝐚𝐬 • 𝒟𝒶𝒾𝓁𝓎 𝐼𝓃𝓈𝓅𝑜 • Ⓒⓞⓞⓛ Ⓑⓘⓞⓢ"
                                  : "Bold Ideas • Daily Inspo • Cool Bios"}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#70616A]">
                              <Share2 className="h-3.5 w-3.5 text-[#800F3A]" />
                              <span>Unicode compatibility verified for:</span>
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {[
                                "Instagram",
                                "TikTok",
                                "Discord",
                                "WhatsApp",
                                "Facebook",
                                "X / Twitter",
                              ].map((platform, idx) => {
                                const active = localTick >= 20 + idx * 3;
                                return (
                                  <span
                                    key={platform}
                                    className={cn(
                                      "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-300",
                                      active
                                        ? "border-[#800F3A]/40 bg-[#FCEAF1] text-[#800F3A]"
                                        : "border-[#F1DCE5] bg-white text-[#70616A]",
                                    )}
                                  >
                                    {active ? (
                                      <Check className="h-3 w-3" />
                                    ) : null}
                                    <span>{platform}</span>
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {/* SCENE 3: GAMING NAMES */}
                      {sceneIndex === 2 ? (
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F1DCE5] bg-[#FCEAF1]/25 px-3.5 py-2.5">
                            <div className="flex items-center gap-2">
                              <Gamepad2 className="h-4 w-4 text-[#800F3A]" />
                              <span className="font-heading text-sm font-semibold text-[#24121D]">
                                {GAMING_DEMO_INPUT.slice(
                                  0,
                                  Math.min(
                                    GAMING_DEMO_INPUT.length,
                                    Math.floor(localTick / 1.6) + 1,
                                  ),
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#800F3A]">
                              <span className="rounded-full bg-white px-2 py-0.5">
                                PUBG
                              </span>
                              <span className="rounded-full bg-white px-2 py-0.5">
                                Free Fire
                              </span>
                              <span className="rounded-full bg-white px-2 py-0.5">
                                BGMI
                              </span>
                              <span className="rounded-full bg-white px-2 py-0.5">
                                Roblox
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            {GAMING_RESULTS.map((item, idx) => {
                              const visible = localTick >= 10 + idx * 6;
                              const highlighted =
                                (localTick >= 32 && idx === 0) ||
                                copiedId === item.id;
                              return (
                                <div
                                  key={item.id}
                                  className={cn(
                                    "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-all duration-300",
                                    visible
                                      ? "translate-y-0 opacity-100"
                                      : "translate-y-2 opacity-20",
                                    highlighted
                                      ? "border-[#800F3A] bg-[#FCEAF1]/55"
                                      : "border-[#F1DCE5] bg-white",
                                  )}
                                >
                                  <div className="min-w-0">
                                    <span className="inline-block rounded-full bg-[#FCEAF1] px-2 py-0.5 text-[10px] font-semibold text-[#800F3A]">
                                      {item.tag}
                                    </span>
                                    <p className="font-unicode-preview mt-1 truncate text-base text-[#24121D]">
                                      {visible ? item.output : "—"}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopySample(item.id, item.output)
                                    }
                                    className={cn(
                                      "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-semibold transition-colors",
                                      highlighted
                                        ? "bg-[#800F3A] text-white"
                                        : "bg-[#FCEAF1] text-[#800F3A] hover:bg-[#800F3A] hover:text-white",
                                    )}
                                  >
                                    {highlighted ? (
                                      <>
                                        <Check className="h-3.5 w-3.5" />
                                        <span>Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>Copy</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}

                      {/* SCENE 4: TEXT TRANSLATORS & CONVERTERS */}
                      {sceneIndex === 3 ? (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between rounded-xl border border-[#F1DCE5] bg-[#FCEAF1]/25 px-3.5 py-2.5">
                            <div className="flex items-center gap-2">
                              <RefreshCw className="h-4 w-4 text-[#800F3A]" />
                              <span className="font-heading text-sm font-semibold text-[#24121D]">
                                Input:{" "}
                                <span className="text-[#800F3A]">
                                  &ldquo;
                                  {TRANSLATOR_INPUT.slice(
                                    0,
                                    Math.min(
                                      TRANSLATOR_INPUT.length,
                                      Math.floor(localTick / 1.5) + 1,
                                    ),
                                  )}
                                  &rdquo;
                                </span>
                              </span>
                            </div>
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#800F3A]">
                              Instant Conversion
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {TRANSLATOR_RESULTS.map((item, idx) => {
                              const visible = localTick >= 9 + idx * 5;
                              const highlighted =
                                (localTick >= 33 && item.id === "t3") ||
                                copiedId === item.id;
                              return (
                                <div
                                  key={item.id}
                                  className={cn(
                                    "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-all duration-300",
                                    visible
                                      ? "translate-y-0 opacity-100"
                                      : "translate-y-2 opacity-20",
                                    highlighted
                                      ? "border-[#800F3A] bg-[#FCEAF1]/55"
                                      : "border-[#F1DCE5] bg-white",
                                  )}
                                >
                                  <div className="min-w-0">
                                    <p className="text-[11px] font-semibold text-[#70616A]">
                                      {item.label}
                                    </p>
                                    <p className="font-unicode-preview truncate text-sm font-medium text-[#24121D]">
                                      {visible ? item.output : "—"}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopySample(item.id, item.output)
                                    }
                                    className={cn(
                                      "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors",
                                      highlighted
                                        ? "bg-[#800F3A] text-white"
                                        : "bg-[#FCEAF1] text-[#800F3A] hover:bg-[#800F3A] hover:text-white",
                                    )}
                                  >
                                    {highlighted ? (
                                      <Check className="h-3 w-3" />
                                    ) : (
                                      <Copy className="h-3 w-3" />
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}

                      {/* SCENE 5: CUSTOM STUDIO & 100% FREE FINALE */}
                      {sceneIndex === 4 ? (
                        <div className="flex flex-col justify-between space-y-4">
                          <div className="rounded-2xl border border-[#800F3A]/30 bg-[#FCEAF1]/35 p-4 text-center">
                            <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#800F3A]">
                              <Wand2 className="h-3.5 w-3.5" />
                              <span>Custom Style Builder + PNG Export</span>
                            </p>
                            <p className="font-unicode-preview mt-3 text-xl font-bold text-[#24121D] sm:text-2xl">
                              {localTick < 12
                                ? "𝐂𝐫𝐞𝐚𝐭𝐢𝐯𝐞 𝐓𝐞𝐱𝐭"
                                : localTick < 24
                                  ? "✦ 𝐂𝐫𝐞𝐚𝐭𝐢𝐯𝐞 𝐓𝐞𝐱𝐭 ✦"
                                  : "『 ✦ 𝐂𝐫𝐞𝐚𝐭𝐢𝐯𝐞 𝐓𝐞𝐱𝐭 ✦ 』"}
                            </p>
                            <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs">
                              <span
                                className={cn(
                                  "rounded-full border px-3 py-1 font-semibold transition-colors",
                                  localTick >= 6
                                    ? "border-[#800F3A] bg-[#800F3A] text-white"
                                    : "border-[#F1DCE5] bg-white text-[#70616A]",
                                )}
                              >
                                Bold Font
                              </span>
                              <span
                                className={cn(
                                  "rounded-full border px-3 py-1 font-semibold transition-colors",
                                  localTick >= 12
                                    ? "border-[#800F3A] bg-[#800F3A] text-white"
                                    : "border-[#F1DCE5] bg-white text-[#70616A]",
                                )}
                              >
                                + Sparkle Symbols
                              </span>
                              <span
                                className={cn(
                                  "rounded-full border px-3 py-1 font-semibold transition-colors",
                                  localTick >= 24
                                    ? "border-[#800F3A] bg-[#800F3A] text-white"
                                    : "border-[#F1DCE5] bg-white text-[#70616A]",
                                )}
                              >
                                + Aesthetic Border
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-center">
                            {[
                              { icon: Sparkles, label: "100% Free" },
                              { icon: ShieldCheck, label: "No Account" },
                              { icon: Copy, label: "1-Click Copy" },
                            ].map((badge) => {
                              const Icon = badge.icon;
                              return (
                                <div
                                  key={badge.label}
                                  className="flex flex-col items-center gap-1 rounded-xl border border-[#F1DCE5] bg-white px-2 py-2.5"
                                >
                                  <Icon className="h-4 w-4 text-[#800F3A]" />
                                  <span className="text-xs font-semibold text-[#24121D]">
                                    {badge.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}
                    </div>

                    {/* Scene Subtitle Caption Bar */}
                    <div className="border-t border-[#F1DCE5] bg-[#24121D] px-4 py-2.5 text-center text-xs font-medium text-white sm:text-[13px]">
                      {activeScene.subtitle}
                    </div>
                  </div>
                </div>

                {/* Video Player Scrubber & Controls Footer */}
                <div className="space-y-3 border-t border-[#F1DCE5] bg-white px-5 py-3.5 sm:px-6">
                  {/* Clickable Progress Bar with Scene Dividers */}
                  <div className="flex items-center gap-3">
                    <span className="w-9 text-[11px] font-semibold text-[#70616A] tabular-nums">
                      {formatTime(tick)}
                    </span>
                    <div
                      role="slider"
                      aria-label="Demo playback progress"
                      aria-valuemin={0}
                      aria-valuemax={TOTAL_TICKS - 1}
                      aria-valuenow={tick}
                      tabIndex={0}
                      onClick={(event) => {
                        const rect =
                          event.currentTarget.getBoundingClientRect();
                        const ratio = Math.max(
                          0,
                          Math.min(1, (event.clientX - rect.left) / rect.width),
                        );
                        setTick(Math.round(ratio * (TOTAL_TICKS - 1)));
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowRight") {
                          setTick((prev) =>
                            Math.min(TOTAL_TICKS - 1, prev + 10),
                          );
                        } else if (event.key === "ArrowLeft") {
                          setTick((prev) => Math.max(0, prev - 10));
                        }
                      }}
                      className="relative h-2 flex-1 cursor-pointer overflow-hidden rounded-full bg-[#FCEAF1]"
                    >
                      <div
                        className="h-full rounded-full bg-[#800F3A] transition-all duration-100"
                        style={{ width: `${progressPercent}%` }}
                      />
                      {/* Chapter tick marks */}
                      {[1, 2, 3, 4].map((divider) => (
                        <span
                          key={divider}
                          aria-hidden="true"
                          style={{
                            left: `${(divider / DEMO_SCENES.length) * 100}%`,
                          }}
                          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white/80"
                        />
                      ))}
                    </div>
                    <span className="w-9 text-right text-[11px] font-semibold text-[#70616A] tabular-nums">
                      {formatTime(TOTAL_TICKS)}
                    </span>
                  </div>

                  {/* Playback Buttons + Context-Aware Tool CTA */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPlaying((prev) => !prev)}
                        data-testid="hero-demo-play-toggle"
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F1DCE5] bg-white px-3.5 text-xs font-semibold text-[#24121D] transition-colors hover:bg-[#FCEAF1] hover:text-[#800F3A]"
                      >
                        {playing ? (
                          <>
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Play</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleSelectScene(
                            (sceneIndex - 1 + DEMO_SCENES.length) %
                              DEMO_SCENES.length,
                          )
                        }
                        aria-label="Previous demo scene"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#F1DCE5] bg-white text-[#24121D] transition-colors hover:bg-[#FCEAF1] hover:text-[#800F3A]"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleSelectScene(
                            (sceneIndex + 1) % DEMO_SCENES.length,
                          )
                        }
                        aria-label="Next demo scene"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#F1DCE5] bg-white text-[#24121D] transition-colors hover:bg-[#FCEAF1] hover:text-[#800F3A]"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={handleReplay}
                        aria-label="Replay demo from start"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#F1DCE5] bg-white text-[#24121D] transition-colors hover:bg-[#FCEAF1] hover:text-[#800F3A]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <Link
                      href={activeScene.ctaHref}
                      onClick={() => setOpen(false)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#800F3A] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#52001F] sm:text-sm"
                    >
                      <span>{activeScene.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
