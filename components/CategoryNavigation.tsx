"use client";

import type { ComponentType } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bold,
  Circle,
  Code2,
  Crown,
  Feather,
  Flame,
  Ghost,
  Hash,
  Heart,
  Italic,
  LayoutGrid,
  PenTool,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  Type,
  Wand2,
  Waves,
  X,
  Zap,
} from "lucide-react";
import { STYLE_CATEGORIES } from "@/lib/constants/categories";
import { cn } from "@/lib/utils/cn";
import type { StyleCategoryId } from "@/types/style";

export type ActiveFilterId = StyleCategoryId | "favorites";

interface CategoryNavItem {
  id: ActiveFilterId;
  label: string;
  count: number;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const CATEGORY_ICONS: Record<
  ActiveFilterId,
  ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  all: LayoutGrid,
  popular: Flame,
  favorites: Heart,
  bold: Bold,
  italic: Italic,
  cursive: PenTool,
  script: Feather,
  gothic: Crown,
  blackletter: Shield,
  bubble: Circle,
  "small-text": Type,
  superscript: ArrowUpRight,
  subscript: ArrowDownRight,
  "double-struck": Hash,
  monospace: Code2,
  vaporwave: Waves,
  glitch: Zap,
  zalgo: Ghost,
  special: Wand2,
  decorative: Sparkles,
  symbols: Star,
};

function buildCategoryItems(
  counts: Record<StyleCategoryId, number>,
  favoriteCount: number,
): CategoryNavItem[] {
  const items: CategoryNavItem[] = [];

  for (const cat of STYLE_CATEGORIES) {
    items.push({
      id: cat.id,
      label: cat.label,
      count: counts[cat.id] ?? 0,
      icon: CATEGORY_ICONS[cat.id],
    });

    if (cat.id === "popular") {
      items.push({
        id: "favorites",
        label: "Favorites",
        count: favoriteCount,
        icon: CATEGORY_ICONS.favorites,
      });
    }
  }

  return items;
}

interface CategorySidebarProps {
  activeCategory: ActiveFilterId;
  counts: Record<StyleCategoryId, number>;
  favoriteCount: number;
  onSelectCategory: (categoryId: ActiveFilterId) => void;
}

/**
 * PRD v1.7 Section 3.2 — Desktop Sticky Left Sidebar (~248px) "Browse categories".
 * Displays all 20 registry categories + Favorites with icon, name, and real count.
 */
export function CategorySidebar({
  activeCategory,
  counts,
  favoriteCount,
  onSelectCategory,
}: CategorySidebarProps) {
  const items = buildCategoryItems(counts, favoriteCount);

  return (
    <aside
      aria-label="Browse categories"
      data-testid="category-sidebar"
      className="hidden lg:sticky lg:top-[8.75rem] lg:block lg:w-[248px] lg:shrink-0"
    >
      <div className="results-list-surface max-h-[calc(100vh-10rem)] overflow-y-auto rounded-[18px] bg-white p-3 ring-1 ring-[#0F0F14]/[0.07]">
        <p className="px-2.5 pt-1 pb-2.5 text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
          Browse categories
        </p>

        <ul className="space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            const isSelected = item.id === activeCategory;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(item.id)}
                  aria-pressed={isSelected}
                  data-testid={`sidebar-category-${item.id}`}
                  className={cn(
                    "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-sm font-medium transition-colors",
                    isSelected
                      ? "bg-brand-primary text-white"
                      : "text-text-main hover:bg-[#F3F1FF] hover:text-brand-primary",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isSelected ? "text-white" : "text-text-secondary",
                      )}
                      aria-hidden={true}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  <span
                    data-testid={`sidebar-count-${item.id}`}
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-xs tabular-nums",
                      isSelected
                        ? "bg-black/20 text-white"
                        : "bg-bg-subtle text-text-secondary",
                    )}
                  >
                    {item.count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}

/**
 * PRD v1.7 Section 3.2 — Mobile & Tablet Category Bar (< 1024px).
 * Combines a collapsible Category Drawer button with a horizontally scrollable
 * chip strip (hidden scrollbar + fade edges, zero page overflow at 320px+).
 */
