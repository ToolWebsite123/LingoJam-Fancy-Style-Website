import type { Metadata } from "next";
import { ToolsDirectory } from "@/components/ToolsDirectory";
import { BRAND_NAME } from "@/lib/site-config";
import { TOOL_COUNT, getToolSections } from "@/lib/constants/tools";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "All Text Tools",
  description: `Browse all ${TOOL_COUNT} free text tools on ${BRAND_NAME}: fancy text and font generators, social media fonts, gaming name generators, symbols, and text converters. No sign-up.`,
  path: "/tools",
});

/** Directory of every live tool, grouped by category, with a filter box. */
export default function ToolsPage() {
  const groups = getToolSections().map((section) => ({
    id: section.id,
    label: section.label,
    tools: section.tools.map((tool) => ({
      name: tool.name,
      href: tool.url,
      description: tool.shortDescription,
    })),
  }));

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-10 space-y-2 text-center">
        <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-text-main sm:text-4xl">
          All <span className="text-brand-primary">Text Tools</span>
        </h1>
        <p className="mx-auto max-w-xl text-sm text-text-secondary sm:text-[15px]">
          Every free tool on {BRAND_NAME} in one place — pick a category or
          filter by name.
        </p>
      </div>
      <ToolsDirectory groups={groups} totalCount={TOOL_COUNT} />
    </div>
  );
}
