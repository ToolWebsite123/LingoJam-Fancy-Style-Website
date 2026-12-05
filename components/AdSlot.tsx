"use client";

import { useSyncExternalStore } from "react";
import {
  getConsentSnapshot,
  getServerConsentSnapshot,
  subscribeConsent,
} from "@/lib/utils/consent";
import { cn } from "@/lib/utils/cn";

export type ManualAdPlacement = "top" | "after-tool" | "in-article";

interface AdSlotProps {
  placement: ManualAdPlacement;
  slotId?: string;
  className?: string;
  /** Optional override used in unit tests to verify reserved CLS height cleanly */
  clientOverride?: string;
}

const RESERVED_MIN_HEIGHT: Record<ManualAdPlacement, string> = {
  top: "min-h-[90px] sm:min-h-[90px]",
  "after-tool": "min-h-[100px] sm:min-h-[90px]",
  "in-article": "min-h-[250px]",
};

/**
 * PRD Section 14.1 & 14.2 — Manual Reserved Ad-Slot Container.
 *
 * - Google AdSense Auto Ads remain strictly disabled.
 * - Pre-AdSense (when NEXT_PUBLIC_ADSENSE_CLIENT is unset): renders nothing so
 *   no empty placeholder boxes clutter the live utility layout.
 * - When AdSense is configured AND user ad_storage consent is granted: reserves
 *   fixed min-height immediately to guarantee zero Cumulative Layout Shift (CLS).
 * - Never placed between essential input and copy controls.
 */
export function AdSlot({
  placement,
  slotId,
  className,
  clientOverride,
}: AdSlotProps) {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getServerConsentSnapshot,
  );

  const adClient =
    clientOverride ?? process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() ?? "";

  if (!adClient || consent?.adStorage !== "granted") {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-testid={`ad-slot-${placement}`}
      data-ad-placement={placement}
      className={cn(
        "mx-auto my-6 flex w-full max-w-[1000px] flex-col items-center justify-center rounded-2xl border border-border-subtle bg-bg-secondary/60 px-4 py-3 text-center",
        RESERVED_MIN_HEIGHT[placement],
        className,
      )}
    >
      <span className="mb-1 text-[10px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
        Advertisement
      </span>
      <ins
        className="adsbygoogle block w-full"
        data-ad-client={adClient}
        data-ad-slot={slotId ?? ""}
        data-ad-format="horizontal"
        data-full-width-responsive="false"
      />
    </aside>
  );
}

