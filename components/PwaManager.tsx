"use client";

import { useEffect } from "react";
import { initInstallPromptCapture } from "@/lib/utils/pwaInstall";

/**
 * PWA bootstrap (Part B item 3): captures beforeinstallprompt for the
 * footer Install button and registers the service worker in production.
 * Registration is failure-safe (unsupported/blocked browsers just skip it)
 * and uses updateViaCache:"none" so SW updates are never stuck behind the
 * HTTP cache. Dev is excluded so HMR never fights a cached shell.
 */
export function PwaManager() {
  useEffect(() => {
    initInstallPromptCapture();

    if (process.env.NODE_ENV !== "production") {
      return;
    }
    if (!("serviceWorker" in navigator)) {
      return;
    }
    let cancelled = false;
    const register = () => {
      if (cancelled) {
        return;
      }
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((registration) => registration.update().catch(() => undefined))
        .catch(() => {
          // Registration blocked (private mode, policy) — site works as-is.
        });
    };
    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
    }
    return () => {
      cancelled = true;
      window.removeEventListener("load", register);
    };
  }, []);

  return null;
}
