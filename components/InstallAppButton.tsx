"use client";

import { useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import {
  getInstallPromptSnapshot,
  getServerInstallPromptSnapshot,
  promptInstall,
  subscribeInstallPrompt,
} from "@/lib/utils/pwaInstall";

/**
 * "Install app" button (Part B item 3) — rendered only when the browser
 * has fired beforeinstallprompt and a deferred prompt is available.
 */
export function InstallAppButton() {
  const canInstall = useSyncExternalStore(
    subscribeInstallPrompt,
    getInstallPromptSnapshot,
    getServerInstallPromptSnapshot,
  );

  if (!canInstall) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => void promptInstall()}
      data-testid="install-app-button"
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#52001F] sm:min-h-10"
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      <span>Install app</span>
    </button>
  );
}
