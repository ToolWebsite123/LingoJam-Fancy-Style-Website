import { safeGetStorageItem, safeSetStorageItem } from "@/lib/utils/storage";

export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "lingojam_theme_v1";
export const DEFAULT_THEME: ThemeMode = "light";

const listeners = new Set<() => void>();
let cachedTheme: ThemeMode = DEFAULT_THEME;
let hydratedFromStorage = false;

function emitThemeChange() {
  for (const listener of listeners) {
    listener();
  }
}

export function loadStoredTheme(): ThemeMode {
  const raw = safeGetStorageItem(THEME_STORAGE_KEY);
  return raw === "dark" ? "dark" : "light";
}

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === "undefined") {
    return;
  }
  if (theme === "dark") {
    document.documentElement.dataset.theme = "dark";
    document.documentElement.style.colorScheme = "dark";
  } else {
    delete document.documentElement.dataset.theme;
    document.documentElement.style.colorScheme = "light";
  }
}

export function setThemeMode(theme: ThemeMode): boolean {
  cachedTheme = theme;
  hydratedFromStorage = true;
  applyThemeToDocument(theme);
  const persisted = safeSetStorageItem(THEME_STORAGE_KEY, theme);
  emitThemeChange();
  return persisted;
}

export function toggleThemeMode(): ThemeMode {
  const next: ThemeMode = getThemeSnapshot() === "dark" ? "light" : "dark";
  setThemeMode(next);
  return next;
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getThemeSnapshot(): ThemeMode {
  if (typeof window === "undefined") {
    return DEFAULT_THEME;
  }
  if (!hydratedFromStorage) {
    cachedTheme = loadStoredTheme();
    hydratedFromStorage = true;
  }
  return cachedTheme;
}

export function getServerThemeSnapshot(): ThemeMode {
  return DEFAULT_THEME;
}

export function resetThemeCacheForTesting(): void {
  cachedTheme = DEFAULT_THEME;
  hydratedFromStorage = false;
  listeners.clear();
}

/**
 * Tiny zero-flash inline head script — Light Mode remains the default unless
 * the visitor explicitly saved "dark" in localStorage.
 */
export const THEME_INIT_INLINE_SCRIPT = `try{if(window.localStorage&&window.localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==="dark"){document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";}}catch(e){}`;

