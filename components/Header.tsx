"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Gamepad2,
  Heart,
  Home,
  Info,
  LayoutGrid,
  Mail,
  Menu,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  getLiveToolsBySection,
  IS_BLOG_LIVE,
} from "@/lib/constants/tools";
import { cn } from "@/lib/utils/cn";
import {
  FAVORITES_CHANGED_EVENT,
  FAVORITES_STORAGE_KEY,
  parseStoredFavoriteIds,
} from "@/lib/utils/favorites";
import { safeGetStorageItem } from "@/lib/utils/storage";
import { TEXT_STYLE_COUNT } from "@/lib/site-config";
import type { ToolRegistryEntry } from "@/types/generator";

const FavoritesDrawer = dynamic(
  () =>
    import("@/components/FavoritesDrawer").then(
      (mod) => mod.FavoritesDrawer,
    ),
  { ssr: false },
);

const HeaderSearchModal = dynamic(
  () =>
    import("@/components/HeaderSearchModal").then(
      (mod) => mod.HeaderSearchModal,
    ),
  { ssr: false },
);

interface ToolMenuGroup {
  id: string;
  label: string;
  subtitle: string;
  icon: ComponentType<{ className?: string }>;
  tools: ToolRegistryEntry[];
}

/**
 * Clean, balanced 3-zone sticky Header for LingoJam.online.
 * - Left: LingoJam brand wordmark.
 * - Center (>= 1024px): Home, Tools (interactive 2-pane tabbed mega-menu), Blog, About, Contact.
 * - Right: Compact Search pill (Ctrl K), Theme icon control, Mobile Drawer (< 1024px).
 */
