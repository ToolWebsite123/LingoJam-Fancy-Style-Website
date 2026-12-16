import { safeGetStorageItem, safeSetStorageItem } from "@/lib/utils/storage";

/**
 * Shared "current input text" store (Part B item 1).
 *
 * Generator pages publish their live input here so the header Favorites
 * drawer can preview saved styles with the text the user is typing right
 * now. The last non-empty text is also persisted (localStorage, try/catch
 * via the safe storage helpers) so the drawer still previews sensibly on
 * pages without a generator input or after a reload.
 */

export const LAST_TEXT_STORAGE_KEY = "lingojam-last-text";

const MAX_CURRENT_TEXT_CHARS = 1000;
const PERSIST_DEBOUNCE_MS = 250;

let currentText: string | null = null;
let persistTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

/** Last non-empty text from localStorage; "" when none/blocked. */
export function loadLastText(): string {
  const raw = safeGetStorageItem(LAST_TEXT_STORAGE_KEY);
  return typeof raw === "string" ? raw.slice(0, MAX_CURRENT_TEXT_CHARS) : "";
}

/** Publishes the live generator input; persists the last non-empty text. */
export function publishCurrentText(text: string): void {
  const next = text.slice(0, MAX_CURRENT_TEXT_CHARS);
  if (currentText === next) {
    return;
  }
  currentText = next;
  notifyListeners();

  if (next.trim().length === 0) {
    return;
  }
  if (persistTimer) {
    clearTimeout(persistTimer);
  }
  persistTimer = setTimeout(() => {
    persistTimer = null;
    safeSetStorageItem(LAST_TEXT_STORAGE_KEY, next);
  }, PERSIST_DEBOUNCE_MS);
}

/**
 * Snapshot for useSyncExternalStore: the live published text, falling back
 * to the last persisted text before any generator has published.
 */
export function getCurrentTextSnapshot(): string {
  if (typeof window === "undefined") {
    return "";
  }
  if (currentText === null) {
    currentText = loadLastText();
  }
  return currentText;
}

export function getServerCurrentTextSnapshot(): string {
  return "";
}

export function subscribeCurrentText(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }
  const handleStorage = (event: StorageEvent) => {
    if (event.key === LAST_TEXT_STORAGE_KEY || event.key === null) {
      const next = loadLastText();
      if (next !== currentText) {
        currentText = next;
        notifyListeners();
      }
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

/** Test helper to reset the in-memory store between isolated Vitest runs. */
export function resetCurrentTextForTesting(): void {
  currentText = null;
  if (persistTimer) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
}
