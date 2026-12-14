import { safeGetStorageItem, safeSetStorageItem } from "@/lib/utils/storage";

export type ConsentGrant = "granted" | "denied";

export interface ConsentPreferences {
  analyticsStorage: ConsentGrant;
  adStorage: ConsentGrant;
  adUserData: ConsentGrant;
  adPersonalization: ConsentGrant;
  updatedAt: string;
}

export const CONSENT_STORAGE_KEY = "lingojam_consent_v1";

export const DEFAULT_DENIED_CONSENT: ConsentPreferences = {
  analyticsStorage: "denied",
  adStorage: "denied",
  adUserData: "denied",
  adPersonalization: "denied",
  updatedAt: "",
};

const consentListeners = new Set<() => void>();
const dialogListeners = new Set<() => void>();

let cachedConsent: ConsentPreferences | null = null;
let loadedConsentFromStorage = false;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtagConsent?: (
      command: "consent",
      mode: "default" | "update",
      params: {
        analytics_storage: ConsentGrant;
        ad_storage: ConsentGrant;
        ad_user_data: ConsentGrant;
        ad_personalization: ConsentGrant;
      },
    ) => void;
  }
}

function isConsentGrant(val: unknown): val is ConsentGrant {
  return val === "granted" || val === "denied";
}

function emitConsentChange() {
  for (const listener of consentListeners) {
    listener();
  }
}

export function loadSavedConsent(): ConsentPreferences | null {
  const raw = safeGetStorageItem(CONSENT_STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    const prefs = parsed as Partial<ConsentPreferences>;
    if (
      isConsentGrant(prefs.analyticsStorage) &&
      isConsentGrant(prefs.adStorage) &&
      isConsentGrant(prefs.adUserData) &&
      isConsentGrant(prefs.adPersonalization)
    ) {
      return {
        analyticsStorage: prefs.analyticsStorage,
        adStorage: prefs.adStorage,
        adUserData: prefs.adUserData,
        adPersonalization: prefs.adPersonalization,
        updatedAt:
          typeof prefs.updatedAt === "string" ? prefs.updatedAt : "",
      };
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * PRD Section 13.2 — Google Consent Mode v2 signal dispatcher.
 * Safely pushes consent defaults/updates to gtag/dataLayer without ever throwing
 * if third-party scripts are absent or blocked.
 */
export function applyGoogleConsentMode(
  prefs: Pick<
    ConsentPreferences,
    "analyticsStorage" | "adStorage" | "adUserData" | "adPersonalization"
  >,
  mode: "default" | "update",
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const payload = {
    analytics_storage: prefs.analyticsStorage,
    ad_storage: prefs.adStorage,
    ad_user_data: prefs.adUserData,
    ad_personalization: prefs.adPersonalization,
  };

  try {
    if (typeof window.gtag === "function") {
      (
        window.gtag as unknown as (
          cmd: string,
          arg: string,
          data: typeof payload,
        ) => void
      )("consent", mode, payload);
      return true;
    }

    if (!Array.isArray(window.dataLayer)) {
      window.dataLayer = [];
    }
    window.dataLayer.push(["consent", mode, payload]);
    return true;
  } catch {
    return false;
  }
}

export function saveConsentPreferences(
  prefs: Omit<ConsentPreferences, "updatedAt">,
): { saved: boolean; preferences: ConsentPreferences } {
  const full: ConsentPreferences = {
    ...prefs,
    updatedAt: new Date().toISOString(),
  };

  cachedConsent = full;
  loadedConsentFromStorage = true;
  const saved = safeSetStorageItem(CONSENT_STORAGE_KEY, JSON.stringify(full));
  applyGoogleConsentMode(full, "update");
  emitConsentChange();
  return { saved, preferences: full };
}

export function getConsentSnapshot(): ConsentPreferences | null {
  if (typeof window === "undefined") return null;
  if (!loadedConsentFromStorage) {
    cachedConsent = loadSavedConsent();
    loadedConsentFromStorage = true;
  }
  return cachedConsent;
}

export function getServerConsentSnapshot(): ConsentPreferences | null {
  return null;
}

export function subscribeConsent(listener: () => void): () => void {
  consentListeners.add(listener);
  return () => {
    consentListeners.delete(listener);
  };
}

export function openConsentDialog(): void {
  for (const listener of dialogListeners) {
    listener();
  }
}

export function subscribeConsentDialog(listener: () => void): () => void {
  dialogListeners.add(listener);
  return () => {
    dialogListeners.delete(listener);
  };
}

export function resetConsentCacheForTesting(): void {
  cachedConsent = null;
  loadedConsentFromStorage = false;
  consentListeners.clear();
  dialogListeners.clear();
}

