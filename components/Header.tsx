"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getLiveNavigationItems } from "@/lib/constants/tools";

interface QuickAnchorLink {
  label: string;
  href: string;
}

const HOMEPAGE_SECTION_LINKS: readonly QuickAnchorLink[] = [
  { label: "How to Use", href: "/#how-to-use" },
  { label: "FAQ", href: "/#faq" },
];

/**
 * PRD v1.4 Section 2.5 — Clean Responsive Header with Light/Dark Theme Toggle.
 *
 * Rules enforced:
 * - Only links to live pages (driven by Master Tool Registry) or live homepage sections.
 * - Includes Light/Dark Theme Toggle (moved to Phase 1 in PRD v1.4).
 * - NO Search control in MVP (added in Phase 3).
 */
export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuId = useId();
  const liveNavItems = getLiveNavigationItems();

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle/80 bg-bg-main/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1000px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          aria-label={BRAND_CONFIG.logo.ariaLabel}
          className="rounded-lg transition-opacity hover:opacity-90"
        >
          <BrandLogo />
        </Link>

        {/* Right controls: Desktop Nav + Single Theme Toggle + Mobile Menu Button */}
        <div className="flex items-center gap-2">
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {liveNavItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-text-main transition-colors hover:text-brand-primary-soft"
              >
                {item.label}
              </Link>
            ))}
            {HOMEPAGE_SECTION_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-main"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <ThemeToggle />

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-subtle bg-bg-secondary text-text-main transition-colors hover:border-brand-primary hover:text-brand-primary-soft md:hidden"
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuId}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen ? (
        <nav
          id={mobileMenuId}
          aria-label="Mobile navigation"
          className="border-t border-border-subtle bg-bg-secondary px-4 py-3 md:hidden"
        >
          <ul className="mx-auto flex max-w-[1000px] flex-col gap-1">
            {liveNavItems.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-text-main transition-colors hover:bg-bg-card-hover"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {HOMEPAGE_SECTION_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-text-secondary transition-colors hover:bg-bg-card-hover hover:text-text-main"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
