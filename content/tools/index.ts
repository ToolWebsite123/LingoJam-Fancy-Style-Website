import {
  MVP_TOOL_PAGES,
  type MvpToolSlug,
  type ToolPageConfig,
} from "@/content/tools/mvp-tools";
import {
  PHASE3_TOOL_PAGES,
  type Phase3ToolSlug,
} from "@/content/tools/phase3-tools";

export type LiveStyleToolSlug = MvpToolSlug | Phase3ToolSlug;

/**
 * Unified registry of all live style/platform tool landing page configurations
 * (Phase 2 MVP + Phase 3 Core Enhancements).
 */
export const ALL_STYLE_TOOL_PAGES: Readonly<
  Record<LiveStyleToolSlug, ToolPageConfig<string>>
> = {
  ...MVP_TOOL_PAGES,
  ...PHASE3_TOOL_PAGES,
};

export const ALL_STYLE_TOOL_SLUGS = Object.keys(
  ALL_STYLE_TOOL_PAGES,
) as LiveStyleToolSlug[];

export function getStyleToolConfig(
  slug: LiveStyleToolSlug,
): ToolPageConfig<string> {
  return ALL_STYLE_TOOL_PAGES[slug];
}

