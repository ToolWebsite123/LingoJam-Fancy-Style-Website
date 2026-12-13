"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import {
  getServerThemeSnapshot,
  getThemeSnapshot,
  subscribeTheme,
  toggleThemeMode,
} from "@/lib/utils/theme";

/**
 * PRD Section 16.2 & Phase 6 — Accessible Light / Dark Theme Toggle.
 * Defaults to Light Mode on initial load and persists preference in localStorage.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => toggleThemeMode()}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      data-testid="theme-toggle"
      data-theme-state={theme}
      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary min-[380px]:h-11 min-[380px]:w-11 lg:h-9 lg:w-9"
    >
      {isDark ? (
        <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}

