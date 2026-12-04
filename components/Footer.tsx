import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getLiveTools } from "@/lib/constants/tools";

/**
 * Responsive Footer (Server Component — zero client JS).
 * Links exclusively to live routes from the Master Tool Registry and live homepage sections.
 */
export function Footer() {
  const liveTools = getLiveTools();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-border-subtle bg-bg-secondary/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand summary */}
          <div className="space-y-4">
            <Link
              href="/"
              aria-label={BRAND_CONFIG.logo.ariaLabel}
              className="inline-block rounded-xl"
            >
              <BrandLogo showTagline />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-text-secondary">
              {BRAND_CONFIG.description}
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-card/80 px-3 py-2 text-xs text-text-secondary">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-accent-blue"
                aria-hidden="true"
              />
              <span>
                100% browser-based — your entered text stays on your device.
              </span>
            </div>
          </div>

          {/* Live tools column */}
          <div>
            <h2 className="font-heading text-sm font-semibold tracking-wider text-text-main uppercase">
              Live Tools
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {liveTools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.url}
                    className="text-text-secondary transition-colors hover:text-accent-blue"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Helpful guide sections */}
          <div>
            <h2 className="font-heading text-sm font-semibold tracking-wider text-text-main uppercase">
              On This Page
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/#generator"
                  className="text-text-secondary transition-colors hover:text-accent-blue"
                >
                  Fancy Text Generator
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-to-use"
                  className="text-text-secondary transition-colors hover:text-accent-blue"
                >
                  How to Use the Generator
                </Link>
              </li>
              <li>
                <Link
                  href="/#what-is-unicode"
                  className="text-text-secondary transition-colors hover:text-accent-blue"
                >
                  What Is Unicode Fancy Text?
                </Link>
              </li>
              <li>
                <Link
                  href="/#compatibility"
                  className="text-text-secondary transition-colors hover:text-accent-blue"
                >
                  Compatibility Information
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="text-text-secondary transition-colors hover:text-accent-blue"
                >
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border-subtle pt-6 text-xs text-text-secondary sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {BRAND_CONFIG.name}. All rights reserved.
          </p>
          <p>
            Unicode styles rely on standard Unicode characters rather than downloadable font files.
          </p>
        </div>
      </div>
    </footer>
  );
}
