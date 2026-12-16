/**
 * Part B item 6 — blog listing UI helpers (category chips + client search).
 * Categories are a listing-only label derived from the slug; post content,
 * titles, and URLs in content/blog/posts.ts are untouched.
 */

export interface BlogListingPost {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  readingTimeMinutes: number;
  ogImage?: string;
  category: string;
}

const CATEGORY_BY_SLUG: Record<string, string> = {
  "best-instagram-bio-fonts": "Social Media",
  "how-unicode-fancy-text-works": "Unicode",
  "why-fancy-text-shows-as-boxes": "Compatibility",
  "free-fire-stylish-name-guide": "Gaming",
  "gothic-text-guide": "Styles",
  "urdu-stylish-names": "Languages",
};

export const FALLBACK_BLOG_CATEGORY = "Guides";

export function blogCategoryForSlug(slug: string): string {
  return CATEGORY_BY_SLUG[slug] ?? FALLBACK_BLOG_CATEGORY;
}

/** Categories present in the list, in first-appearance order, with counts. */
export function blogCategories(
  posts: readonly BlogListingPost[],
): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }
  return [...counts.entries()].map(([name, count]) => ({ name, count }));
}

export function filterBlogPosts(
  posts: readonly BlogListingPost[],
  category: string,
  query: string,
): BlogListingPost[] {
  const needle = query.trim().toLowerCase();
  return posts.filter((post) => {
    if (category !== "All" && post.category !== category) return false;
    if (!needle) return true;
    return [post.title, post.description, post.category]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
}
