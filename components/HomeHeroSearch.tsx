"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import { searchLocalCatalog } from "@/lib/search";

/**
 * Prominent hero tool search. Reuses the same local catalog as the header
 * Ctrl+K palette, rendered inline so mobile visitors see a real search bar
 * in the hero (badge → title → intro → search → CTAs → illustration).
 */
export function HomeHeroSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  const results = useMemo(() => searchLocalCatalog(query), [query]);
  const tools = results.tools.filter((tool) => tool.href !== "/");
  const styles = results.styles.slice(0, 5);
  const hasResults = tools.length > 0 || styles.length > 0;
  const showDropdown = open && query.trim().length > 0;

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function goToFirst() {
    const first = tools[0];
    if (first) {
      setOpen(false);
      router.push(first.href);
    } else if (styles[0]) {
      setOpen(false);
      router.push(
        `/fancy-text-generator?q=${encodeURIComponent(styles[0].title)}#generator`,
      );
    }
  }

  return (
    <div ref={rootRef} className="relative w-full max-w-[520px]">
      <label htmlFor="home-hero-search" className="sr-only">
        Search text tools
      </label>
      <div className="flex min-h-14 items-center gap-2 rounded-full border-2 border-[#DFC0CE] bg-white pr-2 pl-5 shadow-[0_14px_30px_-18px_rgba(128,15,58,0.45)] transition-colors focus-within:border-[#800F3A] dark:border-[#4a2b3a] dark:bg-[#21121a]">
        <Search
          className="h-5 w-5 shrink-0 text-[#800F3A] dark:text-[#e8628f]"
          aria-hidden="true"
        />
        <input
          id="home-hero-search"
          type="search"
          data-testid="hero-search-input"
          value={query}
          autoComplete="off"
          placeholder="Search tools, e.g. Cursive"
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              goToFirst();
            } else if (event.key === "Escape") {
              setOpen(false);
            }
          }}
          className="min-h-12 min-w-0 flex-1 bg-transparent text-[15px] text-[#24121D] outline-none placeholder:text-[#9a8791] dark:text-[#f6e9ef] dark:placeholder:text-[#b99aa8] [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#70616A] transition-colors hover:bg-[#FCEAF1] hover:text-[#800F3A] dark:text-[#c9aeb9] dark:hover:bg-[#331a27]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          data-testid="hero-search-button"
          onClick={goToFirst}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full bg-[#800F3A] px-5 text-sm font-bold text-white transition-colors hover:bg-[#52001F] dark:bg-[#d94678] dark:hover:bg-[#e8628f]"
        >
          Search
        </button>
      </div>

      {showDropdown ? (
        <div
          data-testid="hero-search-results"
          className="absolute inset-x-0 top-[calc(100%+8px)] z-30 max-h-[min(420px,65vh)] overflow-y-auto rounded-3xl border border-[#F1DCE5] bg-white p-2 shadow-[0_24px_50px_-20px_rgba(82,0,31,0.35)] dark:border-[#4a2b3a] dark:bg-[#21121a]"
        >
          {!hasResults ? (
            <p className="px-4 py-6 text-center text-sm text-[#70616A] dark:text-[#c9aeb9]">
              No tools found for &ldquo;{query.trim()}&rdquo;. Try Bold,
              Cursive, Gothic or Instagram.
            </p>
          ) : (
            <>
              {tools.length > 0 ? (
                <ul className="space-y-1">
                  {tools.map((tool) => (
                    <li key={tool.id}>
                      <Link
                        href={tool.href}
                        data-testid="hero-search-result"
                        onClick={() => setOpen(false)}
                        className="group flex min-h-11 items-center justify-between gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-[#FCEAF1] dark:hover:bg-[#331a27]"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-[#24121D] group-hover:text-[#800F3A] dark:text-[#f6e9ef] dark:group-hover:text-[#e8628f]">
                            {tool.title}
                          </span>
                          <span className="block truncate text-xs text-[#70616A] dark:text-[#c9aeb9]">
                            {tool.subtitle}
                          </span>
                        </span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-[#b98a9d] group-hover:text-[#800F3A] dark:group-hover:text-[#e8628f]"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              {styles.length > 0 ? (
                <div className="mt-1 border-t border-[#F1DCE5] pt-2 dark:border-[#4a2b3a]">
                  <p className="px-3 pb-1 text-[11px] font-semibold tracking-[0.08em] text-[#9a8791] uppercase">
                    Font styles
                  </p>
                  <ul className="space-y-1">
                    {styles.map((style) => (
                      <li key={style.id}>
                        <Link
                          href={`/fancy-text-generator?q=${encodeURIComponent(style.title)}#generator`}
                          onClick={() => setOpen(false)}
                          className="group flex min-h-11 items-center justify-between gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-[#FCEAF1] dark:hover:bg-[#331a27]"
                        >
                          <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-[#24121D] group-hover:text-[#800F3A] dark:text-[#f6e9ef] dark:group-hover:text-[#e8628f]">
                            <Sparkles
                              className="h-3.5 w-3.5 shrink-0 text-[#800F3A] dark:text-[#e8628f]"
                              aria-hidden="true"
                            />
                            <span className="truncate">{style.title}</span>
                          </span>
                          <span className="max-w-[140px] shrink-0 truncate text-sm text-[#70616A] dark:text-[#c9aeb9]">
                            {style.example}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
