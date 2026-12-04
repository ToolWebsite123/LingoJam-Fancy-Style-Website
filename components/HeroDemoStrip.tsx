"use client";

import { useEffect, useMemo, useState } from "react";
import { getStyleById } from "@/lib/unicode/registry";

const DEMO_WORD = "Stylish";
const DEMO_STYLE_IDS = [
  "bold-script",
  "bold",
  "gothic",
  "bubble",
  "double-struck",
] as const;

/**
 * PRD v1.5 Section 3.1 — Subtle live hero demo strip (decoration only, not results).
 * Slowly cycles "Stylish" across 5 real registry styles with a soft CSS fade.
 * Respects prefers-reduced-motion (stays static on the first style when enabled).
 */
export function HeroDemoStrip() {
  const slides = useMemo(() => {
    return DEMO_STYLE_IDS.map((id) => {
      const style = getStyleById(id);
      return {
        id,
        label: style?.name ?? id,
        sample: style ? style.transform(DEMO_WORD) : DEMO_WORD,
      };
    });
  }, []);

  const [activeIndex, setActiveIndex] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      return;
    }

    let swapTimer: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setFading(true);
      swapTimer = setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % slides.length);
        setFading(false);
      }, 220);
    }, 2600);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        clearInterval(interval);
        if (swapTimer) {
          clearTimeout(swapTimer);
        }
        setFading(false);
      }
    };

    mediaQuery.addEventListener("change", handleMotionChange);
    return () => {
      clearInterval(interval);
      if (swapTimer) {
        clearTimeout(swapTimer);
      }
      mediaQuery.removeEventListener("change", handleMotionChange);
    };
  }, [slides.length]);

  const current = slides[activeIndex] ?? slides[0];
  if (!current) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-testid="hero-demo-strip"
      className="flex min-h-8 items-center justify-center gap-2 text-sm text-text-secondary select-none"
    >
      <span className="text-xs font-medium tracking-wide text-text-secondary">
        {DEMO_WORD}
      </span>
      <span className="text-text-secondary">&rarr;</span>
      <span
        className={`font-unicode-preview inline-flex min-w-[7.25rem] items-center justify-start text-lg text-text-main transition-opacity duration-200 ${
          fading ? "opacity-0" : "opacity-100"
        }`}
      >
        {current.sample}
      </span>
    </div>
  );
}
