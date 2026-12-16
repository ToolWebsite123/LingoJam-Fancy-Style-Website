import { describe, expect, it } from "vitest";
import { getAllBlogPosts } from "@/content/blog/posts";
import {
  blogCategories,
  blogCategoryForSlug,
  filterBlogPosts,
  type BlogListingPost,
} from "@/lib/blog/listing";

const posts: BlogListingPost[] = getAllBlogPosts().map((post) => ({
  slug: post.slug,
  title: post.title,
  description: post.description,
  datePublished: post.datePublished,
  readingTimeMinutes: post.readingTimeMinutes,
  ogImage: post.ogImage,
  category: blogCategoryForSlug(post.slug),
}));

describe("Part B blog listing", () => {
  it("every published post has a category and an existing OG cover", () => {
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      expect(post.category).not.toBe("Guides");
      expect(post.ogImage).toBe(`/og/blog-${post.slug}.png`);
    }
    expect(blogCategoryForSlug("some-future-post")).toBe("Guides");
  });

  it("category chips cover all posts exactly once", () => {
    const categories = blogCategories(posts);
    expect(categories.reduce((sum, chip) => sum + chip.count, 0)).toBe(posts.length);
    expect(categories.map((chip) => chip.name)).toContain("Gaming");
  });

  it("filters by category and by search text (title/description/category)", () => {
    const gaming = filterBlogPosts(posts, "Gaming", "");
    expect(gaming.map((post) => post.slug)).toEqual(["free-fire-stylish-name-guide"]);

    const boxes = filterBlogPosts(posts, "All", "tofu");
    expect(boxes.map((post) => post.slug)).toEqual(["why-fancy-text-shows-as-boxes"]);

    expect(filterBlogPosts(posts, "Gaming", "instagram")).toHaveLength(0);
    expect(filterBlogPosts(posts, "All", "  ")).toHaveLength(posts.length);
  });
});
