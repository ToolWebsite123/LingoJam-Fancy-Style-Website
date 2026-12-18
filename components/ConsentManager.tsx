"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";
import {
  applyGoogleConsentMode,
  DEFAULT_DENIED_CONSENT,
  getConsentSnapshot,
  getServerConsentSnapshot,
  saveConsentPreferences,
  subscribeConsent,
  subscribeConsentDialog,
} from "@/lib/utils/consent";
import {
  clearSavedRecentTexts,
  clearSavedRecentlyCopied,
  countSavedRecentTexts,
  countSavedRecentlyCopied,
} from "@/lib/utils/recentStorage";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();
const FORCE_BANNER =
  process.env.NEXT_PUBLIC_ENABLE_CONSENT_BANNER === "true" ||
  Boolean(GA_MEASUREMENT_ID) ||
  Boolean(ADSENSE_CLIENT);

/**
 * PRD Sections 13.2, 14.3 & 15.3 — Privacy-First Consent Mode v2 Manager.
 *
 * - Initializes Google Consent Mode v2 defaults to "denied" for non-essential
 *   storage before explicit visitor choice.
 * - Restores saved visitor preferences cleanly across sessions without blocking
 *   generator usability or causing layout shift (fixed overlay only).
 * - Never sends user-entered text to analytics or ad networks.
 * - Loads GA4 only if NEXT_PUBLIC_GA_MEASUREMENT_ID is configured AND the user
 *   explicitly grants analytics_storage consent.
 */
