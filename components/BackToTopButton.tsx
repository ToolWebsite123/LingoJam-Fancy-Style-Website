"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/**
 * Floating Back-to-Top button (bottom-right), shown after scrolling down.
 * Part A item 3: raised well clear of copy buttons on mobile (with
 * safe-area padding) and hidden entirely while the cookie banner or any
 * floating toast is visible, so it can never overlap them.
 */
export function BackToTopButton() {
  const [scrolled, setScrolled] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 360);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const checkBlocked = () => {
      setBlocked(
        Boolean(
          document.querySelector(
            '[data-testid="consent-banner"], [data-floating-toast="true"]',
          ),
        ),
      );
    };
    checkBlocked();
    const observer = new MutationObserver(checkBlocked);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  if (!scrolled || blocked) {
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
      className="fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-bg-card text-text-main shadow-md transition-colors hover:border-brand-primary/40 hover:bg-bg-subtle hover:text-brand-primary sm:right-6 sm:bottom-6"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
