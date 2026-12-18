import { BRAND_DISPLAY_NAME } from "@/lib/site-config";
import { cn } from "@/lib/utils/cn";

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
  /** "light" renders on white/light surfaces; "dark" renders white on dark burgundy footer */
  variant?: "light" | "dark";
}

/**
 * Burgundy tile with a white script "L" + sparkle (same mark as
 * public/icons/logo-mark.svg / favicon) beside the serif wordmark.
 * Brand name driven by lib/site-config.
 */
export function BrandLogo({
  className,
  showTagline = false,
  variant = "light",
}: BrandLogoProps) {
  const isDark = variant === "dark";
  const brandName = BRAND_DISPLAY_NAME;
  // Two-tone split: "LingoJam " + coloured "Online" (last capital word).
  const splitMatch = /^(.+?)([A-Z][a-z]*)$/.exec(brandName);
  const hasSplit = Boolean(splitMatch);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 min-[380px]:gap-2",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center drop-shadow-[0_2px_6px_rgba(128,15,58,0.35)] min-[380px]:h-9 min-[380px]:w-9"
      >
        {/* Script-L tile — identical to favicon / logo-mark.svg */}
        <svg
          width="36"
          height="36"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          role="presentation"
        >
          <defs>
            <linearGradient
              id={`lj-logo-g-${variant}`}
              x1="0"
              y1="0"
              x2="64"
              y2="64"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#A4134C" />
              <stop offset="0.55" stopColor="#800F3A" />
              <stop offset="1" stopColor="#52001F" />
            </linearGradient>
          </defs>
          <rect
            width="64"
            height="64"
            rx="15"
            fill={`url(#lj-logo-g-${variant})`}
          />
          <path
            d="M27 11c-3.4 8.6-5.2 18.4-5.2 28.2 0 7.4 3.4 11.3 10.4 11.3 5.4 0 10.8-2.3 15.3-6"
            stroke="#FFFFFF"
            strokeWidth="6.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M27 11c1.8-1.9 4.6-2.2 6.6-.8"
            stroke="#FFC7DA"
            strokeWidth="4.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M47.5 9.5l1.7 4.6 4.6 1.7-4.6 1.7-1.7 4.6-1.7-4.6-4.6-1.7 4.6-1.7z"
            fill="#FFC7DA"
          />
          <circle cx="15.5" cy="47.5" r="2.4" fill="#FFC7DA" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[17px] font-bold tracking-[-0.02em] min-[380px]:text-[20px] sm:text-[22px]",
            isDark ? "text-white" : "text-[#24121D]",
          )}
        >
          {hasSplit && splitMatch ? (
            <>
              {splitMatch[1]}
              <span className={isDark ? "text-[#FCEAF1]" : "text-[#800F3A]"}>
                {splitMatch[2]}
              </span>
            </>
          ) : (
            brandName
          )}
        </span>
        {showTagline ? (
          <span
            className={cn(
              "mt-1 text-xs font-normal tracking-wide",
              isDark ? "text-[#FCEAF1]/80" : "text-text-secondary",
            )}
          >
            Create &middot; Customize &middot; Share
          </span>
        ) : null}
      </span>
    </span>
  );
}
