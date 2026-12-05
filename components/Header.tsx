"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Heart, Menu, Search, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  getLiveNavigationItems,
  getLiveToolsBySection,
  IS_BLOG_LIVE,
} from "@/lib/constants/tools";
import { cn } from "@/lib/utils/cn";
import {
  getPreferencesSnapshot,
  getServerPreferencesSnapshot,
  notifySelectFavorites,
  subscribePreferences,
} from "@/lib/utils/preferences";
import type { NavigationSectionId, ToolRegistryEntry } from "@/types/generator";

const HeaderSearchModal = dynamic(
  () =>
    import("@/components/HeaderSearchModal").then(
      (mod) => mod.HeaderSearchModal,
    ),
  { ssr: false },
);

/**
 * PRD v1.7+ Section 2.5 — Single-Line 64px Frosted Glass Header with Related-Pages Dropdown Menus.
 *
 * - Left: Original LingoJam logo.
 * - Center (>= 1024px): Single-line navigation; each tool category opens a clean
 *   dropdown menu underneath displaying all of its live related pages.
 * - Right: Theme toggle, Search (local tools + styles), Favorites (with live count),
 *   and responsive mobile drawer (< 1024px) with expandable category menus.
 */
export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hoveredDropdown, setHoveredDropdown] =
    useState<NavigationSectionId | null>(null);
  const [pinnedDropdown, setPinnedDropdown] =
    useState<NavigationSectionId | null>(null);
  const [mobileOpenSection, setMobileOpenSection] =
    useState<NavigationSectionId | null>("font-generator");

  const openDropdown = pinnedDropdown ?? hoveredDropdown;

  function closeAllDropdowns() {
    setPinnedDropdown(null);
    setHoveredDropdown(null);
  }

  const mobileMenuId = useId();
  const navRef = useRef<HTMLElement | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const preferences = useSyncExternalStore(
    subscribePreferences,
    getPreferencesSnapshot,
    getServerPreferencesSnapshot,
  );
  const favoriteCount = preferences.favoriteIds.length;

  const liveNavItems = getLiveNavigationItems();
  const toolsBySection: Partial<Record<NavigationSectionId, ToolRegistryEntry[]>> =
    {
      "font-generator": getLiveToolsBySection("font-generator"),
      "text-styles": getLiveToolsBySection("text-styles"),
      "social-media": getLiveToolsBySection("social-media"),
      "gaming-names": getLiveToolsBySection("gaming-names"),
      "text-translators": getLiveToolsBySection("text-translators"),
    };

  const mobileSections: {
    id: NavigationSectionId;
    label: string;
    tools: ToolRegistryEntry[];
  }[] = (
    [
      {
        id: "font-generator",
        label: "Font Generator",
        tools: toolsBySection["font-generator"] ?? [],
      },
      {
        id: "text-styles",
        label: "Text Styles",
        tools: toolsBySection["text-styles"] ?? [],
      },
      {
        id: "social-media",
        label: "Social Media",
        tools: toolsBySection["social-media"] ?? [],
      },
      {
        id: "gaming-names",
        label: "Gaming Names",
        tools: toolsBySection["gaming-names"] ?? [],
      },
      {
        id: "text-translators",
        label: "Text Translators",
        tools: toolsBySection["text-translators"] ?? [],
      },
    ] satisfies {
      id: NavigationSectionId;
      label: string;
      tools: ToolRegistryEntry[];
    }[]
  ).filter((sec) => sec.tools.length > 0);

  // Close menus on Escape, outside click, or Ctrl/Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (openDropdown) closeAllDropdowns();
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        closeAllDropdowns();
        setSearchOpen((prev) => !prev);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        openDropdown &&
        navRef.current &&
        !navRef.current.contains(event.target as Node)
      ) {
        closeAllDropdowns();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [mobileMenuOpen, openDropdown]);

  function handleFavoritesClick() {
    setMobileMenuOpen(false);
    closeAllDropdowns();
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
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-1.5 px-2.5 sm:gap-2.5 sm:px-5 xl:gap-3 xl:px-6">
          <Link
            href="/"
            onClick={() => {
              closeAllDropdowns();
              setMobileMenuOpen(false);
            }}
            className="shrink-0 rounded-lg transition-opacity hover:opacity-85"
          >
            <BrandLogo />
            <span className="sr-only"> — Home</span>
          </Link>

          {/* Center single-line live navigation with category dropdowns (>= 1024px) */}
          <nav
            ref={navRef}
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {liveNavItems.map((item) => {
              const sectionTools = toolsBySection[item.id];
              const hasDropdown =
                sectionTools !== undefined && sectionTools.length > 0;

              if (!hasDropdown) {
                const isDirectActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    data-nav-item="true"
                    data-testid={`nav-link-${item.id}`}
                    onClick={() => closeAllDropdowns()}
                    className={cn(
                      "shrink-0 rounded-lg px-1.5 py-2 text-[12px] font-medium whitespace-nowrap transition-colors xl:px-2.5 xl:text-sm",
                      isDirectActive
                        ? "bg-[#F3F1FF] font-semibold text-brand-primary"
                        : "text-text-secondary hover:bg-bg-subtle/80 hover:text-text-main",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              }

              const isOpen = openDropdown === item.id;
              const isSectionActive = sectionTools.some(
                (tool) => tool.url === pathname,
              );
              const alignRight =
                item.id === "gaming-names" || item.id === "text-translators";

              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => {
                    if (pinnedDropdown && pinnedDropdown !== item.id) {
                      setPinnedDropdown(null);
                    }
                    setHoveredDropdown(item.id);
                  }}
                  onMouseLeave={() =>
                    setHoveredDropdown((prev) =>
                      prev === item.id ? null : prev,
                    )
                  }
                >
                  <button
                    type="button"
                    data-nav-item="true"
                    data-testid={`nav-dropdown-${item.id}`}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    onClick={() => {
                      if (pinnedDropdown === item.id) {
                        closeAllDropdowns();
                      } else {
                        setPinnedDropdown(item.id);
                        setHoveredDropdown(null);
                      }
                    }}
                    className={cn(
                      "inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-lg px-1.5 py-2 text-[12px] font-medium whitespace-nowrap transition-colors xl:gap-1 xl:px-2.5 xl:text-sm",
                      isOpen || isSectionActive
                        ? "bg-[#F3F1FF] font-semibold text-brand-primary"
                        : "text-text-secondary hover:bg-bg-subtle/80 hover:text-text-main",
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={cn(
                        "h-3 w-3 shrink-0 transition-transform duration-150 xl:h-3.5 xl:w-3.5",
                        isOpen && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen ? (
                    <div
                      data-testid={`nav-menu-${item.id}`}
                      className={cn(
                        "absolute top-full z-50 w-[500px] pt-2",
                        alignRight ? "right-0" : "left-0",
                      )}
                    >
                      <div className="results-list-surface rounded-2xl border border-[#0F0F14]/[0.1] bg-white p-3">
                        <div className="mb-2 flex items-center justify-between border-b border-border-subtle px-2.5 pb-2">
                          <span className="text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                            {item.label}
                          </span>
                          <span className="rounded-full bg-bg-subtle px-2 py-0.5 text-[11px] font-semibold text-text-secondary tabular-nums">
                            {sectionTools.length} tools
                          </span>
                        </div>
                        <ul className="grid grid-cols-2 gap-1">
                          {sectionTools.map((tool) => {
                            const isCurrent = pathname === tool.url;
                            return (
                              <li key={tool.id}>
                                <Link
                                  href={tool.url}
                                  onClick={() => closeAllDropdowns()}
                                  className={cn(
                                    "group block rounded-xl px-2.5 py-2 transition-colors",
                                    isCurrent
                                      ? "bg-[#F3F1FF] text-brand-primary"
                                      : "hover:bg-[#F3F1FF]",
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "block text-[13px] font-semibold leading-snug transition-colors",
                                      isCurrent
                                        ? "text-brand-primary"
                                        : "text-text-main group-hover:text-brand-primary",
                                    )}
                                  >
                                    {tool.name}
                                  </span>
                                  <span className="mt-0.5 block truncate text-[11px] text-text-secondary">
                                    {tool.shortDescription}
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>

          {/* Right action icons: Theme, Search, Favorites, and Mobile Menu (< 1024px) */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                closeAllDropdowns();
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

        {/* Responsive navigation drawer below 1024px with expandable category menus */}
        {mobileMenuOpen ? (
          <nav
            id={mobileMenuId}
            aria-label="Mobile navigation"
            className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border-subtle bg-[#FAFAF7]/95 px-4 py-4 backdrop-blur-md lg:hidden"
          >
            <div className="mx-auto max-w-[1280px] space-y-2">
              <div className="grid grid-cols-2 gap-2 pb-2">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center justify-center rounded-xl border border-border-subtle bg-white px-3 text-sm font-semibold text-text-main transition-colors hover:border-brand-primary hover:text-brand-primary"
                >
                  Home
                </Link>
                {IS_BLOG_LIVE ? (
                  <Link
                    href="/blog"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center justify-center rounded-xl border border-border-subtle bg-white px-3 text-sm font-semibold text-text-main transition-colors hover:border-brand-primary hover:text-brand-primary"
                  >
                    Blog &amp; Guides
                  </Link>
                ) : null}
              </div>

              {mobileSections.map((section) => {
                const expanded = mobileOpenSection === section.id;
                return (
                  <div
                    key={section.id}
                    className="overflow-hidden rounded-xl border border-border-subtle bg-white"
                  >
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() =>
                        setMobileOpenSection((prev) =>
                          prev === section.id ? null : section.id,
                        )
                      }
                      className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 px-3.5 text-left text-sm font-semibold text-text-main transition-colors hover:bg-[#F3F1FF]"
                    >
                      <span>{section.label}</span>
                      <span className="inline-flex items-center gap-2">
                        <span className="rounded-full bg-bg-subtle px-2 py-0.5 text-[11px] font-semibold text-text-secondary tabular-nums">
                          {section.tools.length}
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-text-secondary transition-transform duration-150",
                            expanded && "rotate-180 text-brand-primary",
                          )}
                          aria-hidden="true"
                        />
                      </span>
                    </button>

                    {expanded ? (
                      <ul className="divide-y divide-border-subtle border-t border-border-subtle">
                        {section.tools.map((tool) => (
                          <li key={tool.id}>
                            <Link
                              href={tool.url}
                              onClick={() => setMobileMenuOpen(false)}
                              className={cn(
                                "flex min-h-11 items-center px-4 text-sm font-medium transition-colors hover:bg-[#F3F1FF] hover:text-brand-primary",
                                pathname === tool.url
                                  ? "bg-[#F3F1FF] font-semibold text-brand-primary"
                                  : "text-text-main",
                              )}
                            >
                              {tool.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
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
