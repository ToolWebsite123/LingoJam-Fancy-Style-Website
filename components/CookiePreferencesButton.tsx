"use client";

import { openConsentDialog } from "@/lib/utils/consent";
import { cn } from "@/lib/utils/cn";

interface CookiePreferencesButtonProps {
  variant?: "light" | "dark";
}

/**
 * Footer link-button allowing any visitor to review or change Consent Mode v2
 * preferences at any time (PRD Section 13.2).
 */
export function CookiePreferencesButton({
  variant = "light",
}: CookiePreferencesButtonProps) {
  return (
    <button
      type="button"
      onClick={() => openConsentDialog()}
      data-testid="cookie-preferences-button"
      className={cn(
        "cursor-pointer text-left text-sm transition-colors",
        variant === "dark"
          ? "text-[#FCEAF1]/80 hover:text-white"
          : "text-text-secondary hover:text-brand-primary",
      )}
    >
      Cookie Preferences
    </button>
  );
}
