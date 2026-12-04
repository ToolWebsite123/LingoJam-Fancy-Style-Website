import { BRAND_CONFIG } from "@/lib/config/brand";
import { cn } from "@/lib/utils/cn";

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
}

/**
 * Original geometric LingoJam brand mark & wordmark driven by BRAND_CONFIG.
 */
export function BrandLogo({ className, showTagline = false }: BrandLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 min-[380px]:gap-2.5",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white shadow-2xs"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="presentation"
        >
          {/* Original geometric stylized L + dot typography emblem */}
          <path
            d="M6.5 5.5H9.75V15.4H16.5V18.5H6.5V5.5Z"
            fill="currentColor"
          />
          <circle cx="16.25" cy="8.25" r="2.25" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-[15px] font-extrabold tracking-[-0.025em] text-text-main min-[380px]:text-base sm:text-[17px]">
          {BRAND_CONFIG.name}
          <span className="hidden font-medium text-brand-primary min-[380px]:inline">
            .online
          </span>
        </span>
        {showTagline ? (
          <span className="mt-1 text-xs text-text-secondary">
            Unicode Typography Studio
          </span>
        ) : null}
      </span>
    </span>
  );
}
