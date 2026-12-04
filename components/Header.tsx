"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, Search, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

const HeaderSearchModal = dynamic(
  () =>
    import("@/components/HeaderSearchModal").then(
      (mod) => mod.HeaderSearchModal,
    ),
  { ssr: false },
);
import {
  getLiveNavigationItems,
  getLiveToolsBySection,
  IS_BLOG_LIVE,
} from "@/lib/constants/tools";
import {
  getPreferencesSnapshot,
  getServerPreferencesSnapshot,
  notifySelectFavorites,
  subscribePreferences,
} from "@/lib/utils/preferences";

/**
 * PRD v1.7 Section 2.5 — Single-Line 64px Frosted Glass Header for LingoJam.online.
 *
 * - Left: Original LingoJam logo.
 * - Center (>= 1024px): Live navigation links strictly on ONE line (never wraps).
 * - Right: Working Search icon (local tools + styles) & Favorites icon (with live count).
 * - Collapses into a 44x44 menu button below 1024px (`lg:`).
 * - Strictly NO dead links to unbuilt Gaming/Translator pages and NO theme toggle in MVP.
 */
export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mobileMenuId = useId();
  const pathname = usePathname();
  const router = useRouter();

  const preferences = useSyncExternalStore(
    subscribePreferences,
    getPreferencesSnapshot,
    getServerPreferencesSnapshot,
  );
  const favoriteCount = preferences.favoriteIds.length;

  const liveNavItems = getLiveNavigationItems();
  const liveFontTools = getLiveToolsBySection("font-generator");
  const liveTextTools = getLiveToolsBySection("text-styles");
  const liveSocialTools = getLiveToolsBySection("social-media");
  const liveGamingTools = getLiveToolsBySection("gaming-names");
  const liveTranslatorTools = getLiveToolsBySection("text-translators");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  function handleFavoritesClick() {
    setMobileMenuOpen(false);
    if (pathname === "/") {
      notifySelectFavorites();
      const results = document.getElementById("results-anchor");
      results?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      router.push("/?view=favorites#results-anchor");
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border-subtle/80 bg-[#FAFAF7]/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-1.5 px-2.5 sm:gap-3 sm:px-6">
          <Link
            href="/"
            className="shrink-0 rounded-lg transition-opacity hover:opacity-85"
          >
            <BrandLogo />
            <span className="sr-only"> — Home</span>
          </Link>

          {/* Center single-line live navigation (>= 1024px) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {liveNavItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="shrink-0 rounded-lg px-2 py-2 text-[13px] font-medium whitespace-nowrap text-text-secondary transition-colors hover:bg-bg-subtle/80 hover:text-text-main xl:px-3 xl:text-sm"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right action icons: Theme, Search, Favorites, and Mobile Menu (< 1024px) */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSearchOpen(true);
              }}
              aria-label="Search tools and styles"
              data-testid="header-search-button"
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-white/85 text-text-main transition-colors hover:border-brand-primary/50 hover:bg-[#F3F1FF] hover:text-brand-primary"
            >
              <Search className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleFavoritesClick}
              aria-label={`View favorite styles (${favoriteCount} saved)`}
              data-testid="header-favorites-button"
              className="relative inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-white/85 text-text-main transition-colors hover:border-brand-primary/50 hover:bg-[#F3F1FF] hover:text-brand-primary"
            >
              <Heart
                className={`h-[18px] w-[18px] ${
                  favoriteCount > 0 ? "fill-brand-primary text-brand-primary" : ""
                }`}
                aria-hidden="true"
              />
              {favoriteCount > 0 ? (
                <span
                  data-testid="header-favorites-badge"
                  className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-bold text-white tabular-nums"
                >
                  {favoriteCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-white/85 text-text-main transition-colors hover:border-border-strong hover:bg-white lg:hidden"
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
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

        {/* Responsive navigation drawer below 1024px */}
        {mobileMenuOpen ? (
          <nav
            id={mobileMenuId}
            aria-label="Mobile navigation"
            className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border-subtle bg-[#FAFAF7]/95 px-4 py-5 backdrop-blur-md lg:hidden"
          >
            <div className="mx-auto max-w-[1280px] space-y-5">
              <ul className="space-y-1">
                <li>
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center rounded-xl px-3 text-base font-semibold text-text-main transition-colors hover:bg-bg-card-hover"
                  >
                    Home
                  </Link>
                </li>
                {IS_BLOG_LIVE ? (
                  <li>
                    <Link
                      href="/blog"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-11 items-center rounded-xl px-3 text-base font-semibold text-text-main transition-colors hover:bg-bg-card-hover"
                    >
                      Blog &amp; Guides
                    </Link>
                  </li>
                ) : null}
              </ul>

              {liveFontTools.length > 0 ? (
                <div className="space-y-1">
                  <p className="px-3 text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                    Font Generator
                  </p>
                  <ul className="space-y-0.5">
                    {liveFontTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.url}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-text-main transition-colors hover:bg-bg-card-hover"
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
                  <p className="px-3 text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                    Text Styles
                  </p>
                  <ul className="space-y-0.5">
                    {liveTextTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.url}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-text-main transition-colors hover:bg-bg-card-hover"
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
                  <p className="px-3 text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                    Social Media
                  </p>
                  <ul className="space-y-0.5">
                    {liveSocialTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.url}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-text-main transition-colors hover:bg-bg-card-hover"
                        >
                          {tool.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {liveGamingTools.length > 0 ? (
                <div className="space-y-1">
                  <p className="px-3 text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                    Gaming Names
                  </p>
                  <ul className="space-y-0.5">
                    {liveGamingTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.url}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-text-main transition-colors hover:bg-bg-card-hover"
                        >
                          {tool.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {liveTranslatorTools.length > 0 ? (
                <div className="space-y-1">
                  <p className="px-3 text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                    Text Translators
                  </p>
                  <ul className="space-y-0.5">
                    {liveTranslatorTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.url}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-text-main transition-colors hover:bg-bg-card-hover"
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

      {searchOpen ? (
        <HeaderSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
        />
      ) : null}
    </>
  );
}
