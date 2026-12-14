"use client";

import { useEffect, useId, useRef, useState, type ComponentType } from "react";
import {
  Bold,
  Check,
  ChevronDown,
  Circle,
  Crown,
  Flame,
  Frame,
  Gamepad2,
  Heart,
  LayoutGrid,
  PenTool,
  Sparkles,
  Type,
  Wand2,
  Zap,
} from "lucide-react";
import { GENERATOR_CATEGORY_TABS } from "@/lib/constants/categories";
import { cn } from "@/lib/utils/cn";
import type { StyleCategoryId } from "@/types/style";

export type GeneratorCategoryFilterId = StyleCategoryId | "favorites";

interface CategoryNavProps {
  activeCategory: GeneratorCategoryFilterId;
  categoryCounts: Readonly<Record<string, number>>;
  favoriteCount: number;
  onSelectCategory: (categoryId: GeneratorCategoryFilterId) => void;
}

interface OrderedCategoryItem {
  id: GeneratorCategoryFilterId;
  label: string;
  group: "primary" | "family";
  icon: ComponentType<{ className?: string }>;
}

const CATEGORY_ICONS: Record<
  GeneratorCategoryFilterId,
  ComponentType<{ className?: string }>
> = {
  all: LayoutGrid,
  popular: Flame,
  favorites: Heart,
  "bold-italic": Bold,
  "cursive-script": PenTool,
  "gothic-medieval": Crown,
  "bubble-circle": Circle,
  "small-text": Type,
  aesthetic: Sparkles,
  decorative: Wand2,
  "symbols-borders": Frame,
  "glitch-zalgo": Zap,
  "gaming-names": Gamepad2,
};

/**
 * Builds the exact 12 organized categories in display order:
 * All Styles, Popular, Favorites, followed by the 9 curated style families.
 */
function buildOrderedCategories(): OrderedCategoryItem[] {
  const items: OrderedCategoryItem[] = [];

  for (const cat of GENERATOR_CATEGORY_TABS) {
    const isPrimary = cat.id === "all" || cat.id === "popular";
    items.push({
      id: cat.id,
      label: cat.label,
      group: isPrimary ? "primary" : "family",
      icon: CATEGORY_ICONS[cat.id] ?? Sparkles,
    });

    if (cat.id === "popular") {
      items.push({
        id: "favorites",
        label: "Favorites",
        group: "primary",
        icon: Heart,
      });
    }
  }

  return items;
}

const ORDERED_CATEGORIES = buildOrderedCategories();
const PRIMARY_CATEGORIES = ORDERED_CATEGORIES.filter(
  (item) => item.group === "primary",
);
const FAMILY_CATEGORIES = ORDERED_CATEGORIES.filter(
  (item) => item.group === "family",
);

function getCategoryItemCount(
  id: GeneratorCategoryFilterId,
  categoryCounts: Readonly<Record<string, number>>,
  favoriteCount: number,
): number {
  return id === "favorites" ? favoriteCount : (categoryCounts[id] ?? 0);
}

/**
 * Desktop Left Vertical Category Sidebar (>= 1024px / lg:block).
 * - Fixed non-scrolling header + independently scrollable category list.
 * - Clean Lucide icons, readable typography, dynamic counts, subtle hover effects,
 *   and rich purple-indigo active highlight.
 */
