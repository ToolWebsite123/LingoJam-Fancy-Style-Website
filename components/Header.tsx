"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getLiveNavigationItems } from "@/lib/constants/tools";

interface QuickAnchorLink {
  label: string;
  href: string;
}

const HOMEPAGE_SECTION_LINKS: readonly QuickAnchorLink[] = [
  { label: "Generator", href: "/#generator" },
  { label: "Categories", href: "/#explore-categories" },
  { label: "How to Use", href: "/#how-to-use" },
  { label: "FAQ", href: "/#faq" },
];

/**
 * PRD Section 2.5 — Responsive Main Navigation.
 *
 * Rules enforced:
 * - Only links to live pages (driven by Master Tool Registry) or live homepage sections.
 * - NO Search control in MVP (added in Phase 3).
 * - NO Theme Toggle in MVP (added in Phase 6).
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
    <header className="sticky top-0 z-40 border-b border-border-subtle/80 bg-bg-main/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={BRAND_CONFIG.logo.ariaLabel}
          className="rounded-xl transition-opacity hover:opacity-90"
        >
          <BrandLogo />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {liveNavItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-text-main transition-colors hover:bg-bg-card hover:text-accent-blue"
            >
              {item.label}
            </Link>
          ))}
          <span
            aria-hidden="true"
            className="mx-1 h-4 w-px bg-border-subtle"
          />
          {HOMEPAGE_SECTION_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card hover:text-text-main"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile menu toggle (PRD Section 2.5: Logo + Menu button in MVP; Search icon added in Phase 3) */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-bg-secondary text-text-main transition-colors hover:border-border-strong hover:bg-bg-card md:hidden"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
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

      {/* Mobile navigation drawer */}
      {mobileMenuOpen ? (
        <nav
          id={mobileMenuId}
          aria-label="Mobile navigation"
          className="border-t border-border-subtle bg-bg-secondary px-4 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {liveNavItems.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3.5 py-2.5 text-base font-medium text-text-main transition-colors hover:bg-bg-card"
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
                  className="block rounded-xl px-3.5 py-2.5 text-base font-medium text-text-secondary transition-colors hover:bg-bg-card hover:text-text-main"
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
