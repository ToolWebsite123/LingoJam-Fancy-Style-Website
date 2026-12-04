import { safeGetStorageItem, safeSetStorageItem } from "@/lib/utils/storage";

export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "nt-theme";
export const DEFAULT_THEME: ThemeMode = "light";

/**
 * Tiny static inline script executed in <head> before paint to apply a saved
 * Dark Mode preference without flash (FOUC). Wrapped in try/catch so blocked
 * storage in private browsing falls back cleanly to Light Mode.
 */
export const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem('${THEME_STORAGE_KEY}')==='dark'){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}}catch(e){}})();`;

const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeThemeChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getActiveThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") {
    return DEFAULT_THEME;
  }
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function getServerThemeSnapshot(): ThemeMode {
  return DEFAULT_THEME;
}

export function readStoredTheme(): ThemeMode {
  const stored = safeGetStorageItem(THEME_STORAGE_KEY);
  return stored === "dark" ? "dark" : DEFAULT_THEME;
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof document !== "undefined") {
    const root = document.documentElement;
    if (mode === "dark") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
  }

  safeSetStorageItem(THEME_STORAGE_KEY, mode);
  notifyListeners();
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode =
    getActiveThemeSnapshot() === "dark" ? "light" : "dark";
  applyTheme(next);
  return next;
}

