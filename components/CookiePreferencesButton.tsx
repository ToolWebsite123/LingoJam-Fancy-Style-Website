"use client";

import { openConsentDialog } from "@/lib/utils/consent";

/**
 * Footer link-button allowing any visitor to review or change Consent Mode v2
 * preferences at any time (PRD Section 13.2).
 */
export function CookiePreferencesButton() {
  return (
    <button
      type="button"
      onClick={() => openConsentDialog()}
      data-testid="cookie-preferences-button"
      className="cursor-pointer text-left text-sm text-text-secondary transition-colors hover:text-brand-primary"
    >
      Cookie Preferences
    </button>
  );
}

