import { getStyleById } from "@/lib/unicode/registry";
import {
  FAVORITES_STORAGE_KEY,
  notifyFavoritesChanged,
} from "@/lib/utils/favorites";
import { safeGetStorageItem, safeSetStorageItem } from "@/lib/utils/storage";
import {
  RECENT_HISTORY_STORAGE_KEY,
  RECENTLY_COPIED_STORAGE_KEY,
} from "@/lib/utils/recentStorage";

export {
  RECENT_HISTORY_STORAGE_KEY,
  RECENTLY_COPIED_STORAGE_KEY,
} from "@/lib/utils/recentStorage";

export { FAVORITES_STORAGE_KEY } from "@/lib/utils/favorites";

export type GeneratorViewMode = "grid" | "list";

export interface UserPreferencesSnapshot {
  favoriteIds: readonly string[];
  recentlyCopiedIds: readonly string[];
  recentInputs: readonly string[];
  fontSize: number;
  viewMode: GeneratorViewMode;
}

export const FONT_SIZE_STORAGE_KEY = "lingojam-font-size";
export const VIEW_MODE_STORAGE_KEY = "lingojam-view-mode";

export const MIN_PREVIEW_FONT_SIZE = 14;
export const MAX_PREVIEW_FONT_SIZE = 28;
export const DEFAULT_PREVIEW_FONT_SIZE = 18;
export const DEFAULT_VIEW_MODE: GeneratorViewMode = "grid";
export const MAX_RECENTLY_COPIED_STYLES = 20;
export const MAX_RECENT_HISTORY_ITEMS = 6;
const MAX_RECENT_ENTRY_CHARS = 120;
/** Cap how much stored data we scan so corrupt/huge values can never stall render. */
const MAX_STORED_SCAN_ITEMS = 1000;
const MAX_FAVORITE_STYLES = 200;

const SERVER_PREFERENCES_SNAPSHOT: UserPreferencesSnapshot = Object.freeze({
  favoriteIds: Object.freeze([]),
  recentlyCopiedIds: Object.freeze([]),
  recentInputs: Object.freeze([]),
  fontSize: DEFAULT_PREVIEW_FONT_SIZE,
  viewMode: DEFAULT_VIEW_MODE,
});

let cachedClientSnapshot: UserPreferencesSnapshot | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

export function clampPreviewFontSize(size: number): number {
  if (!Number.isFinite(size)) {
    return DEFAULT_PREVIEW_FONT_SIZE;
  }
  return Math.min(
    MAX_PREVIEW_FONT_SIZE,
    Math.max(MIN_PREVIEW_FONT_SIZE, Math.round(size)),
  );
}

/**
 * Safely reads saved favorite style IDs from localStorage, filtering out any
 * unknown or malformed entries and surviving blocked storage cleanly.
 */
