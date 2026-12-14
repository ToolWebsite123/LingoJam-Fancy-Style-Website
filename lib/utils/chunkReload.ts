/**
 * Stale-deploy chunk recovery.
 *
 * When a new version is deployed while a tab stays open, lazy-loaded JS
 * chunks from the old build disappear from the server. The next dynamic
 * import (search modal, image fonts, client navigation) then throws a
 * ChunkLoadError and React shows the error boundary — even though a plain
 * reload would fetch the fresh build and work.
 *
 * Recovery: detect chunk/dynamic-import failures and reload ONCE
 * (guarded via sessionStorage so a genuinely broken deploy cannot loop).
 */

const RELOAD_GUARD_KEY = "lingojam-chunk-reload-at";
const RELOAD_GUARD_WINDOW_MS = 60_000;

const CHUNK_ERROR_PATTERNS = [
  "ChunkLoadError",
  "Loading chunk",
  "Failed to load chunk",
  "Failed to fetch dynamically imported module",
  "error loading dynamically imported module",
  "Importing a module script failed",
];

export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false;
  const name =
    typeof error === "object" && "name" in error
      ? String((error as { name?: unknown }).name ?? "")
      : "";
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";
  const haystack = `${name} ${message}`;
  return CHUNK_ERROR_PATTERNS.some((pattern) => haystack.includes(pattern));
}

/**
 * Reloads the page to pick up the fresh build, at most once per guard
 * window. Returns true when a reload was triggered.
 */
export function reloadOnceForStaleChunk(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY));
    if (Number.isFinite(last) && Date.now() - last < RELOAD_GUARD_WINDOW_MS) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
  } catch {
    // sessionStorage blocked — still reload; worst case the boundary shows.
  }
  window.location.reload();
  return true;
}