export function DesktopCategorySidebar({
  activeCategory,
  categoryCounts,
  favoriteCount,
  onSelectCategory,
}: CategoryNavProps) {
  function renderCategoryItem(item: OrderedCategoryItem) {
    const isSelected = activeCategory === item.id;
    const count = getCategoryItemCount(item.id, categoryCounts, favoriteCount);
    const Icon = item.icon;
    const isFavorites = item.id === "favorites";

    return (
      <li key={item.id}>
        <button
          type="button"
          onClick={() => onSelectCategory(item.id)}
          aria-pressed={isSelected}
          aria-current={isSelected ? "true" : undefined}
          data-testid={`sidebar-category-${item.id}`}
          className={cn(
            "group flex min-h-10 w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] transition-all duration-150",
            isSelected
              ? "bg-gradient-to-r from-[#4F46E5] to-[#6D4AFF] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(79,70,229,0.65)]"
              : "font-medium text-text-main hover:translate-x-[1px] hover:bg-[#F3F1FF] hover:text-brand-primary",
          )}
        >
          <span className="inline-flex min-w-0 items-center gap-2.5">
            <Icon
              className={cn(
                "h-4 w-4 shrink-0 transition-colors",
                isSelected
                  ? isFavorites
                    ? "fill-current text-white"
                    : "text-white"
                  : isFavorites && favoriteCount > 0
                    ? "fill-brand-primary text-brand-primary"
                    : "text-text-secondary group-hover:text-brand-primary",
              )}
              aria-hidden="true"
            />
            <span className="truncate">{item.label}</span>
          </span>
          <span
            data-testid={`sidebar-count-${item.id}`}
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-colors",
              isSelected
                ? "bg-white/20 text-white"
                : "bg-bg-subtle text-text-secondary group-hover:bg-white/80 group-hover:text-brand-primary",
            )}
          >
            {count}
          </span>
        </button>
      </li>
    );
  }

  return (
    <aside
      aria-label="Font style categories"
      data-testid="category-sidebar"
      className="hidden w-[232px] shrink-0 lg:block"
    >
      <div className="results-list-surface sticky top-[152px] flex max-h-[calc(100vh-10.75rem)] flex-col overflow-hidden rounded-2xl border border-[#E6E4EE] bg-white">
        {/* Non-scrolling sidebar header */}
        <div className="flex shrink-0 items-center justify-between border-b border-border-subtle px-4 py-3">
          <h2 className="font-heading text-xs font-bold tracking-[0.07em] text-text-secondary uppercase">
            Categories
          </h2>
          <span className="rounded-full bg-[#F3F1FF] px-2 py-0.5 text-[11px] font-bold text-brand-primary tabular-nums">
            {ORDERED_CATEGORIES.length}
          </span>
        </div>

        {/* Independently scrollable vertical category list */}
        <nav
          aria-label="Browse font categories"
          data-testid="category-sidebar-scroll"
          className="sidebar-scroll flex-1 overflow-y-auto overscroll-contain p-2.5"
        >
          <ul className="space-y-1">
            {PRIMARY_CATEGORIES.map(renderCategoryItem)}
          </ul>

          <div className="mt-3 mb-2 border-t border-border-subtle px-2.5 pt-3">
            <span className="text-[10px] font-bold tracking-[0.09em] text-text-secondary/80 uppercase">
              Style Families
            </span>
          </div>

          <ul className="space-y-1">
            {FAMILY_CATEGORIES.map(renderCategoryItem)}
          </ul>
        </nav>
      </div>
    </aside>
  );
}

/**
 * Mobile & Tablet Compact Category Selector Dropdown (< 1024px / lg:hidden).
 * Replaces horizontal category tabs with a clean, touch-friendly dropdown
 * selector that keeps the font results area spacious and overflow-free.
 */
