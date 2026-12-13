"use client";

import { useEffect, useState } from "react";

interface HeroPhrase {
  prefix: string;
  highlight: string;
}

const DEFAULT_PHRASE: HeroPhrase = {
  prefix: "More ",
  highlight: "Creative",
};

const HERO_PHRASES: readonly HeroPhrase[] = [
  DEFAULT_PHRASE,
  { prefix: "into ", highlight: "Fancy Fonts" },
  { prefix: "for ", highlight: "Social Media" },
  { prefix: "for ", highlight: "Gaming Names" },
  { prefix: "with ", highlight: "Translators" },
  { prefix: "with ", highlight: "Cool Symbols" },
];

type TypePhase = "holding" | "deleting" | "pausing" | "typing";

interface TypeState {
  phraseIndex: number;
  charCount: number;
  phase: TypePhase;
}

function getFullLength(phrase: HeroPhrase): number {
  return phrase.prefix.length + phrase.highlight.length;
}

/**
 * Typewriter animation on line 2 of the Hero heading.
 * Starts immediately on "More Creative" for SEO/LCP and cycles smoothly
 * letter-by-letter across LingoJam's core tool families (Fancy Fonts, Social Media,
 * Gaming Names, Translators, Cool Symbols) so visitors instantly see what the site offers.
 */
export function HomeHeroTypewriter() {
  const [state, setState] = useState<TypeState>({
    phraseIndex: 0,
    charCount: getFullLength(DEFAULT_PHRASE),
    phase: "holding",
  });

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let delayMs = 90;
    if (state.phase === "holding") {
      delayMs = state.phraseIndex === 0 ? 2100 : 1850;
    } else if (state.phase === "deleting") {
      delayMs = 44;
    } else if (state.phase === "pausing") {
      delayMs = 240;
    } else {
      delayMs = 82;
    }

    const timer = window.setTimeout(() => {
      setState((prev) => {
        const phrase = HERO_PHRASES[prev.phraseIndex] ?? DEFAULT_PHRASE;
        const fullLen = getFullLength(phrase);

        if (prev.phase === "holding") {
          return {
            phraseIndex: prev.phraseIndex,
            charCount: Math.max(0, prev.charCount - 1),
            phase: "deleting",
          };
        }

        if (prev.phase === "deleting") {
          if (prev.charCount <= 1) {
            return {
              phraseIndex: prev.phraseIndex,
              charCount: 0,
              phase: "pausing",
            };
          }
          return {
            phraseIndex: prev.phraseIndex,
            charCount: prev.charCount - 1,
            phase: "deleting",
          };
        }

        if (prev.phase === "pausing") {
          const nextIndex = (prev.phraseIndex + 1) % HERO_PHRASES.length;
          return {
            phraseIndex: nextIndex,
            charCount: 1,
            phase: "typing",
          };
        }

        // typing
        const nextCount = prev.charCount + 1;
        if (nextCount >= fullLen) {
          return {
            phraseIndex: prev.phraseIndex,
            charCount: fullLen,
            phase: "holding",
          };
        }
        return {
          phraseIndex: prev.phraseIndex,
          charCount: nextCount,
          phase: "typing",
        };
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [state]);

  const activePhrase = HERO_PHRASES[state.phraseIndex] ?? DEFAULT_PHRASE;
  const prefixText = activePhrase.prefix.slice(
    0,
    Math.min(state.charCount, activePhrase.prefix.length),
  );
  const highlightCount = Math.max(
    0,
    state.charCount - activePhrase.prefix.length,
  );
  const highlightText = activePhrase.highlight.slice(0, highlightCount);
  const showCaretInPrefix = highlightCount === 0;

  return (
    <span className="block whitespace-nowrap">
      <span className="sr-only">More Creative</span>
      <span
        aria-hidden="true"
        data-testid="hero-typewriter"
        className="inline-flex items-baseline"
      >
        <span className="whitespace-pre text-[#24121D]">
          {prefixText.length > 0 ? prefixText : "\u200B"}
        </span>

        {showCaretInPrefix ? (
          <span
            aria-hidden="true"
            className="hero-caret-blink ml-[2px] inline-block h-[0.82em] w-[3px] shrink-0 translate-y-[0.06em] rounded-full bg-[#800F3A]"
          />
        ) : (
          <span className="relative inline-flex items-baseline text-[#800F3A]">
            <span>{highlightText}</span>
            <span
              aria-hidden="true"
              className="hero-caret-blink ml-[2px] inline-block h-[0.82em] w-[3px] shrink-0 translate-y-[0.06em] rounded-full bg-[#800F3A]"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 210 18"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -bottom-2.5 left-0 h-3.5 w-full"
            >
              <path
                d="M4 12C68 3 148 3 206 12"
                stroke="#800F3A"
                strokeOpacity="0.82"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </span>
        )}
      </span>
    </span>
  );
}
