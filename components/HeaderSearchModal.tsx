"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import { searchLocalCatalog } from "@/lib/search";
import { notifySelectStyleSearch } from "@/lib/utils/preferences";

interface HeaderSearchModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * PRD v1.7 Section 2.6 — Zero-network client-side search modal across all live
 * tools from Master Tool Registry and all 45 styles from TEXT_STYLES.
 */
export function HeaderSearchModal({ open, onClose }: HeaderSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!open) {
      return;
    }

    const focusInput = () => {
      inputRef.current?.focus({ preventScroll: true });
      inputRef.current?.select();
    };
    const focusTimer = requestAnimationFrame(focusInput);
    const focusFallback = window.setTimeout(focusInput, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      window.clearTimeout(focusFallback);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(() => searchLocalCatalog(query), [query]);
  const hasAnyResults = results.tools.length > 0 || results.styles.length > 0;

  if (!open) {
    return null;
  }

  function handleSelectStyle(styleName: string) {
    setQuery("");
    onClose();

    if (pathname === "/fancy-text-generator") {
      notifySelectStyleSearch(styleName);
      const target = document.getElementById("style-results-panel");
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      router.push("/fancy-text-generator");
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search tools and font styles"
      data-testid="header-search-modal"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0F0F14]/45 px-3 pt-16 backdrop-blur-xs sm:px-4 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-[#0F0F14]/[0.08]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-2 border-b border-border-subtle px-4 py-3">
          <Search
            className="h-4 w-4 shrink-0 text-text-secondary"
            aria-hidden="true"
          />
          <label htmlFor="header-global-search" className="sr-only">
            Search tools and styles
          </label>
          <input
            ref={inputRef}
            id="header-global-search"
            type="search"
            data-testid="header-search-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools"
            autoFocus
            className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-text-main placeholder:text-text-secondary/65 focus:outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={() => {
              setQuery("");
              onClose();
            }}
            aria-label="Close search"
            data-testid="header-search-close"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-main"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Instant Local Results */}
        <div className="max-h-[65vh] overflow-y-auto p-3 sm:p-4">
          {!hasAnyResults ? (
            <div
              data-testid="header-search-empty"
              className="py-10 text-center"
            >
              <p className="font-heading text-sm font-semibold text-text-main">
                No matching tools or styles for &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Try searching for Bold, Cursive, Gothic, Bubble, Zalgo, or
                Instagram.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {results.tools.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="px-2 text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                    {query.trim().length === 0 ? "Popular Live Tools" : "Tools"}
                  </p>
                  <ul className="space-y-1">
                    {results.tools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.href}
                          onClick={() => {
                            setQuery("");
                            onClose();
                          }}
                          className="group flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-bg-subtle"
                        >
                          <div className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-text-main group-hover:text-brand-primary">
                              {tool.title}
                            </span>
                            <span className="block truncate text-xs text-text-secondary">
                              {tool.subtitle}
                            </span>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-text-secondary group-hover:text-brand-primary"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {results.styles.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="px-2 text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                    {query.trim().length === 0
                      ? "Popular Font Styles"
                      : "Font Styles"}
                  </p>
                  <ul className="space-y-1">
                    {results.styles.map((style) => (
                      <li key={style.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectStyle(style.title)}
                          className="group flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-bg-subtle"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Sparkles
                              className="h-3.5 w-3.5 shrink-0 text-brand-primary"
                              aria-hidden="true"
                            />
                            <span className="truncate text-sm font-medium text-text-main group-hover:text-brand-primary">
                              {style.title}
                            </span>
                          </span>
                          <span className="font-unicode-preview max-w-[160px] shrink-0 truncate text-sm text-text-secondary">
                            {style.example}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

