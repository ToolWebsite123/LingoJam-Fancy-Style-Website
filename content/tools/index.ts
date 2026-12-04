import {
  MVP_TOOL_PAGES,
  type MvpToolSlug,
  type ToolPageConfig,
} from "@/content/tools/mvp-tools";
import {
  PHASE3_TOOL_PAGES,
  type Phase3ToolSlug,
} from "@/content/tools/phase3-tools";
import {
  PHASE4_PLATFORM_PAGES,
  type Phase4PlatformSlug,
} from "@/content/tools/phase4-platforms";

export type LiveStyleToolSlug =
  | MvpToolSlug
  | Phase3ToolSlug
  | Phase4PlatformSlug;

/**
 * Unified registry of all live style & platform tool landing page configurations
 * (Phase 2 MVP + Phase 3 Core Enhancements + Phase 4 Social Platforms).
 */
export const ALL_STYLE_TOOL_PAGES: Readonly<
  Record<LiveStyleToolSlug, ToolPageConfig<string>>
> = {
  ...MVP_TOOL_PAGES,
  ...PHASE3_TOOL_PAGES,
  ...PHASE4_PLATFORM_PAGES,
};

export const ALL_STYLE_TOOL_SLUGS = Object.keys(
  ALL_STYLE_TOOL_PAGES,
) as LiveStyleToolSlug[];

export function getStyleToolConfig(
  slug: LiveStyleToolSlug,
): ToolPageConfig<string> {
  return ALL_STYLE_TOOL_PAGES[slug];
}

