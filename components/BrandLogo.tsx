import { BRAND_CONFIG } from "@/lib/config/brand";
import { cn } from "@/lib/utils/cn";

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
}

/**
 * Reusable Brand Logo mark & wordmark driven exclusively by BRAND_CONFIG.
 * Clean single-accent (#6D4AFF) design without gradients or glow effects.
 */
export function BrandLogo({ className, showTagline = false }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-primary text-white"
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="presentation"
        >
          <path
            d="M5 19V5h2.8l8.4 10.2V5H19v14h-2.8L7.8 8.8V19H5Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-base font-bold tracking-[-0.02em] text-text-main sm:text-[17px]">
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
