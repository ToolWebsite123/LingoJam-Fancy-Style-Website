import { describe, expect, it } from "vitest";
import {
  BRAND_DISPLAY_NAME,
  BRAND_NAME,
  CONTACT_EMAIL,
  SITE_DOMAIN,
  SITE_URL,
  SOCIAL,
  activeSocialLinks,
} from "@/lib/site-config";
import { BRAND_CONFIG } from "@/lib/config/brand";
import {
  TOOL_COUNT,
  getLiveTools,
  getToolSections,
} from "@/lib/constants/tools";
import {
  articleFor,
  pluralize,
  rulesLabel,
  toolsLabel,
  viewsLabel,
  withArticle,
} from "@/lib/utils/plural";
describe("site config (single source of truth)", () => {
  it("exports brand, existing contact email, domain, empty socials", () => {
    expect(BRAND_NAME).toBe("LingoJam"); // short/sample word
    expect(BRAND_DISPLAY_NAME).toBe("LingoJam Online"); // Audit Part 5 public brand
    expect(CONTACT_EMAIL).toBe("hello@lingojam.online");
    expect(SITE_DOMAIN).toBe("lingojam.online");
    expect(SITE_URL).toBe("https://www.lingojam.online"); // www canonical, 19 Dec 2026
    expect(SOCIAL).toEqual({
      facebook: "",
      instagram: "",
      youtube: "",
      pinterest: "",
      x: "",
    });
    // All empty => footer social section hidden.
    expect(activeSocialLinks()).toEqual([]);
  });

  it("BRAND_CONFIG derives from site-config", () => {
    expect(BRAND_CONFIG.name).toBe(BRAND_DISPLAY_NAME);
    expect(BRAND_CONFIG.shortName).toBe(BRAND_NAME);
    expect(BRAND_CONFIG.siteUrl).toBe(SITE_URL);
    expect(BRAND_CONFIG.contactEmail).toBe(CONTACT_EMAIL);
  });
});

describe("tool count", () => {
  it("is 33: registry has 34 live entries including the home page", () => {
    expect(getLiveTools()).toHaveLength(34);
    expect(TOOL_COUNT).toBe(33);
  });

  it("category sections sum to TOOL_COUNT with unique urls", () => {
    const sections = getToolSections();
    const urls = sections.flatMap((s) => s.tools.map((t) => t.url));
    expect(urls).toHaveLength(TOOL_COUNT);
    expect(new Set(urls).size).toBe(TOOL_COUNT);
    expect(urls).not.toContain("/");
    expect(urls).not.toContain("/blog");
  });
});

describe("pluralization + article", () => {
  it("singular/plural for views, rules, tools", () => {
    expect(viewsLabel(0)).toBe("0 views");
    expect(viewsLabel(1)).toBe("1 view");
    expect(viewsLabel(2)).toBe("2 views");
    expect(viewsLabel(1234)).toBe("1,234 views");
    expect(rulesLabel(1)).toBe("1 rule");
    expect(rulesLabel(48)).toBe("48 rules");
    expect(toolsLabel(1)).toBe("1 tool");
    expect(toolsLabel(31)).toBe("31 tools");
    expect(pluralize(1, "category", "categories")).toBe("1 category");
  });

  it("a/an matches the following word", () => {
    expect(articleFor("translator")).toBe("a");
    expect(articleFor("English")).toBe("an");
    expect(articleFor("hour")).toBe("an");
    expect(articleFor("university")).toBe("a");
    expect(withArticle("English → Pirate pair")).toBe(
      "an English → Pirate pair",
    );
    expect(withArticle("Pirate → English pair")).toBe(
      "a Pirate → English pair",
    );
  });
});
