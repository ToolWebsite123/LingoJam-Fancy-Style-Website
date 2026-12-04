import { BRAND_CONFIG } from "@/lib/config/brand";
import { cn } from "@/lib/utils/cn";

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
}

/**
 * Reusable Brand Logo mark & wordmark driven exclusively by BRAND_CONFIG.
 * Temporary placeholder mark until final brand name & logo approval before Phase 1 closes.
 */
export function BrandLogo({ className, showTagline = false }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-strong/80 bg-bg-card shadow-sm"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="presentation"
        >
          <defs>
            <linearGradient
              id="brand-prism-grad"
              x1="4"
              y1="4"
              x2="28"
              y2="28"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <path
            d="M7 24V8h3.4l8.8 11.4V8H22.5v16h-3.3l-8.9-11.5V24H7Z"
            fill="url(#brand-prism-grad)"
          />
          <path
            d="M24.5 6.5l1.1 2.4 2.4 1.1-2.4 1.1-1.1 2.4-1.1-2.4-2.4-1.1 2.4-1.1 1.1-2.4Z"
            fill="#38BDF8"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-lg font-bold tracking-tight text-text-main">
          {BRAND_CONFIG.name}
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
