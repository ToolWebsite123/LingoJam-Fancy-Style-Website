import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND_CONFIG } from "@/lib/config/brand";
import {
  getLiveToolsBySection,
  LIVE_STATIC_PAGES,
} from "@/lib/constants/tools";

/**
 * Clean Light/Dark adaptive Footer (Server Component — zero client JS).
 * Links exclusively to live routes from Master Tool Registry and live static/legal pages.
 */
export function Footer() {
  const fontTools = getLiveToolsBySection("font-generator");
  const textTools = getLiveToolsBySection("text-styles");
  const socialTools = getLiveToolsBySection("social-media");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-border-subtle/80 bg-bg-secondary/60">
      <div className="mx-auto max-w-[1000px] space-y-10 px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand summary */}
          <div className="space-y-3">
            <Link href="/" className="inline-block rounded-lg">
              <BrandLogo />
            </Link>
            <p className="text-sm leading-relaxed text-text-secondary">
              100% browser-based Unicode fancy text generator. Your entered text
              stays on your device.
            </p>
          </div>

          {/* Live Font Style Tools */}
          <div>
            <h2 className="font-heading text-xs font-semibold tracking-wider text-text-main uppercase">
              Font Generators
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-text-secondary transition-colors hover:text-brand-primary-soft"
                >
                  Fancy Text Generator
                </Link>
              </li>
              {fontTools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.url}
                    className="text-text-secondary transition-colors hover:text-brand-primary-soft"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Live Text Styles & Social Media */}
          <div>
            <h2 className="font-heading text-xs font-semibold tracking-wider text-text-main uppercase">
              Styles &amp; Social Media
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {[...textTools, ...socialTools].map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.url}
                    className="text-text-secondary transition-colors hover:text-brand-primary-soft"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h2 className="font-heading text-xs font-semibold tracking-wider text-text-main uppercase">
              Information &amp; Legal
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {LIVE_STATIC_PAGES.map((page) => (
                <li key={page.url}>
                  <Link
                    href={page.url}
                    className="text-text-secondary transition-colors hover:text-brand-primary-soft"
                  >
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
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
