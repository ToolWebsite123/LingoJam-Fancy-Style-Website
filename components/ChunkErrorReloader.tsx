"use client";

import { useEffect } from "react";
import {
  isChunkLoadError,
  reloadOnceForStaleChunk,
  stripRecoveryParam,
} from "@/lib/utils/chunkReload";

/**
 * Listens for stale-deploy chunk failures that happen OUTSIDE React render
 * (dynamic imports in event handlers, lazy components) and reloads once to
 * fetch the fresh build instead of leaving the user on a broken page.
 * Render-time chunk errors are handled by app/error.tsx.
 */
export function ChunkErrorReloader() {
  useEffect(() => {
    // A successful load after chunk recovery: remove the one-off
    // cache-bust parameter so share links stay clean.
    stripRecoveryParam();
    const onError = (event: ErrorEvent) => {
      if (isChunkLoadError(event.error ?? event.message)) {
        reloadOnceForStaleChunk();
      }
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      if (isChunkLoadError(event.reason)) {
        reloadOnceForStaleChunk();
      }
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
