import { safeGetStorageItem, safeSetStorageItem } from "@/lib/utils/storage";

/**
 * Lightweight recent-texts storage (Audit Part 2, item 11).
 *
 * Owns the recent-inputs / recently-copied storage keys so the global
 * Cookie Preferences dialog can disclose and clear them WITHOUT importing
 * lib/utils/preferences.ts (which pulls in the full style registry and
 * would bloat every page). preferences.ts re-exports these keys, so there
 * is exactly one source for the key strings.
 */
export const RECENTLY_COPIED_STORAGE_KEY = "lingojam-recently-copied";
export const RECENT_HISTORY_STORAGE_KEY = "lingojam-recent-history";

function storedArrayLength(key: string): number {
  const raw = safeGetStorageItem(key);
  if (!raw) return 0;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export function countSavedRecentTexts(): number {
  return storedArrayLength(RECENT_HISTORY_STORAGE_KEY);
}

export function countSavedRecentlyCopied(): number {
  return storedArrayLength(RECENTLY_COPIED_STORAGE_KEY);
}

function clearStoredArray(key: string): boolean {
  const ok = safeSetStorageItem(key, "[]");
  // Same-tab listeners: preferences.ts subscribes to "storage" events,
  // which normally only fire in OTHER tabs. Dispatch a synthetic event
  // so any open generator drops its recent list immediately.
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(
        new StorageEvent("storage", { key, newValue: "[]" }),
      );
    } catch {
      // StorageEvent constructor unavailable — clearing still succeeded.
    }
  }
  return ok;
}

/** Clears saved recent texts (recent inputs) from this browser. */
export function clearSavedRecentTexts(): boolean {
  return clearStoredArray(RECENT_HISTORY_STORAGE_KEY);
}

/** Clears the saved recently-copied style list from this browser. */
export function clearSavedRecentlyCopied(): boolean {
  return clearStoredArray(RECENTLY_COPIED_STORAGE_KEY);
}