export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [activeToolGroupId, setActiveToolGroupId] =
    useState<string>("fancy-text");
  const [mobileOpenGroup, setMobileOpenGroup] = useState<string | null>(
    "fancy-text",
  );

  const mobileMenuId = useId();
  const toolsMenuId = useId();
  const headerRef = useRef<HTMLElement | null>(null);
  const searchTriggerRef = useRef<HTMLElement | null>(null);
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);
  const favoritesButtonRef = useRef<HTMLButtonElement | null>(null);
  const pathname = usePathname();

  // Favorites badge count: initial localStorage read (try/catch-safe),
  // same-tab changes via the favorites-changed event (card hearts, drawer),
  // cross-tab via the storage event. Parsing here is registry-free; the
  // drawer itself lists registry-validated styles.
  useEffect(() => {
    const readCount = () =>
      setFavoritesCount(
        parseStoredFavoriteIds(safeGetStorageItem(FAVORITES_STORAGE_KEY))
          .length,
      );
    readCount();
    const handleChanged = (event: Event) => {
      const ids = (event as CustomEvent<readonly string[]>).detail;
      if (Array.isArray(ids)) {
        setFavoritesCount(ids.length);
      } else {
        readCount();
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === FAVORITES_STORAGE_KEY || event.key === null) {
        readCount();
      }
    };
    window.addEventListener(FAVORITES_CHANGED_EVENT, handleChanged);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(FAVORITES_CHANGED_EVENT, handleChanged);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);


  const fontTools = getLiveToolsBySection("font-generator");
  const textTools = getLiveToolsBySection("text-styles");
  const socialTools = getLiveToolsBySection("social-media");
  const gamingTools = getLiveToolsBySection("gaming-names");
  const translatorTools = getLiveToolsBySection("text-translators");

  const toolGroups: ToolMenuGroup[] = [
    {
      id: "fancy-text",
      label: "Fancy Text Tools",
      subtitle: "Stylish Unicode alphabets, bold, cursive & gothic fonts",
      icon: Sparkles,
      tools: fontTools,
    },
    {
      id: "social-media",
      label: "Social Media Tools",
      subtitle: "Bio & post fonts built for Instagram, TikTok, Discord & X",
      icon: Share2,
      tools: socialTools,
    },
    {
      id: "gaming-text",
      label: "Gaming Text Tools",
      subtitle: "Stylish player names, clan tags & decorated handles",
      icon: Gamepad2,
      tools: gamingTools,
    },
    {
      id: "text-converters",
      label: "Text Converters",
      subtitle: "Morse, Binary, Pig Latin & text repeater utilities",
      icon: RefreshCw,
      tools: translatorTools,
    },
    {
      id: "more-tools",
      label: "More Text Styles",
      subtitle: "Zalgo & Glitch, Vaporwave, Mirror, Symbols & frames",
      icon: LayoutGrid,
      tools: textTools,
    },
  ].filter((group) => group.tools.length > 0);

  const currentToolGroup = toolGroups.find((group) =>
    group.tools.some((tool) => tool.url === pathname),
  );
  const isAnyToolActive = Boolean(currentToolGroup);
  const isBlogActive = pathname === "/blog" || pathname.startsWith("/blog/");

  const selectedToolGroup =
    toolGroups.find((group) => group.id === activeToolGroupId) ?? toolGroups[0];

  // Close menus on Escape / outside click; open search with Ctrl/Cmd+K or
  // "/" (when not typing in a field). Focus returns to the trigger on close.
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      if (!el) return false;
      return (
        el.tagName === "INPUT" ||
        el.tagName === "TEXTAREA" ||
        el.tagName === "SELECT" ||
        el.isContentEditable
      );
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (toolsMenuOpen) setToolsMenuOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setToolsMenuOpen(false);
        setMobileMenuOpen(false);
        if (searchOpen) {
          handleCloseSearch();
        } else {
          const active = document.activeElement as HTMLElement | null;
          searchTriggerRef.current =
            active && active !== document.body
              ? active
              : searchButtonRef.current;
          setSearchOpen(true);
        }
      } else if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !searchOpen &&
        !isTypingTarget(event.target)
      ) {
        event.preventDefault();
        setToolsMenuOpen(false);
        setMobileMenuOpen(false);
        const active = document.activeElement as HTMLElement | null;
        searchTriggerRef.current =
          active && active !== document.body
            ? active
            : searchButtonRef.current;
        setSearchOpen(true);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        toolsMenuOpen &&
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setToolsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [mobileMenuOpen, toolsMenuOpen, searchOpen]);

  function handleToggleToolsMenu() {
    setToolsMenuOpen((prev) => {
      if (!prev && currentToolGroup) {
        setActiveToolGroupId(currentToolGroup.id);
      }
      return !prev;
    });
  }

  function handleOpenSearch(event?: { currentTarget: HTMLElement }) {
    searchTriggerRef.current =
      event?.currentTarget ?? searchButtonRef.current;
    setMobileMenuOpen(false);
    setToolsMenuOpen(false);
    setFavoritesOpen(false);
    setSearchOpen(true);
  }

  function handleOpenFavorites() {
    setMobileMenuOpen(false);
    setToolsMenuOpen(false);
    setFavoritesOpen(true);
  }

  function handleCloseFavorites() {
    setFavoritesOpen(false);
    requestAnimationFrame(() => {
      favoritesButtonRef.current?.focus({ preventScroll: true });
    });
  }

  function handleCloseSearch() {
    setSearchOpen(false);
    const trigger = searchTriggerRef.current;
    // Return focus to the element that opened search (Esc, close button,
    // backdrop, or Ctrl/Cmd+K toggle). rAF waits for the modal to unmount.
    requestAnimationFrame(() => {
      if (trigger && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      } else {
        searchButtonRef.current?.focus({ preventScroll: true });
      }
    });
  }


  const desktopNavLinkBase =
    "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-2 text-sm whitespace-nowrap transition-colors xl:px-3.5";

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-border-subtle bg-white/95 backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-3 min-[380px]:gap-3 min-[380px]:px-4 sm:px-6 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-4">
          {/* Left Zone: Brand */}
          <div className="flex shrink-0 items-center justify-self-start">
            <Link
              href="/"
              onClick={() => {
                setToolsMenuOpen(false);
                setMobileMenuOpen(false);
              }}
              className="inline-flex shrink-0 items-center rounded-lg transition-opacity hover:opacity-85"
            >
              <BrandLogo />
              <span className="sr-only"> — Home</span>
            </Link>
          </div>

          {/* Center Zone: Clean Single-Line Primary Navigation (>= 1024px) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 justify-self-center lg:flex xl:gap-1"
          >
            <Link
              href="/"
              data-nav-item="true"
              data-testid="nav-link-home"
              aria-current={pathname === "/" ? "page" : undefined}
              onClick={() => setToolsMenuOpen(false)}
              className={cn(
                desktopNavLinkBase,
                pathname === "/"
                  ? "bg-bg-subtle font-semibold text-brand-primary"
                  : "font-medium text-text-main hover:bg-bg-subtle/70 hover:text-brand-primary",
              )}
            >
              Home
            </Link>

            <button
              type="button"
              data-nav-item="true"
              data-testid="nav-dropdown-all-tools"
              aria-expanded={toolsMenuOpen}
              aria-haspopup="true"
              aria-controls={toolsMenuId}
              onClick={handleToggleToolsMenu}
              className={cn(
                desktopNavLinkBase,
                "cursor-pointer",
                toolsMenuOpen || isAnyToolActive
                  ? "bg-bg-subtle font-semibold text-brand-primary"
                  : "font-medium text-text-main hover:bg-bg-subtle/70 hover:text-brand-primary",
              )}
            >
              <span>Tools</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 transition-transform duration-150",
                  toolsMenuOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>

            {IS_BLOG_LIVE ? (
              <Link
                href="/blog"
                data-nav-item="true"
                data-testid="nav-link-blog"
                aria-current={isBlogActive ? "page" : undefined}
                onClick={() => setToolsMenuOpen(false)}
                className={cn(
                  desktopNavLinkBase,
                  isBlogActive
                    ? "bg-bg-subtle font-semibold text-brand-primary"
                    : "font-medium text-text-main hover:bg-bg-subtle/70 hover:text-brand-primary",
                )}
              >
                Blog
              </Link>
            ) : null}

            <Link
              href="/about"
              data-nav-item="true"
              data-testid="nav-link-about"
              aria-current={pathname === "/about" ? "page" : undefined}
              onClick={() => setToolsMenuOpen(false)}
              className={cn(
                desktopNavLinkBase,
                pathname === "/about"
                  ? "bg-bg-subtle font-semibold text-brand-primary"
                  : "font-medium text-text-main hover:bg-bg-subtle/70 hover:text-brand-primary",
              )}
            >
              About
            </Link>

            <Link
              href="/contact"
              data-nav-item="true"
              data-testid="nav-link-contact"
              aria-current={pathname === "/contact" ? "page" : undefined}
              onClick={() => setToolsMenuOpen(false)}
              className={cn(
                desktopNavLinkBase,
                pathname === "/contact"
                  ? "bg-bg-subtle font-semibold text-brand-primary"
                  : "font-medium text-text-main hover:bg-bg-subtle/70 hover:text-brand-primary",
              )}
            >
              Contact
            </Link>
          </nav>

          {/* Right Zone: Search Pill, Subtle Utility Icons, Single Primary CTA & Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-1 justify-self-end sm:gap-1.5">
            <button
              ref={searchButtonRef}
              type="button"
              onClick={handleOpenSearch}
              aria-label="Search tools and styles (Ctrl+K or /)"
              aria-keyshortcuts="Control+k Meta+k /"
              data-testid="header-search-button"
              className={cn(
                "group h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary min-[380px]:h-11 min-[380px]:w-11 sm:h-9 sm:w-auto sm:gap-2 sm:border sm:border-border-subtle sm:bg-bg-subtle/45 sm:px-3 sm:hover:border-brand-primary/35 sm:hover:bg-bg-subtle",
                mobileMenuOpen ? "hidden lg:inline-flex" : "inline-flex",
              )}
            >
              <Search
                className="h-[18px] w-[18px] shrink-0 sm:h-4 sm:w-4"
                aria-hidden="true"
              />
              <span className="hidden text-xs font-medium text-text-secondary transition-colors group-hover:text-brand-primary sm:inline">
                Search tools
              </span>
              <kbd className="hidden rounded-md border border-border-subtle bg-bg-card px-1.5 py-0.5 font-sans text-[10px] font-semibold tracking-tight text-text-secondary xl:inline-flex">
                Ctrl K
              </kbd>
            </button>

            <span
              aria-hidden="true"
              className="mx-0.5 hidden h-5 w-px bg-border-subtle lg:block"
            />

            <button
              ref={favoritesButtonRef}
              type="button"
              onClick={handleOpenFavorites}
              aria-label={
                favoritesCount > 0
                  ? `Favorites, ${favoritesCount} saved`
                  : "Favorites"
              }
              aria-haspopup="dialog"
              aria-expanded={favoritesOpen}
              data-testid="header-favorites-button"
              className="relative inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary min-[380px]:h-11 min-[380px]:w-11 lg:h-9 lg:w-9"
            >
              <Heart
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  favoritesCount > 0 && "fill-current text-brand-primary",
                )}
                aria-hidden="true"
              />
              {favoritesCount > 0 ? (
                <span
                  data-testid="header-favorites-count"
                  className="absolute top-0.5 right-0.5 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[#800F3A] px-1 text-[10px] leading-none font-bold text-white tabular-nums"
                >
                  {favoritesCount}
                </span>
              ) : null}
            </button>

            <ThemeToggle />

            <button
              type="button"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-bg-card text-text-main transition-colors hover:bg-bg-subtle hover:text-brand-primary min-[380px]:h-11 min-[380px]:w-11 lg:hidden"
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

        {/* Desktop Interactive 2-Pane Tabbed Mega-Menu (>= 1024px) */}
        {toolsMenuOpen && selectedToolGroup ? (
          <div
            id={toolsMenuId}
            data-testid="nav-menu-all-tools"
            className="absolute inset-x-0 top-full z-50 hidden lg:block"
          >
            <div className="mx-auto max-w-[1200px] px-6 pt-2.5">
              <div className="mega-menu-enter mx-auto max-w-[880px] overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-[0_24px_56px_-18px_rgba(36,18,29,0.22)]">
                <div className="grid grid-cols-[232px_minmax(0,1fr)]">
                  {/* Left Category Switcher Rail */}
                  <div
                    role="tablist"
                    aria-label="Tool categories"
                    aria-orientation="vertical"
                    className="border-r border-border-subtle bg-[#FFF8FB] p-3"
                  >
                    <p className="px-2.5 pb-2 text-[11px] font-bold tracking-[0.08em] text-text-secondary uppercase">
                      Categories
                    </p>
                    <div className="space-y-1">
                      {toolGroups.map((group) => {
                        const GroupIcon = group.icon;
                        const isSelected = selectedToolGroup.id === group.id;
                        const containsCurrent = group.tools.some(
                          (tool) => tool.url === pathname,
                        );
                        return (
                          <button
                            key={group.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            data-testid={`nav-tools-tab-${group.id}`}
                            onClick={() => setActiveToolGroupId(group.id)}
                            onMouseEnter={() => setActiveToolGroupId(group.id)}
                            onFocus={() => setActiveToolGroupId(group.id)}
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2.5 text-left text-[13px] transition-all",
                              isSelected
                                ? "bg-bg-card font-semibold text-brand-primary shadow-xs ring-1 ring-border-subtle"
                                : "font-medium text-text-main hover:bg-bg-subtle/70 hover:text-brand-primary",
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                                  isSelected
                                    ? "bg-bg-subtle text-brand-primary"
                                    : "bg-bg-card text-text-secondary",
                                )}
                              >
                                <GroupIcon className="h-3.5 w-3.5" />
                              </span>
                              <span className="truncate">{group.label}</span>
                            </span>
                            <span
                              className={cn(
                                "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                                isSelected || containsCurrent
                                  ? "bg-bg-subtle text-brand-primary"
                                  : "text-text-secondary",
                              )}
                            >
                              {group.tools.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Active Category Tools Grid */}
                  <div
                    role="tabpanel"
                    aria-label={selectedToolGroup.label}
                    className="flex flex-col justify-between bg-bg-card"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-3.5">
                        <div className="min-w-0">
                          <p className="font-heading text-sm font-bold text-text-main">
                            {selectedToolGroup.label}
                          </p>
                          <p className="truncate text-xs text-text-secondary">
                            {selectedToolGroup.subtitle}
                          </p>
                        </div>
                        <Link
                          href="/tools"
                          onClick={() => setToolsMenuOpen(false)}
                          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-primary transition-opacity hover:opacity-80"
                        >
                          <span>All categories</span>
                          <ChevronRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>

                      <ul className="grid grid-cols-2 gap-1.5 p-4">
                        {selectedToolGroup.tools.map((tool) => {
                          const isCurrent = pathname === tool.url;
                          return (
                            <li key={tool.id}>
                              <Link
                                href={tool.url}
                                onClick={() => setToolsMenuOpen(false)}
                                className={cn(
                                  "group flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 transition-colors",
                                  isCurrent
                                    ? "bg-bg-subtle ring-1 ring-brand-primary/20"
                                    : "hover:bg-bg-subtle/75",
                                )}
                              >
                                <span className="min-w-0">
                                  <span
                                    className={cn(
                                      "flex items-center gap-1.5 truncate text-[13px] leading-snug font-semibold",
                                      isCurrent
                                        ? "text-brand-primary"
                                        : "text-text-main group-hover:text-brand-primary",
                                    )}
                                  >
                                    <span className="truncate">
                                      {tool.name}
                                    </span>
                                  </span>
                                  <span className="mt-0.5 block truncate text-[11.5px] text-text-secondary">
                                    {tool.shortDescription}
                                  </span>
                                </span>
                                <ChevronRight
                                  className={cn(
                                    "h-3.5 w-3.5 shrink-0 transition-transform duration-150",
                                    isCurrent
                                      ? "text-brand-primary"
                                      : "text-text-secondary/60 group-hover:translate-x-0.5 group-hover:text-brand-primary",
                                  )}
                                  aria-hidden="true"
                                />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {/* Mega-Menu Quick Footer Bar */}
                    <div className="flex items-center justify-between gap-3 border-t border-border-subtle bg-[#FFF8FB] px-5 py-3">
                      <Link
                        href="/fancy-text-generator"
                        onClick={() => setToolsMenuOpen(false)}
                        className="group inline-flex items-center gap-2 text-xs font-semibold text-brand-primary"
                      >
                        <Sparkles
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>All-in-One Fancy Text Studio ({TEXT_STYLE_COUNT} styles)</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>

                      <button
                        type="button"
                        onClick={handleOpenSearch}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-2.5 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:border-brand-primary/35 hover:text-brand-primary"
                      >
                        <Search className="h-3 w-3" aria-hidden="true" />
                        <span>Search tools</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Responsive Navigation Drawer below 1024px */}
        {mobileMenuOpen ? (
          <nav
            id={mobileMenuId}
            aria-label="Mobile navigation"
            className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border-subtle bg-bg-card px-4 py-4 shadow-xl lg:hidden"
          >
              <div className="mx-auto max-w-[1200px] space-y-4">
                {/* Mobile Quick Search Bar */}
                <button
                  type="button"
                  onClick={handleOpenSearch}
                  className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-border-subtle bg-bg-subtle/45 px-3.5 text-left text-sm text-text-secondary transition-colors hover:border-brand-primary/35 hover:text-brand-primary"
                >
                  <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Search tools</span>
                </button>

                {/* Primary Pages 2x2 Grid */}
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/"
                    aria-current={pathname === "/" ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors",
                      pathname === "/"
                        ? "border-brand-primary/30 bg-bg-subtle text-brand-primary"
                        : "border-border-subtle bg-bg-card text-text-main hover:bg-bg-subtle/70 hover:text-brand-primary",
                    )}
                  >
                    <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Home</span>
                  </Link>

                  {IS_BLOG_LIVE ? (
                    <Link
                      href="/blog"
                      aria-current={isBlogActive ? "page" : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex min-h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors",
                        isBlogActive
                          ? "border-brand-primary/30 bg-bg-subtle text-brand-primary"
                          : "border-border-subtle bg-bg-card text-text-main hover:bg-bg-subtle/70 hover:text-brand-primary",
                      )}
                    >
                      <BookOpen
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Blog</span>
                    </Link>
                  ) : null}

                  <Link
                    href="/about"
                    aria-current={pathname === "/about" ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors",
                      pathname === "/about"
                        ? "border-brand-primary/30 bg-bg-subtle text-brand-primary"
                        : "border-border-subtle bg-bg-card text-text-main hover:bg-bg-subtle/70 hover:text-brand-primary",
                    )}
                  >
                    <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>About</span>
                  </Link>

                  <Link
                    href="/contact"
                    aria-current={pathname === "/contact" ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors",
                      pathname === "/contact"
                        ? "border-brand-primary/30 bg-bg-subtle text-brand-primary"
                        : "border-border-subtle bg-bg-card text-text-main hover:bg-bg-subtle/70 hover:text-brand-primary",
                    )}
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Contact</span>
                  </Link>
                </div>

                {/* Categorized Tools Accordions */}
                <div className="space-y-2">
                  <p className="px-1 text-[11px] font-bold tracking-[0.08em] text-text-secondary uppercase">
                    Tool Categories
                  </p>
                  {toolGroups.map((group) => {
                    const GroupIcon = group.icon;
                    const expanded = mobileOpenGroup === group.id;
                    return (
                      <div
                        key={group.id}
                        className="overflow-hidden rounded-xl border border-border-subtle bg-bg-card"
                      >
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() =>
                            setMobileOpenGroup((prev) =>
                              prev === group.id ? null : group.id,
                            )
                          }
                          className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 px-3.5 text-left text-sm font-semibold text-text-main transition-colors hover:bg-bg-subtle/70"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-bg-subtle text-brand-primary"
                            >
                              <GroupIcon className="h-3.5 w-3.5" />
                            </span>
                            <span className="truncate">{group.label}</span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-2">
                            <span className="rounded-full bg-bg-subtle px-2 py-0.5 text-[11px] font-semibold text-brand-primary tabular-nums">
                              {group.tools.length}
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
                            {group.tools.map((tool) => (
                              <li key={tool.id}>
                                <Link
                                  href={tool.url}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className={cn(
                                    "flex min-h-11 items-center justify-between gap-2 px-4 text-sm font-medium transition-colors hover:bg-bg-subtle/70 hover:text-brand-primary",
                                    pathname === tool.url
                                      ? "bg-bg-subtle font-semibold text-brand-primary"
                                      : "text-text-main",
                                  )}
                                >
                                  <span>{tool.name}</span>
                                  <ChevronRight
                                    className="h-3.5 w-3.5 shrink-0 text-text-secondary"
                                    aria-hidden="true"
                                  />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                {/* Single Primary CTA */}
                <Link
                  href="/#popular-tools"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[#800F3A] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#52001F]"
                >
                  <span>Explore Tools</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </nav>
        ) : null}
      </header>

      {mobileMenuOpen ? (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 top-16 z-30 bg-[#24121D]/25 backdrop-blur-[2px] lg:hidden"
        />
      ) : null}

      {searchOpen ? (
        <HeaderSearchModal open={searchOpen} onClose={handleCloseSearch} />
      ) : null}

      {favoritesOpen ? (
        <FavoritesDrawer open={favoritesOpen} onClose={handleCloseFavorites} />
      ) : null}
    </>
  );
}
