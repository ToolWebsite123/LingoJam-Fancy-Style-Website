import { getLiveTools } from "@/lib/constants/tools";
import { TEXT_STYLES } from "@/lib/unicode/registry";

export interface SearchToolResult {
  kind: "tool";
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: string;
}

export interface SearchStyleResult {
  kind: "style";
  id: string;
  title: string;
  example: string;
  category: string;
  href: string;
}

export interface LocalSearchResults {
  tools: SearchToolResult[];
  styles: SearchStyleResult[];
}

/**
 * PRD Section 2.6 & v1.7 — Zero-network client-side search index synchronized
 * directly with LIVE entries in Master Tool Registry and the central TEXT_STYLES registry.
 */
export function searchLocalCatalog(rawQuery: string): LocalSearchResults {
  const query = rawQuery.trim().toLowerCase();

  const liveTools = getLiveTools();

  if (query.length === 0) {
    return {
      // Popular list is tools only — the home entry ("/") is not a tool.
      tools: liveTools
        .filter((tool) => tool.url !== "/")
        .slice(0, 6)
        .map((tool) => ({
          kind: "tool" as const,
          id: tool.id,
          title: tool.name,
          subtitle: tool.shortDescription,
          href: tool.url,
          category: tool.category,
        })),
      styles: TEXT_STYLES.slice(0, 6).map((style) => ({
        kind: "style",
        id: style.id,
        title: style.name,
        example: style.example,
        category: style.category,
        href: "/fancy-text-generator",
      })),
    };
  }

  const tools: SearchToolResult[] = liveTools
    .filter((tool) => {
      const haystack =
        `${tool.name} ${tool.primaryKeyword} ${tool.category} ${tool.shortDescription}`.toLowerCase();
      return haystack.includes(query);
    })
    .slice(0, 8)
    .map((tool) => ({
      kind: "tool",
      id: tool.id,
      title: tool.name,
      subtitle: tool.shortDescription,
      href: tool.url,
      category: tool.category,
    }));

  const styles: SearchStyleResult[] = TEXT_STYLES.filter((style) => {
    const extraCats = style.categories?.join(" ") ?? "";
    const keywords = style.keywords?.join(" ") ?? "";
    const haystack =
      `${style.name} ${style.id} ${style.category} ${extraCats} ${keywords} ${style.description}`.toLowerCase();
    return haystack.includes(query);
  })
    .slice(0, 12)
    .map((style) => ({
      kind: "style",
      id: style.id,
      title: style.name,
      example: style.example,
      category: style.category,
      href: "/fancy-text-generator",
    }));

  return { tools, styles };
}