export function ConsentManager() {
  const savedConsent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getServerConsentSnapshot,
  );

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(false);
  const [recentTextsCount, setRecentTextsCount] = useState(0);
  const [recentlyCopiedCount, setRecentlyCopiedCount] = useState(0);
  const [recentClearedMessage, setRecentClearedMessage] = useState<
    string | null
  >(null);

  function refreshRecentCounts() {
    setRecentTextsCount(countSavedRecentTexts());
    setRecentlyCopiedCount(countSavedRecentlyCopied());
  }

  // Initialize Consent Mode v2 defaults + listen for Footer "Cookie Preferences" trigger
  useEffect(() => {
    const initial = getConsentSnapshot();
    applyGoogleConsentMode(initial ?? DEFAULT_DENIED_CONSENT, "default");

    return subscribeConsentDialog(() => {
      const current = getConsentSnapshot();
      setAnalyticsEnabled(current?.analyticsStorage === "granted");
      setAdsEnabled(current?.adStorage === "granted");
      setRecentClearedMessage(null);
      refreshRecentCounts();
      setModalOpen(true);
    });
  }, []);

  // Dynamically load GA4 strictly AFTER explicit analytics_storage consent is granted
  useEffect(() => {
    if (
      !GA_MEASUREMENT_ID ||
      savedConsent?.analyticsStorage !== "granted" ||
      typeof document === "undefined"
    ) {
      return;
    }

    const scriptId = "lingojam-ga4-script";
    if (document.getElementById(scriptId)) {
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    document.head.appendChild(script);
  }, [savedConsent]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  function handleAcceptAll() {
    saveConsentPreferences({
      analyticsStorage: "granted",
      adStorage: "granted",
      adUserData: "granted",
      adPersonalization: "granted",
    });
    setBannerDismissed(true);
    setModalOpen(false);
  }

  function handleRejectNonEssential() {
    saveConsentPreferences({
      analyticsStorage: "denied",
      adStorage: "denied",
      adUserData: "denied",
      adPersonalization: "denied",
    });
    setBannerDismissed(true);
    setModalOpen(false);
  }

  function handleSaveCustom() {
    saveConsentPreferences({
      analyticsStorage: analyticsEnabled ? "granted" : "denied",
      adStorage: adsEnabled ? "granted" : "denied",
      adUserData: adsEnabled ? "granted" : "denied",
      adPersonalization: adsEnabled ? "granted" : "denied",
    });
    setBannerDismissed(true);
    setModalOpen(false);
  }

  const showBanner = FORCE_BANNER && !savedConsent && !bannerDismissed && !modalOpen;

  return (
    <>
      {/* Non-blocking fixed banner (only displayed when third-party tags / CMP banner are enabled) */}
      {showBanner ? (
        <aside
          role="region"
          aria-label="Cookie consent notice"
          data-testid="consent-banner"
          className="results-list-surface fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-white p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-heading text-sm font-bold text-text-main">
                Your privacy &amp; cookie choices
              </p>
              <p className="text-xs leading-relaxed text-text-secondary">
                Your typed text always stays on your device. Choose whether to
                allow optional analytics or advertising cookies (Google Consent
                Mode v2). See our{" "}
                <Link
                  href="/cookie-policy"
                  className="font-semibold text-brand-primary underline-offset-2 hover:underline"
                >
                  Cookie Policy
                </Link>
                .
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              <button
                type="button"
                onClick={handleRejectNonEssential}
                data-testid="consent-reject-button"
                className="min-h-10 cursor-pointer rounded-full border border-border-subtle bg-white px-3 text-xs font-semibold text-text-main hover:border-border-strong"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => {
                  setAnalyticsEnabled(false);
                  setAdsEnabled(false);
                  setRecentClearedMessage(null);
                  refreshRecentCounts();
                  setModalOpen(true);
                }}
                data-testid="consent-customize-button"
                className="min-h-10 cursor-pointer rounded-xl border border-border-subtle bg-white px-3 text-xs font-semibold text-text-secondary hover:text-text-main"
              >
                Customize
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                data-testid="consent-accept-button"
                className="min-h-10 cursor-pointer rounded-full bg-brand-primary px-3.5 text-xs font-semibold text-white hover:bg-brand-primary-strong"
              >
                Accept all
              </button>
            </div>
          </div>
        </aside>
      ) : null}

      {/* Accessible Cookie Preferences Modal (always reachable from Footer) */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="consent-modal-title"
          data-testid="consent-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F14]/45 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <div className="results-list-surface w-full max-w-lg space-y-5 rounded-2xl border border-border-subtle bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F3F1FF] text-brand-primary">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="consent-modal-title"
                    className="font-heading text-base font-bold text-text-main sm:text-lg"
                  >
                    Cookie &amp; Privacy Preferences
                  </h2>
                  <p className="text-xs text-text-secondary">
                    Google Consent Mode v2 · Local text never leaves your device
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close cookie preferences"
                data-testid="consent-modal-close"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-text-secondary hover:bg-bg-subtle hover:text-text-main"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              {/* Essential Storage */}
              <div className="flex items-start justify-between gap-3 rounded-xl border border-border-subtle bg-[#FAFAF7] p-3.5">
                <div className="space-y-0.5">
                  <p className="font-semibold text-text-main">
                    Essential browser storage
                  </p>
                  <p className="text-xs leading-relaxed text-text-secondary">
                    Stores your local theme, favorites, font size, consent
                    choice, recent texts you typed, and styles you recently
                    copied — all directly in your browser on this device,
                    never sent to our servers.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-bg-subtle px-2.5 py-1 text-[11px] font-semibold text-text-secondary">
                  Always on
                </span>
              </div>

              {/* Saved recent texts / copied styles (Audit Part 2) */}
              <div className="space-y-2 rounded-xl border border-border-subtle bg-[#FAFAF7] p-3.5">
                <p className="text-sm font-semibold text-text-main">
                  Saved on this device
                </p>
                <p
                  className="text-xs leading-relaxed text-text-secondary"
                  data-testid="consent-recent-saved-summary"
                >
                  Recent texts saved: {recentTextsCount}. Recently copied
                  styles saved: {recentlyCopiedCount}. Both stay in local
                  browser storage on this device only.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-testid="clear-recent-texts"
                    onClick={() => {
                      clearSavedRecentTexts();
                      refreshRecentCounts();
                      setRecentClearedMessage("Recent texts cleared ✓");
                    }}
                    className="min-h-10 cursor-pointer rounded-full border border-border-subtle bg-white px-3 text-xs font-semibold text-text-main hover:border-brand-primary hover:text-brand-primary"
                  >
                    Clear recent texts
                  </button>
                  <button
                    type="button"
                    data-testid="clear-recently-copied"
                    onClick={() => {
                      clearSavedRecentlyCopied();
                      refreshRecentCounts();
                      setRecentClearedMessage(
                        "Recently copied styles cleared ✓",
                      );
                    }}
                    className="min-h-10 cursor-pointer rounded-full border border-border-subtle bg-white px-3 text-xs font-semibold text-text-main hover:border-brand-primary hover:text-brand-primary"
                  >
                    Clear recently copied
                  </button>
                </div>
                {recentClearedMessage ? (
                  <p
                    role="status"
                    data-testid="consent-recent-cleared"
                    className="text-xs font-semibold text-brand-primary"
                  >
                    {recentClearedMessage}
                  </p>
                ) : null}
              </div>

              {/* Analytics Storage */}
              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-border-subtle bg-[#FAFAF7] p-3.5">
                <div className="space-y-0.5">
                  <span className="block font-semibold text-text-main">
                    Analytics (GA4)
                  </span>
                  <span className="block text-xs leading-relaxed text-text-secondary">
                    Measures anonymous button usage (never tracks typed text or
                    generated output).
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  data-testid="consent-analytics-toggle"
                  className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#800F3A]"
                />
              </label>

              {/* Advertising Storage */}
              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-border-subtle bg-[#FAFAF7] p-3.5">
                <div className="space-y-0.5">
                  <span className="block font-semibold text-text-main">
                    Advertising cookies (AdSense)
                  </span>
                  <span className="block text-xs leading-relaxed text-text-secondary">
                    Controls ad storage, ad user data, and ad personalization
                    signals when advertising is enabled.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={adsEnabled}
                  onChange={(e) => setAdsEnabled(e.target.checked)}
                  data-testid="consent-ads-toggle"
                  className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#800F3A]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRejectNonEssential}
                  data-testid="consent-modal-reject"
                  className="min-h-10 cursor-pointer rounded-full border border-border-subtle bg-white px-3 text-xs font-semibold text-text-main hover:border-border-strong"
                >
                  Reject non-essential
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  data-testid="consent-modal-accept"
                  className="min-h-10 cursor-pointer rounded-full border border-border-subtle bg-white px-3 text-xs font-semibold text-brand-primary hover:border-brand-primary"
                >
                  Accept all
                </button>
              </div>
              <button
                type="button"
                onClick={handleSaveCustom}
                data-testid="consent-modal-save"
                className="min-h-10 cursor-pointer rounded-full bg-brand-primary px-4 text-xs font-semibold text-white hover:bg-brand-primary-strong"
              >
                Save preferences
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

