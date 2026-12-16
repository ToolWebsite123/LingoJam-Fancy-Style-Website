/**
 * Deferred `beforeinstallprompt` store (Part B item 3). The install button
 * renders only while a prompt is actually available; prompting consumes it.
 */

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let captureInitialized = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

export function setDeferredInstallPrompt(
  event: BeforeInstallPromptEvent | null,
): void {
  if (deferredPrompt === event) {
    return;
  }
  deferredPrompt = event;
  notifyListeners();
}

export function getInstallPromptSnapshot(): boolean {
  return deferredPrompt !== null;
}

export function getServerInstallPromptSnapshot(): boolean {
  return false;
}

export function subscribeInstallPrompt(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Starts listening for beforeinstallprompt/appinstalled exactly once. */
export function initInstallPromptCapture(): void {
  if (captureInitialized || typeof window === "undefined") {
    return;
  }
  captureInitialized = true;
  // The inline head script (app/layout.tsx) may have captured the event
  // before hydration; adopt it so an early prompt is never missed.
  const early = (
    window as unknown as {
      __ljInstallPrompt?: BeforeInstallPromptEvent | null;
    }
  ).__ljInstallPrompt;
  if (early) {
    setDeferredInstallPrompt(early);
  }
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setDeferredInstallPrompt(event as BeforeInstallPromptEvent);
  });
  window.addEventListener("appinstalled", () => {
    setDeferredInstallPrompt(null);
  });
}

export async function promptInstall(): Promise<
  "accepted" | "dismissed" | "unavailable"
> {
  const event = deferredPrompt;
  if (!event) {
    return "unavailable";
  }
  // A deferred prompt can only be used once.
  setDeferredInstallPrompt(null);
  try {
    await event.prompt();
    const choice = await event.userChoice;
    return choice.outcome;
  } catch {
    return "dismissed";
  }
}

/** Test helper to reset the store between isolated Vitest runs. */
export function resetInstallPromptForTesting(): void {
  deferredPrompt = null;
  captureInitialized = false;
}

/** Inline head script: stash beforeinstallprompt before hydration. */
export const INSTALL_PROMPT_CAPTURE_SCRIPT =
  "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__ljInstallPrompt=e;});";
