import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getAllBlogPosts } from "@/content/blog/posts";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";

const posts = getAllBlogPosts();

/**
 * PRD Section 10.7 — /blog listing page.
 * Remains noindexed until the first published Phase 3 guide goes live.
 */
export const metadata: Metadata = buildPageMetadata({
  title: `Blog & Unicode Guides`,
  description: `Practical guides on Unicode fancy text, Instagram bios, Discord formatting, and cross-device character compatibility from ${BRAND_CONFIG.name}.`,
  path: "/blog",
  noIndex: posts.length === 0,
});

export default function BlogListingPage() {
  const allPosts = getAllBlogPosts();

  return (
    <div className="mx-auto max-w-[680px] space-y-10 px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-4 border-b border-border-subtle/80 pb-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Blog", href: "/blog" },
          ]}
        />
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl">
          Unicode Guides &amp; Articles
        </h1>
        <p className="text-base leading-relaxed text-text-secondary">
          In-depth guides on fancy text compatibility, social media typography,
          and Unicode best practices.
        </p>
      </div>

      {allPosts.length === 0 ? (
        <section className="results-list-surface space-y-4 rounded-[20px] bg-white p-6 ring-1 ring-[#0F0F14]/[0.07]">
          <h2 className="font-heading text-lg font-bold text-text-main">
            First Guides Coming Soon
          </h2>
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
            Our first articles—covering Instagram bio typography, how Unicode
            fancy text works, and why certain characters appear as boxes—are
            scheduled for our upcoming content release. In the meantime, try our
            live generators:
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary-strong px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-primary"
            >
              <span>Open Fancy Text Generator</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/instagram-fonts"
              className="inline-flex min-h-11 items-center rounded-xl border border-border-subtle bg-bg-secondary px-4 py-2 text-sm font-medium text-text-main transition-colors hover:border-brand-primary hover:text-brand-primary-soft"
            >
              Instagram Fonts
            </Link>
            <Link
              href="/discord-fonts"
              className="inline-flex min-h-11 items-center rounded-xl border border-border-subtle bg-bg-secondary px-4 py-2 text-sm font-medium text-text-main transition-colors hover:border-brand-primary hover:text-brand-primary-soft"
            >
              Discord Fonts
            </Link>
          </div>
        </section>
      ) : (
        <ul className="divide-y divide-border-subtle/70 border-y border-border-subtle/70">
          {allPosts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="group block py-5 transition-colors"
              >
                <p className="text-xs text-text-secondary">
                  {post.datePublished} · {post.readingTimeMinutes} min read
                </p>
                <h2 className="mt-1 font-heading text-xl font-bold text-text-main transition-colors group-hover:text-brand-primary-soft">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {post.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

