"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BRAND_CONFIG } from "@/lib/config/brand";
import {
  getLiveNavigationItems,
  getLiveToolsBySection,
} from "@/lib/constants/tools";

/**
 * PRD v1.4 Section 2.5 — Clean Responsive Header with Light/Dark Theme Toggle.
 *
 * Rules enforced:
 * - Only links to live pages driven by Master Tool Registry (Home, Font Generator,
 *   Text Styles, Social Media in Phase 2; Gaming Names, Text Translators, Blog remain hidden).
 * - Includes Light/Dark Theme Toggle.
 * - NO Search control in MVP (added in Phase 3).
 */
export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuId = useId();
  const liveNavItems = getLiveNavigationItems();
  const liveFontTools = getLiveToolsBySection("font-generator");
  const liveTextTools = getLiveToolsBySection("text-styles");
  const liveSocialTools = getLiveToolsBySection("social-media");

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

      {/* Mobile navigation drawer — organized by live MVP sections */}
      {mobileMenuOpen ? (
        <nav
          id={mobileMenuId}
          aria-label="Mobile navigation"
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border-subtle bg-bg-secondary px-4 py-4 md:hidden"
        >
          <div className="mx-auto max-w-[1000px] space-y-5">
            <ul className="space-y-1">
              <li>
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-base font-semibold text-text-main transition-colors hover:bg-bg-card-hover"
                >
                  Home
                </Link>
              </li>
            </ul>

            {liveFontTools.length > 0 ? (
              <div className="space-y-1">
                <p className="px-3 text-xs font-semibold tracking-wider text-text-secondary uppercase">
                  Font Generator
                </p>
                <ul className="space-y-0.5">
                  {liveFontTools.map((tool) => (
                    <li key={tool.id}>
                      <Link
                        href={tool.url}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-text-main transition-colors hover:bg-bg-card-hover"
                      >
                        {tool.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {liveTextTools.length > 0 ? (
              <div className="space-y-1">
                <p className="px-3 text-xs font-semibold tracking-wider text-text-secondary uppercase">
                  Text Styles
                </p>
                <ul className="space-y-0.5">
                  {liveTextTools.map((tool) => (
                    <li key={tool.id}>
                      <Link
                        href={tool.url}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-text-main transition-colors hover:bg-bg-card-hover"
                      >
                        {tool.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {liveSocialTools.length > 0 ? (
              <div className="space-y-1">
                <p className="px-3 text-xs font-semibold tracking-wider text-text-secondary uppercase">
                  Social Media
                </p>
                <ul className="space-y-0.5">
                  {liveSocialTools.map((tool) => (
                    <li key={tool.id}>
                      <Link
                        href={tool.url}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-text-main transition-colors hover:bg-bg-card-hover"
                      >
                        {tool.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
