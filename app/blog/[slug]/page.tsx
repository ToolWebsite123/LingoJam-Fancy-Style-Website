import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { getAllBlogPosts, getBlogPostBySlug } from "@/content/blog/posts";
import { getToolByUrl } from "@/lib/constants/tools";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildArticleSchema } from "@/lib/seo/schema";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return buildPageMetadata({
      title: "Article Not Found",
      description: "The requested blog article could not be found.",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    ogImage: post.ogImage,
  });
}

/**
 * PRD Section 10.7 — Production-ready /blog/[slug] Article template with
 * Breadcrumbs, Article Schema.org JSON-LD, and live related tool links.
 */
export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedTools = post.relatedToolUrls
    .map((url) => getToolByUrl(url))
    .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool && tool.isLive));

  return (
    <div className="mx-auto max-w-[760px] space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <JsonLd
        data={buildArticleSchema({
          headline: post.title,
          description: post.description,
          path: `/blog/${post.slug}`,
          datePublished: post.datePublished,
          dateModified: post.dateModified,
          imagePath: post.ogImage,
        })}
      />

      <header className="space-y-4 border-b border-border-subtle/80 pb-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Blog", href: "/blog" },
            { label: post.title, href: `/blog/${post.slug}` },
          ]}
        />
        <p className="text-xs font-medium text-text-secondary">
          Published {post.datePublished} · {post.readingTimeMinutes} min read
        </p>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl">
          {post.title}
        </h1>
        <p className="text-base leading-relaxed text-text-secondary">
          {post.description}
        </p>
      </header>

      <article className="space-y-8 text-sm leading-relaxed text-text-secondary sm:text-base">
        {post.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </article>

      {relatedTools.length > 0 ? (
        <section className="space-y-3 border-t border-border-subtle/80 pt-8">
          <h2 className="font-heading text-lg font-bold text-text-main">
            Try Related Tools
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {relatedTools.map((tool) => (
              <Link
                key={tool.id}
                href={tool.url}
                className="inline-flex min-h-11 items-center rounded-xl border border-border-subtle bg-bg-secondary px-4 py-2 text-sm font-medium text-text-main transition-colors hover:border-brand-primary hover:text-brand-primary-soft"
              >
                {tool.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

