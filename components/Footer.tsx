import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getLiveTools } from "@/lib/constants/tools";

/**
 * Minimal, clean Light/Dark adaptive Footer (Server Component — zero client JS).
 * Links exclusively to live routes from the Master Tool Registry and live homepage sections.
 */
export function Footer() {
  const liveTools = getLiveTools();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-border-subtle/80 bg-bg-secondary/60">
      <div className="mx-auto max-w-[1000px] space-y-8 px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="space-y-3">
            <Link href="/" className="inline-block rounded-lg">
              <BrandLogo />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-text-secondary">
              100% browser-based Unicode fancy text generator. Your entered text
              stays on your device.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {liveTools.map((tool) => (
              <Link
                key={tool.id}
                href={tool.url}
                className="text-text-secondary transition-colors hover:text-text-main"
              >
                {tool.url === "/" ? "Home" : tool.name}
              </Link>
            ))}
            <Link
              href="/#how-to-use"
              className="text-text-secondary transition-colors hover:text-text-main"
            >
              How to Use
            </Link>
            <Link
              href="/#compatibility"
              className="text-text-secondary transition-colors hover:text-text-main"
            >
              Compatibility
            </Link>
            <Link
              href="/#faq"
              className="text-text-secondary transition-colors hover:text-text-main"
            >
              FAQ
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-border-subtle/70 pt-6 text-xs text-text-secondary sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {BRAND_CONFIG.name}. All rights reserved.
          </p>
          <p>Generated styles use standard Unicode characters, not font files.</p>
        </div>
      </div>
    </footer>
  );
}
