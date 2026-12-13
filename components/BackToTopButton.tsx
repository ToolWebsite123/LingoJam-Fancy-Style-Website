"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/**
 * PRD v1.6 Section 3.2 — Floating Back-to-Top button (bottom-right),
 * displayed only after scrolling down the page.
 */
export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 360);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!visible) {
    return null;
  }

  function handleScrollTop() {
    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label="Back to top"
      data-testid="back-to-top-button"
      className="fixed right-4 bottom-5 z-40 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-bg-card text-text-main shadow-md transition-colors hover:border-brand-primary/40 hover:bg-bg-subtle hover:text-brand-primary sm:right-6 sm:bottom-6"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