export function MobileCategorySelector({
  activeCategory,
  categoryCounts,
  favoriteCount,
  onSelectCategory,
}: CategoryNavProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxId = useId();

  const activeItem =
    ORDERED_CATEGORIES.find((item) => item.id === activeCategory) ??
    ORDERED_CATEGORIES[0]!;
  const ActiveIcon = activeItem.icon;
  const activeCount = getCategoryItemCount(
    activeItem.id,
    categoryCounts,
    favoriteCount,
  );

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleToggle() {
    setOpen((prev) => {
      const next = !prev;
      if (next && containerRef.current && typeof window !== "undefined") {
        const rect = containerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        if (spaceBelow < 340) {
          containerRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }
      return next;
    });
  }

  function handleSelect(id: GeneratorCategoryFilterId) {
    onSelectCategory(id);
    setOpen(false);
  }

  function renderOption(item: OrderedCategoryItem) {
    const isSelected = activeCategory === item.id;
    const isFavorites = item.id === "favorites";
    const count = getCategoryItemCount(item.id, categoryCounts, favoriteCount);
    const Icon = item.icon;

    return (
      <li key={item.id} role="presentation">
        <button
          type="button"
          role="option"
          aria-selected={isSelected}
          data-testid={`mobile-category-${item.id}`}
          onClick={() => handleSelect(item.id)}
          className={cn(
            "flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors",
            isSelected
              ? "bg-gradient-to-r from-[#4F46E5] to-[#6D4AFF] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(79,70,229,0.55)]"
              : "font-medium text-text-main hover:bg-[#F3F1FF] hover:text-brand-primary",
          )}
        >
          <span className="inline-flex min-w-0 items-center gap-2.5">
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                isSelected
                  ? isFavorites
                    ? "fill-current text-white"
                    : "text-white"
                  : isFavorites && favoriteCount > 0
                    ? "fill-brand-primary text-brand-primary"
                    : "text-text-secondary",
              )}
              aria-hidden="true"
            />
            <span className="truncate">{item.label}</span>
          </span>

          <span className="inline-flex shrink-0 items-center gap-2">
            <span
              data-testid={`mobile-count-${item.id}`}
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                isSelected
                  ? "bg-white/20 text-white"
                  : "bg-bg-subtle text-text-secondary",
              )}
            >
              {count}
            </span>
            {isSelected ? (
              <Check className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
            ) : null}
          </span>
        </button>
      </li>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="mobile-category-selector"
      className="relative min-w-0 scroll-mt-36 lg:hidden"
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={`Category: ${activeItem.label} (${activeCount} styles)`}
        data-testid="mobile-category-trigger"
        onClick={handleToggle}
        className={cn(
          "results-list-surface flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border bg-white px-3.5 py-2.5 text-left transition-all duration-150",
          open
            ? "border-brand-primary/60 ring-4 ring-brand-primary/10"
            : "border-[#E6E4EE] hover:border-brand-primary/45",
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#6D4AFF] text-white shadow-2xs"
          >
            <ActiveIcon
              className={cn(
                "h-4 w-4",
                activeItem.id === "favorites" ? "fill-current" : "",
              )}
            />
          </span>

          <span className="min-w-0">
            <span className="block text-[10px] font-bold tracking-[0.08em] text-text-secondary uppercase">
              Category
            </span>
            <span className="flex items-center gap-2">
              <span
                data-testid="mobile-active-category-label"
                className="truncate font-heading text-sm font-bold text-text-main"
              >
                {activeItem.label}
              </span>
              <span
                data-testid="mobile-active-category-count"
                className="shrink-0 rounded-full bg-[#F3F1FF] px-2 py-0.5 text-[11px] font-bold text-brand-primary tabular-nums"
              >
                {activeCount}
              </span>
            </span>
          </span>
        </span>

        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-text-secondary">
          <span className="hidden min-[380px]:inline">Browse</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-brand-primary transition-transform duration-150",
              open && "rotate-180",
            )}
            aria-hidden="true"
          />
        </span>
      </button>

      {open ? (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Select font style category"
          data-testid="mobile-category-dropdown"
          className="sidebar-scroll absolute inset-x-0 top-full z-40 mt-2 max-h-[min(65vh,440px)] overflow-y-auto overscroll-contain rounded-2xl border border-[#E6E4EE] bg-white p-2 shadow-[0_20px_48px_-14px_rgba(15,15,20,0.24)]"
        >
          <ul role="presentation" className="space-y-1">
            {PRIMARY_CATEGORIES.map(renderOption)}
          </ul>

          <div
            role="presentation"
            className="mt-2.5 mb-1.5 border-t border-border-subtle px-2.5 pt-2.5"
          >
            <span className="text-[10px] font-bold tracking-[0.09em] text-text-secondary/80 uppercase">
              Style Families
            </span>
          </div>

          <ul role="presentation" className="space-y-1">
            {FAMILY_CATEGORIES.map(renderOption)}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
