"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import {
  getActiveThemeSnapshot,
  getServerThemeSnapshot,
  subscribeThemeChange,
  toggleTheme,
} from "@/lib/utils/theme";

/**
 * PRD v1.4 Section 2.5 — Accessible Light/Dark Theme Toggle.
 * Defaults to Light Mode, switches smoothly between Light & Dark, persists
 * safely to localStorage when available, and avoids hydration mismatch.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeThemeChange,
    getActiveThemeSnapshot,
    getServerThemeSnapshot,
  );

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => toggleTheme()}
      data-testid="theme-toggle"
      data-theme={theme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-bg-secondary text-text-secondary transition-colors hover:border-brand-primary hover:text-brand-primary-soft"
    >
      {isDark ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}

