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
        "inline-flex min-h-11 cursor-pointer items-center text-left text-sm transition-colors sm:min-h-0",
        variant === "dark"
          ? "text-[#FCEAF1]/80 hover:text-white"
          : "text-text-secondary hover:text-brand-primary",
      )}
    >
      Cookie Preferences
    </button>
  );
}
