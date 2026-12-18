"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { toolsLabel } from "@/lib/utils/plural";

export interface ToolsDirectoryGroup {
  id: string;
  label: string;
  tools: readonly { name: string; href: string; description: string }[];
}

/**
 * Search aliases for tools people look for under another name (Audit Part 2):
 * twitter = X, emoji = Fancy Symbols, glitch = Zalgo,
 * font maker = Custom Style Builder.
 */
export const TOOL_SEARCH_ALIASES: Readonly<Record<string, readonly string[]>> = {
  "/x-fonts": ["twitter", "twitter fonts", "tweet", "x twitter"],
  "/fancy-symbols": ["emoji", "emojis", "emoji symbols", "symbols emoji"],
  "/zalgo-text-generator": ["glitch", "glitch text", "corrupted text"],
  "/custom-style-builder": [
    "font maker",
    "custom style builder",
    "font creator",
    "make your own font",
  ],
};

export function toolMatchesQuery(
  tool: { name: string; href: string; description: string },
  groupLabel: string,
  rawQuery: string,
): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  if (
    tool.name.toLowerCase().includes(q) ||
    tool.description.toLowerCase().includes(q) ||
    groupLabel.toLowerCase().includes(q)
  ) {
    return true;
  }
  return (TOOL_SEARCH_ALIASES[tool.href] ?? []).some(
    (alias) => alias.includes(q) || q.includes(alias),
  );
}

/**
 * Filterable directory of every live tool, grouped by category.
 * Data is passed in from the server page so the tool registry (and the
 * style registry it imports) stays out of the client bundle.
 */
export function ToolsDirectory({
  groups,
}: {
  groups: readonly ToolsDirectoryGroup[];
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const visibleGroups = useMemo(
    () =>
      groups
        .map((group) => ({
          ...group,
          tools: group.tools.filter((tool) =>
            toolMatchesQuery(tool, group.label, q),
          ),
        }))
        .filter((group) => group.tools.length > 0),
    [groups, q],
  );
  const visibleCount = visibleGroups.reduce(
    (sum, group) => sum + group.tools.length,
    0,
  );

  return (
    <div className="space-y-10">
      <div className="mx-auto max-w-md">
        <div className="relative flex items-center overflow-hidden rounded-2xl border border-border-subtle bg-bg-card transition-colors focus-within:border-brand-primary/50">
          <label htmlFor="tools-filter-input" className="sr-only">
            Filter tools by name or category
          </label>
          <input
            id="tools-filter-input"
            type="search"
            data-testid="tools-filter-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter tools… e.g. twitter, emoji, glitch, font maker"
            className="min-h-12 min-w-0 flex-1 bg-transparent px-4 text-sm text-text-main placeholder:text-text-secondary/65 focus:outline-none"
          />
        </div>
        {query.length > 0 ? (
          <div className="mt-1.5 flex justify-end">
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear tool filter"
              data-testid="tools-filter-clear"
              className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary"
            >
              <X className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
              Clear filter
            </button>
          </div>
        ) : null}
        <p
          role="status"
          data-testid="tools-filter-count"
          className="mt-2 text-center text-xs text-text-secondary"
        >
          {q
            ? `${toolsLabel(visibleCount)} matching “${query.trim()}”`
             : "All tools — free, no sign-up"}
        </p>
      </div>

      {visibleGroups.length === 0 ? (
        <p
          data-testid="tools-filter-empty"
          className="text-center text-sm text-text-secondary"
        >
          No tools match “{query.trim()}”. Try a shorter word, or{" "}
          <button
            type="button"
            onClick={() => setQuery("")}
            className="cursor-pointer font-semibold text-brand-primary underline-offset-4 hover:underline"
          >
            clear the filter
          </button>
          .
        </p>
      ) : (
        visibleGroups.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`tools-group-${group.id}`}
            data-testid={`tools-group-${group.id}`}
            className="space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <h2
                id={`tools-group-${group.id}`}
                className="font-display text-xl font-bold text-text-main"
              >
                {group.label}
              </h2>
              <span className="rounded-full bg-bg-subtle px-2.5 py-0.5 text-xs font-semibold text-brand-primary tabular-nums">
                {toolsLabel(group.tools.length)}
              </span>
            </div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.tools.map((tool) => (
                <li key={tool.href}>
                  <Link
                    href={tool.href}
                    data-testid={`tools-link-${tool.href.slice(1)}`}
                    className="group flex h-full min-h-16 items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-bg-card px-4 py-3 transition-colors hover:border-brand-primary/45 hover:bg-bg-subtle/50"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-text-main group-hover:text-brand-primary">
                        {tool.name}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-text-secondary">
                        {tool.description}
                      </span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-brand-primary transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
