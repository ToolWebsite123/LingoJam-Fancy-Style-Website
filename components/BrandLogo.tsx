import { BRAND_NAME } from "@/lib/site-config";
import { cn } from "@/lib/utils/cn";

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
  /** "light" renders on white/light surfaces; "dark" renders white on dark burgundy footer */
  variant?: "light" | "dark";
}

/**
 * Refined quill & serif wordmark driven by lib/site-config.
 */
export function BrandLogo({
  className,
  showTagline = false,
  variant = "light",
}: BrandLogoProps) {
  const isDark = variant === "dark";
  const brandName = BRAND_NAME;
  // Two-tone split at the last internal capital ("Lingo"+"Jam"); a
  // single-word brand name renders in one color.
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
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center min-[380px]:h-8 min-[380px]:w-8",
          isDark ? "text-white" : "text-[#800F3A]",
        )}
      >
        {/* Clean minimal quill / calligraphy feather mark */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          role="presentation"
        >
          <path
            d="M20.2 3.8C15.4 4.1 10.6 7 7.6 11.4C6.5 13 5.8 14.8 5.4 16.6L3.6 20.4L7.4 18.6C9.2 18.2 11 17.5 12.6 16.4C17 13.4 19.9 8.6 20.2 3.8Z"
            fill="currentColor"
          />
          <path
            d="M4.2 19.8L14.8 9.2"
            stroke={isDark ? "#52001F" : "#FFFFFF"}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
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
