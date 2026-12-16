/**
 * Lightweight favorites constants + parsing, split out of preferences.ts so
 * the site Header can show the favorites count badge without importing the
 * full style registry (preferences.ts validates ids against the registry).
 * The drawer and generator cards use preferences.ts, which re-exports these.
 */

export const FAVORITES_STORAGE_KEY = "lingojam-favorites";

/** Fired (same tab) whenever the saved favorite ids change. Detail: ids. */
export const FAVORITES_CHANGED_EVENT = "lingojam:favorites-changed";

const MAX_FAVORITE_STYLES = 200;
const MAX_STORED_SCAN_ITEMS = 1000;

/**
 * Parses the raw localStorage favorites value into deduplicated string ids.
 * Does not validate ids against the style registry (that is
 * loadFavoriteStyleIds in preferences.ts); malformed/blocked values yield [].
 */
export function parseStoredFavoriteIds(raw: string | null): string[] {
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
      if (typeof item === "string" && item.length > 0 && !seen.has(item)) {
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

export function notifyFavoritesChanged(ids: readonly string[]): void {
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(
      new CustomEvent<readonly string[]>(FAVORITES_CHANGED_EVENT, {
        detail: [...ids],
      }),
    );
  }
}