export function MobileCategoryChips({
  activeCategory,
  counts,
  favoriteCount,
  onSelectCategory,
}: CategorySidebarProps) {
  const items = buildCategoryItems(counts, favoriteCount);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [fadeState, setFadeState] = useState<{ left: boolean; right: boolean }>(
    { left: false, right: false },
  );

  const updateFades = useCallback(() => {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    const maxScroll = el.scrollWidth - el.clientWidth;
    const left = el.scrollLeft > 4;
    const right = maxScroll > 4 && el.scrollLeft < maxScroll - 4;
    setFadeState((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right },
    );
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof window === "undefined") {
      return;
    }

    const desktopMedia = window.matchMedia("(min-width: 1024px)");
    let resizeObserver: ResizeObserver | null = null;

    const attach = () => {
      if (desktopMedia.matches) {
        return;
      }
      el.addEventListener("scroll", updateFades, { passive: true });
      if (!resizeObserver && typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(updateFades);
        resizeObserver.observe(el);
      }
    };

    const detach = () => {
      el.removeEventListener("scroll", updateFades);
      resizeObserver?.disconnect();
      resizeObserver = null;
    };

    const handleMediaChange = () => {
      if (desktopMedia.matches) {
        detach();
      } else {
        attach();
      }
    };

    attach();
    desktopMedia.addEventListener("change", handleMediaChange);

    return () => {
      detach();
      desktopMedia.removeEventListener("change", handleMediaChange);
    };
  }, [updateFades]);

  useEffect(() => {
    if (!drawerOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const maskImage =
    fadeState.left && fadeState.right
      ? "linear-gradient(to right, transparent 0px, black 22px, black calc(100% - 22px), transparent 100%)"
      : fadeState.right
        ? "linear-gradient(to right, black calc(100% - 26px), transparent 100%)"
        : fadeState.left
          ? "linear-gradient(to right, transparent 0px, black 26px, black 100%)"
          : undefined;

  return (
    <div
      aria-label="Browse categories"
      data-testid="mobile-category-chips"
      className="min-w-0 space-y-2 lg:hidden"
    >
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-expanded={drawerOpen}
          data-testid="mobile-category-drawer-button"
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-white px-3.5 py-2 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary hover:bg-[#F3F1FF] hover:text-brand-primary"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Categories</span>
        </button>

        <div
          ref={scrollRef}
          style={
            maskImage ? { maskImage, WebkitMaskImage: maskImage } : undefined
          }
          className="tabs-scroll-hidden flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1"
        >
          {items.map((item) => {
            const isSelected = item.id === activeCategory;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCategory(item.id)}
                aria-pressed={isSelected}
                data-testid={`mobile-category-${item.id}`}
                className={cn(
                  "inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm",
                  isSelected
                    ? "bg-brand-primary text-white"
                    : "bg-white text-text-main ring-1 ring-[#0F0F14]/[0.08] hover:bg-[#F3F1FF] hover:text-brand-primary",
                )}
              >
                <span>{item.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] tabular-nums",
                    isSelected
                      ? "bg-black/20 text-white"
                      : "bg-bg-subtle text-text-secondary",
                  )}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Collapsible Mobile Category Drawer */}
      {drawerOpen ? (
        <div
          data-testid="mobile-category-drawer"
          className="results-list-surface rounded-2xl bg-white p-3.5 ring-1 ring-[#0F0F14]/[0.09]"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-xs font-semibold tracking-[0.08em] text-text-secondary uppercase">
              All Categories
            </p>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close categories drawer"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-text-secondary hover:bg-bg-subtle hover:text-text-main"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {items.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === activeCategory;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(item.id);
                    setDrawerOpen(false);
                  }}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex min-h-11 min-w-0 cursor-pointer items-center justify-between gap-1.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors",
                    isSelected
                      ? "bg-brand-primary text-white"
                      : "bg-[#FAFAF7] text-text-main hover:bg-[#F3F1FF] hover:text-brand-primary",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        isSelected ? "text-white" : "text-text-secondary",
                      )}
                      aria-hidden={true}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                      isSelected
                        ? "bg-black/20 text-white"
                        : "bg-white text-text-secondary",
                    )}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
