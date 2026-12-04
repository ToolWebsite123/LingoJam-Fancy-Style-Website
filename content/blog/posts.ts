/**
 * PRD Section 10.7 — Blog Content Registry.
 *
 * Phase 2 (MVP): Blog structure (/blog listing + /blog/[slug] template + Article schema)
 * is ready while BLOG_POSTS stays empty and /blog remains noindexed & hidden from nav.
 * Phase 3: Publish the first 2–3 guides supporting live MVP tools here.
 */

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  readingTimeMinutes: number;
  ogImage?: string;
  sections: ReadonlyArray<{
    heading: string;
    paragraphs: readonly string[];
  }>;
  relatedToolUrls: readonly string[];
}

export const BLOG_POSTS: readonly BlogPost[] = [];

export function getAllBlogPosts(): readonly BlogPost[] {
  return BLOG_POSTS;
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

