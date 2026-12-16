"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Gamepad2,
  LayoutGrid,
  RefreshCw,
  Share2,
  Star,
  X,
} from "lucide-react";
import { HomeCategoryCard } from "@/components/HomeCategoryCard";
import { toolsLabel } from "@/lib/utils/plural";

export interface CategoryToolLink {
  name: string;
  href: string;
  description: string;
}

export interface HomeCategoryGroup {
  id: string;
  label: string;
  iconKey: "star" | "share" | "gamepad" | "refresh" | "grid";
  tools: readonly CategoryToolLink[];
}

const ICON_MAP: Record<
  HomeCategoryGroup["iconKey"],
  ComponentType<{ className?: string }>
> = {
  star: Star,
  share: Share2,
  gamepad: Gamepad2,
  refresh: RefreshCw,
  grid: LayoutGrid,
};

interface HomeCategoriesSectionProps {
  categories: readonly HomeCategoryGroup[];
}

/**
 * Clean 5-card Explore Categories row for the minimal homepage.
 * Starts collapsed to keep the homepage airy and minimal; clicking any category
 * smoothly opens its clean directory of live tool links right underneath.
 */
export function HomeCategoriesSection({
  categories,
}: HomeCategoriesSectionProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const panelId = "home-category-tools-panel";

  const selectedCategory =
    categories.find((cat) => cat.id === selectedId) ?? null;

  // When a category opens, smooth-scroll its tool list into view (the panel
  // renders below the cards and can sit off-screen on mobile). Respect
  // prefers-reduced-motion.
  useEffect(() => {
    if (!selectedId || !panelRef.current) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    panelRef.current.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "nearest",
    });
  }, [selectedId]);

  return (
    <div className="space-y-5">
      {/* Flex-wrap + justify-center keeps the last row centered/balanced
          (5 cards: 2+2+1 mobile, 3+2 tablet, one row desktop) */}
      <div className="flex flex-wrap justify-center gap-3.5 lg:gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="min-w-0 basis-[calc(50%-0.4375rem)] sm:basis-[calc(33.333%-0.5834rem)] lg:basis-[calc(20%-0.8rem)]"
          >
          <HomeCategoryCard
            key={cat.id}
            label={cat.label}
            toolCount={cat.tools.length}
            icon={ICON_MAP[cat.iconKey]}
            isActive={selectedId === cat.id}
            onClick={() =>
              setSelectedId((prev) => (prev === cat.id ? null : cat.id))
            }
            testId={`home-category-${cat.id}`}
            controlsId={panelId}
          />
          </div>
        ))}
      </div>

      {selectedCategory ? (
        <div
          ref={panelRef}
          id={panelId}
          data-testid="home-category-tools-panel"
          className="rounded-2xl border border-[#F1DCE5] bg-white p-5 shadow-[0_12px_32px_-16px_rgba(128,15,58,0.16)] sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#F1DCE5] pb-3">
            <div className="flex items-center gap-2.5">
              <h3 className="font-heading text-base font-bold text-[#24121D]">
                {selectedCategory.label}
              </h3>
              <span className="rounded-full bg-[#FCEAF1] px-2.5 py-0.5 text-xs font-semibold text-[#800F3A] tabular-nums">
                {toolsLabel(selectedCategory.tools.length)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close category tools"
              data-testid="close-category-panel"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#70616A] transition-colors hover:bg-[#FCEAF1] hover:text-[#800F3A]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {selectedCategory.tools.map((tool) => (
              <li key={tool.href}>
                <Link
                  href={tool.href}
                  className="group flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[#F1DCE5] bg-white px-3.5 py-2.5 transition-colors hover:border-[#800F3A]/40 hover:bg-[#FCEAF1]/50"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-[#24121D] group-hover:text-[#800F3A]">
                      {tool.name}
                    </span>
                    <span className="block truncate text-xs text-[#70616A]">
                      {tool.description}
                    </span>
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#800F3A] transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

