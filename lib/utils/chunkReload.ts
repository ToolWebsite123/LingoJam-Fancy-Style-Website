/**
 * Stale-deploy chunk recovery.
 *
 * When a new version is deployed while a tab stays open, lazy-loaded JS
 * chunks from the old build disappear from the server. The next dynamic
 * import (search modal, image fonts, client navigation) then throws a
 * ChunkLoadError and React shows the error boundary — even though a plain
 * reload would fetch the fresh build and work.
 *
 * A plain reload is not always enough: the PWA service worker can keep
 * serving a poisoned/stale cached asset, so the same chunk fails again and
 * the user is stuck on the "Updating…" screen. Recovery therefore:
 *   1. deletes this site's Cache Storage entries,
 *   2. unregisters the service worker (it re-registers fresh on next load),
 *   3. navigates to the same URL with a one-off cache-bust parameter
 *      (stripped again by ChunkErrorReloader after a successful load).
 *
 * Auto-recovery runs at most once per guard window so a genuinely broken
 * deploy cannot loop. The error page offers a manual force-recovery button
 * that bypasses the guard.
 */

const RELOAD_GUARD_KEY = "lingojam-chunk-reload-at";
const RELOAD_GUARD_WINDOW_MS = 60_000;
/** Cache-bust query parameter added by recovery; stripped after load. */
export const RECOVERY_PARAM = "__lingojam_refresh";
/** Never let cache/SW cleanup hang the recovery navigation. */
const CLEANUP_TIMEOUT_MS = 1_500;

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

/** Pure guard decision, unit-tested: one auto-recovery per window. */
export function shouldAutoReload(lastAttemptAt: number, now: number): boolean {
  if (!Number.isFinite(lastAttemptAt) || lastAttemptAt <= 0) return true;
  return now - lastAttemptAt >= RELOAD_GUARD_WINDOW_MS;
}

function readGuard(): number {
  try {
    return Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY));
  } catch {
    return 0;
  }
}

function writeGuard(now: number): void {
  try {
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
  } catch {
    // sessionStorage blocked — recovery still runs once for this error.
  }
}

async function clearStaleCachesAndWorker(): Promise<void> {
  const jobs: Promise<unknown>[] = [];
  try {
    if ("caches" in window) {
      jobs.push(
        window.caches
          .keys()
          .then((keys) =>
            Promise.all(
              keys
                .filter((key) => key.startsWith("lingojam-"))
                .map((key) => window.caches.delete(key)),
            ),
          )
          .catch(() => undefined),
      );
    }
  } catch {
    // Cache Storage unavailable — navigation below still busts HTTP cache.
  }
  try {
    if ("serviceWorker" in navigator) {
      jobs.push(
        navigator.serviceWorker
          .getRegistrations()
          .then((registrations) =>
            Promise.all(
              registrations.map((registration) =>
                registration.unregister().catch(() => false),
              ),
            ),
          )
          .catch(() => undefined),
      );
    }
  } catch {
    // Service worker unavailable — nothing stale to clear.
  }
  await Promise.race([
    Promise.allSettled(jobs),
    new Promise((resolve) => window.setTimeout(resolve, CLEANUP_TIMEOUT_MS)),
  ]);
}

function navigateFresh(): void {
  const url = new URL(window.location.href);
  url.searchParams.set(RECOVERY_PARAM, String(Date.now()));
  window.location.replace(url.toString());
}

/**
 * Auto-recovery for stale chunks: clears stale caches/SW and reloads fresh,
 * at most once per guard window. Returns true only when recovery was
 * actually triggered, so callers never show a stuck "Updating…" state when
 * the guard blocks a repeat attempt.
 */
export function reloadOnceForStaleChunk(): boolean {
  if (typeof window === "undefined") return false;
  const now = Date.now();
  if (!shouldAutoReload(readGuard(), now)) return false;
  writeGuard(now);
  void clearStaleCachesAndWorker().finally(navigateFresh);
  return true;
}

/** Manual recovery (error-page button): always clears and reloads fresh. */
export function forceReloadForStaleChunk(): void {
  if (typeof window === "undefined") return;
  writeGuard(Date.now());
  void clearStaleCachesAndWorker().finally(navigateFresh);
}

/**
 * Removes the one-off recovery parameter from the address bar after a
 * successful load, preserving any real query params (share links).
 */
export function stripRecoveryParam(): void {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has(RECOVERY_PARAM)) return;
    url.searchParams.delete(RECOVERY_PARAM);
    window.history.replaceState(window.history.state, "", url.toString());
  } catch {
    // Malformed URL — leave the address bar as-is.
  }
}