export function loadFavoriteStyleIds(): string[] {
  const raw = safeGetStorageItem(FAVORITES_STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const valid: string[] = [];
    const seen = new Set<string>();
    for (const item of parsed.slice(0, MAX_STORED_SCAN_ITEMS)) {
      if (
        typeof item === "string" &&
        !seen.has(item) &&
        getStyleById(item) !== undefined
      ) {
        seen.add(item);
        valid.push(item);
        if (valid.length >= MAX_FAVORITE_STYLES) {
          break;
        }
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveFavoriteStyleIds(ids: readonly string[]): boolean {
  const ok = safeSetStorageItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  const current = getPreferencesSnapshot();
  cachedClientSnapshot = {
    ...current,
    favoriteIds: [...ids],
  };
  notifyListeners();
  notifyFavoritesChanged(ids);
  return ok;
}

/**
 * Safely reads recently copied style IDs from localStorage (latest first, deduplicated,
 * validated against the central style registry, surviving blocked storage cleanly).
 */
export function loadRecentlyCopiedStyleIds(): string[] {
  const raw = safeGetStorageItem(RECENTLY_COPIED_STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const valid: string[] = [];
    const seen = new Set<string>();
    for (const item of parsed.slice(0, MAX_STORED_SCAN_ITEMS)) {
      if (
        typeof item === "string" &&
        !seen.has(item) &&
        getStyleById(item) !== undefined
      ) {
        seen.add(item);
        valid.push(item);
        if (valid.length >= MAX_RECENTLY_COPIED_STYLES) {
          break;
        }
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveRecentlyCopiedStyleIds(ids: readonly string[]): boolean {
  const trimmed = ids.slice(0, MAX_RECENTLY_COPIED_STYLES);
  const ok = safeSetStorageItem(
    RECENTLY_COPIED_STORAGE_KEY,
    JSON.stringify(trimmed),
  );
  const current = getPreferencesSnapshot();
  cachedClientSnapshot = {
    ...current,
    recentlyCopiedIds: [...trimmed],
  };
  notifyListeners();
  return ok;
}

export function recordRecentlyCopiedStyle(styleId: string): boolean {
  if (getStyleById(styleId) === undefined) {
    return false;
  }

  const current = getPreferencesSnapshot().recentlyCopiedIds;
  const deduped = [
    styleId,
    ...current.filter((id) => id !== styleId),
  ].slice(0, MAX_RECENTLY_COPIED_STYLES);

  return saveRecentlyCopiedStyleIds(deduped);
}

export function clearRecentlyCopiedStyles(): boolean {
  return saveRecentlyCopiedStyleIds([]);
}

/**
 * Safely reads recent user inputs from localStorage (max 6 unique non-empty strings).
 */
export function loadRecentInputs(): string[] {
  const raw = safeGetStorageItem(RECENT_HISTORY_STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const valid: string[] = [];
    const seen = new Set<string>();
    for (const item of parsed.slice(0, MAX_STORED_SCAN_ITEMS)) {
      if (typeof item === "string") {
        const trimmed = item.trim().slice(0, MAX_RECENT_ENTRY_CHARS);
        if (trimmed.length > 0 && !seen.has(trimmed)) {
          seen.add(trimmed);
          valid.push(trimmed);
          if (valid.length >= MAX_RECENT_HISTORY_ITEMS) {
            break;
          }
        }
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveRecentInputs(entries: readonly string[]): boolean {
  const trimmed = entries.slice(0, MAX_RECENT_HISTORY_ITEMS);
  const ok = safeSetStorageItem(
    RECENT_HISTORY_STORAGE_KEY,
    JSON.stringify(trimmed),
  );
  const current = getPreferencesSnapshot();
  cachedClientSnapshot = {
    ...current,
    recentInputs: [...trimmed],
  };
  notifyListeners();
  return ok;
}

export function recordRecentInput(rawInput: string): boolean {
  const normalized = rawInput.trim().slice(0, MAX_RECENT_ENTRY_CHARS);
  if (normalized.length === 0) {
    return false;
  }

  const current = getPreferencesSnapshot().recentInputs;
  const deduped = [
    normalized,
    ...current.filter((item) => item !== normalized),
  ].slice(0, MAX_RECENT_HISTORY_ITEMS);

  return saveRecentInputs(deduped);
}

export function clearRecentInputs(): boolean {
  return saveRecentInputs([]);
}

export function loadPreviewFontSize(): number {
  const raw = safeGetStorageItem(FONT_SIZE_STORAGE_KEY);
  if (!raw) {
    return DEFAULT_PREVIEW_FONT_SIZE;
  }
  return clampPreviewFontSize(Number(raw));
}

export function savePreviewFontSize(size: number): boolean {
  const clamped = clampPreviewFontSize(size);
  const ok = safeSetStorageItem(FONT_SIZE_STORAGE_KEY, String(clamped));
  const current = getPreferencesSnapshot();
  cachedClientSnapshot = {
    ...current,
    fontSize: clamped,
  };
  notifyListeners();
  return ok;
}

export function loadViewMode(): GeneratorViewMode {
  const raw = safeGetStorageItem(VIEW_MODE_STORAGE_KEY);
  return raw === "list" ? "list" : DEFAULT_VIEW_MODE;
}

export function saveViewMode(mode: GeneratorViewMode): boolean {
  const ok = safeSetStorageItem(VIEW_MODE_STORAGE_KEY, mode);
  const current = getPreferencesSnapshot();
  cachedClientSnapshot = {
    ...current,
    viewMode: mode,
  };
  notifyListeners();
  return ok;
}

/**
 * SSR snapshot for useSyncExternalStore — guaranteed identical during server
 * render and initial client hydration.
 */
export function getServerPreferencesSnapshot(): UserPreferencesSnapshot {
  return SERVER_PREFERENCES_SNAPSHOT;
}

/**
 * Cached client snapshot for useSyncExternalStore (referentially stable until
 * updated via save* or cross-tab storage event; works in-memory if storage is blocked).
 */
export function getPreferencesSnapshot(): UserPreferencesSnapshot {
  if (typeof window === "undefined") {
    return SERVER_PREFERENCES_SNAPSHOT;
  }

  if (cachedClientSnapshot === null) {
    const favoriteIds = loadFavoriteStyleIds();
    const recentlyCopiedIds = loadRecentlyCopiedStyleIds();
    const recentInputs = loadRecentInputs();
    const fontSize = loadPreviewFontSize();
    const viewMode = loadViewMode();

    // Return the exact SERVER_PREFERENCES_SNAPSHOT reference when values match defaults
    // so React 19 useSyncExternalStore never triggers a synchronous hydration re-render.
    if (
      favoriteIds.length === 0 &&
      recentlyCopiedIds.length === 0 &&
      recentInputs.length === 0 &&
      fontSize === DEFAULT_PREVIEW_FONT_SIZE &&
      viewMode === DEFAULT_VIEW_MODE
    ) {
      cachedClientSnapshot = SERVER_PREFERENCES_SNAPSHOT;
    } else {
      cachedClientSnapshot = {
        favoriteIds,
        recentlyCopiedIds,
        recentInputs,
        fontSize,
        viewMode,
      };
    }
  }

  return cachedClientSnapshot;
}

export function subscribePreferences(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === FAVORITES_STORAGE_KEY ||
      event.key === RECENTLY_COPIED_STORAGE_KEY ||
      event.key === RECENT_HISTORY_STORAGE_KEY ||
      event.key === FONT_SIZE_STORAGE_KEY ||
      event.key === VIEW_MODE_STORAGE_KEY ||
      event.key === null
    ) {
      cachedClientSnapshot = {
        favoriteIds: loadFavoriteStyleIds(),
        recentlyCopiedIds: loadRecentlyCopiedStyleIds(),
        fontSize: loadPreviewFontSize(),
        recentInputs: loadRecentInputs(),
        viewMode: loadViewMode(),
      };
      notifyListeners();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

/** Custom event bus for Header Favorites & Search -> live generator filter sync */
export const SELECT_FAVORITES_EVENT = "lingojam:select-favorites";
export const SELECT_STYLE_SEARCH_EVENT = "lingojam:select-style-search";

export function notifySelectFavorites(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SELECT_FAVORITES_EVENT));
  }
}

export function notifySelectStyleSearch(query: string): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<string>(SELECT_STYLE_SEARCH_EVENT, { detail: query }),
    );
  }
}

/** Test helper to reset cached in-memory snapshot between isolated Vitest runs */
export function resetPreferencesCacheForTesting(): void {
  cachedClientSnapshot = null;
}
