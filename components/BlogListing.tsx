"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import {
  blogCategories,
  filterBlogPosts,
  type BlogListingPost,
} from "@/lib/blog/listing";
import { cn } from "@/lib/utils/cn";

/**
 * Part B item 6 — blog listing UI only: cover thumbnail per post (the
 * existing OG image), category filter chips, and client-side search.
 * Post titles/descriptions/dates are rendered exactly as published.
 */
export function BlogListing({ posts }: { posts: readonly BlogListingPost[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => blogCategories(posts), [posts]);
  const visible = useMemo(
    () => filterBlogPosts(posts, category, query),
    [posts, category, query],
  );

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />
          <label htmlFor="blog-search" className="sr-only">
            Search articles
          </label>
          <input
            id="blog-search"
            data-testid="blog-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search articles…"
            className="min-h-11 w-full rounded-full border border-border-strong bg-bg-card pr-11 pl-10 text-sm text-text-main placeholder:text-text-secondary/70 transition-colors focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30 focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              data-testid="blog-search-clear"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter articles by category"
        >
          {[{ name: "All", count: posts.length }, ...categories].map((chip) => (
            <button
              key={chip.name}
              type="button"
              data-testid={`blog-category-${chip.name.toLowerCase().replace(/\s+/g, "-")}`}
              aria-pressed={category === chip.name}
              onClick={() => setCategory(chip.name)}
              className={cn(
                "inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
                category === chip.name
                  ? "border-transparent bg-[#800F3A] text-white"
                  : "border-border-strong bg-bg-card text-text-main hover:border-brand-primary hover:text-brand-primary",
              )}
            >
              {chip.name}
              <span
                className={cn(
                  "rounded-full px-1.5 text-[11px] font-bold tabular-nums",
                  category === chip.name
                    ? "bg-white/20 text-white"
                    : "bg-bg-subtle text-text-secondary",
                )}
              >
                {chip.count}
              </span>
            </button>
          ))}
        </div>

        <p data-testid="blog-result-count" role="status" className="text-xs text-text-secondary">
          {visible.length === posts.length
            ? `${posts.length} articles`
            : `${visible.length} of ${posts.length} articles`}
        </p>
      </div>

      {visible.length === 0 ? (
        <section
          data-testid="blog-empty"
          className="results-list-surface space-y-3 rounded-[20px] bg-white p-6 text-center ring-1 ring-[#0F0F14]/[0.07]"
        >
          <p className="font-heading text-base font-bold text-text-main">
            No articles match your search.
          </p>
          <button
            type="button"
            data-testid="blog-clear-filters"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-border-strong bg-bg-card px-4 py-2 text-sm font-semibold text-text-main transition-colors hover:border-brand-primary hover:text-brand-primary"
          >
            Clear search &amp; filters
          </button>
        </section>
      ) : (
        <ul
          data-testid="blog-post-grid"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visible.map((post) => (
            <li key={post.slug} className="min-w-0">
              <Link
                href={`/blog/${post.slug}`}
                data-testid={`blog-post-${post.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-border-subtle bg-bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-primary/40 hover:shadow-[0_18px_34px_-16px_rgba(128,15,58,0.35)]"
              >
                <span className="relative block aspect-[1200/630] w-full overflow-hidden bg-[linear-gradient(135deg,var(--bg-subtle),var(--bg-card-hover))]">
                  {post.ogImage ? (
                    <Image
                      src={post.ogImage}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center px-4 text-center font-heading text-lg font-extrabold text-brand-primary">
                      {post.category}
                    </span>
                  )}
                  <span className="absolute top-3 left-3 rounded-full bg-[#52001F]/90 px-2.5 py-1 text-[11px] font-bold text-white">
                    {post.category}
                  </span>
                </span>

                <span className="flex flex-1 flex-col gap-2 p-4">
                  <span className="text-xs text-text-secondary">
                    {post.datePublished} · {post.readingTimeMinutes} min read
                  </span>
                  <h2 className="font-heading text-lg leading-snug font-bold text-text-main transition-colors group-hover:text-brand-primary-soft">
                    {post.title}
                  </h2>
                  <span className="line-clamp-3 text-sm leading-relaxed text-text-secondary">
                    {post.description}
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-brand-primary">
                    Read article
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
