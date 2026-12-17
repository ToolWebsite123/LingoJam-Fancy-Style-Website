"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import {
  forceReloadForStaleChunk,
  isChunkLoadError,
  reloadOnceForStaleChunk,
} from "@/lib/utils/chunkReload";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** localStorage keys this site owns — cleared by the reset escape hatch. */
const SITE_STORAGE_KEYS = [
  "lingojam-favorites",
  "lingojam-recently-copied",
  "lingojam-recent-history",
  "lingojam-font-size",
  "lingojam-view-mode",
  "lingojam_consent_v1",
  "lingojam_theme_v1",
];

/**
 * Graceful application error boundary with clear user guidance and developer logs.
 *
 * Stale-deploy chunk errors (old tab + new deploy) auto-reload once to fetch
 * the fresh build. Any other error offers Try Again, plus a reset that clears
 * saved site settings in case corrupted local state caused the crash.
 */
export default function GlobalError({ error, reset }: ErrorPageProps) {
  const chunkError = isChunkLoadError(error);
  const [reloading, setReloading] = useState(chunkError);
  const [autoRecoveryBlocked, setAutoRecoveryBlocked] = useState(false);

  useEffect(() => {
    console.error("[app-error-boundary]", error);
    if (chunkError) {
      // Only show "Updating…" when recovery really started. If the
      // once-per-window guard blocks it (recovery already tried and the
      // chunk still fails), say so and offer the manual clear-cache
      // reload instead of leaving the user stuck on "Updating…".
      const started = reloadOnceForStaleChunk();
      const timer = window.setTimeout(() => {
        setReloading(started);
        setAutoRecoveryBlocked(!started);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [error, chunkError]);

  const hardReload = () => {
    setReloading(true);
    setAutoRecoveryBlocked(false);
    forceReloadForStaleChunk();
  };

  const resetSavedSettings = () => {
    try {
      for (const key of SITE_STORAGE_KEYS) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Storage blocked — reload anyway.
    }
    hardReload();
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-primary/40 bg-brand-primary/10 text-brand-primary-soft">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>

      <h1 className="mt-6 font-heading text-2xl font-bold text-text-main sm:text-3xl">
        {reloading ? "Updating to the latest version…" : "Something went wrong"}
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
        {chunkError
          ? autoRecoveryBlocked
            ? "A newer version of the site was released while this tab was open, and the automatic update did not finish. Clear the saved site cache and reload to load the latest version — your text is never sent to a server."
            : "A newer version of the site was released while this tab was open. Reloading to load it — your text is never sent to a server."
          : "An unexpected issue occurred while rendering this page. Your text is never sent to a server — try reloading the generator below."}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={chunkError ? hardReload : reset}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-brand-primary/60 bg-brand-primary-strong px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>
            {chunkError
              ? autoRecoveryBlocked
                ? "Clear Cache and Reload"
                : "Reload Page"
              : "Try Again"}
          </span>
        </button>

        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-xl border border-border-strong bg-bg-card px-5 py-2.5 text-sm font-semibold text-text-main transition-colors hover:bg-bg-card-hover"
        >
          Go to Homepage
        </Link>
      </div>

      {!chunkError && (
        <button
          type="button"
          onClick={resetSavedSettings}
          className="mt-5 cursor-pointer text-sm font-medium text-text-secondary underline underline-offset-4 transition-colors hover:text-text-main"
        >
          Still broken? Reset saved settings and reload
        </button>
      )}
    </div>
  );
}
