import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { CookiePreferencesButton } from "@/components/CookiePreferencesButton";
import { BRAND_CONFIG } from "@/lib/config/brand";
import {
  getLiveToolsBySection,
  IS_BLOG_LIVE,
  LIVE_STATIC_PAGES,
} from "@/lib/constants/tools";

/**
 * Clean Warm Light Footer (Server Component — zero client JS).
 * Links exclusively to live routes from Master Tool Registry and live static/legal pages.
 */
export function Footer() {
  const fontTools = getLiveToolsBySection("font-generator");
  const textTools = getLiveToolsBySection("text-styles");
  const socialTools = getLiveToolsBySection("social-media");
  const gamingTools = getLiveToolsBySection("gaming-names");
  const translatorTools = getLiveToolsBySection("text-translators");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-border-subtle bg-white/60">
      <div className="mx-auto max-w-[1280px] space-y-12 px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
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
            <h2 className="text-[11px] font-semibold tracking-[0.08em] text-text-main uppercase">
              Font Generators
            </h2>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-text-secondary transition-colors hover:text-brand-primary"
                >
                  Fancy Text Generator
                </Link>
              </li>
              {[...fontTools, ...textTools].map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.url}
                    className="text-text-secondary transition-colors hover:text-brand-primary"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Live Social Media, Gaming & Translators */}
          <div>
            <h2 className="text-[11px] font-semibold tracking-[0.08em] text-text-main uppercase">
              Social, Gaming &amp; Translators
            </h2>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              {[...socialTools, ...gamingTools, ...translatorTools].map(
                (tool) => (
                  <li key={tool.id}>
                    <Link
                      href={tool.url}
                      className="text-text-secondary transition-colors hover:text-brand-primary"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h2 className="text-[11px] font-semibold tracking-[0.08em] text-text-main uppercase">
              Information &amp; Legal
            </h2>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              {IS_BLOG_LIVE ? (
                <li>
                  <Link
                    href="/blog"
                    className="text-text-secondary transition-colors hover:text-brand-primary"
                  >
                    Blog &amp; Guides
                  </Link>
                </li>
              ) : null}
              {LIVE_STATIC_PAGES.map((page) => (
                <li key={page.url}>
                  <Link
                    href={page.url}
                    className="text-text-secondary transition-colors hover:text-brand-primary"
                  >
                    {page.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookiePreferencesButton />
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-border-subtle pt-6 text-xs text-text-secondary sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {BRAND_CONFIG.name}. All rights reserved.
          </p>
          <p>Generated styles use standard Unicode characters, not font files.</p>
        </div>
      </div>
    </footer>
  );
}
