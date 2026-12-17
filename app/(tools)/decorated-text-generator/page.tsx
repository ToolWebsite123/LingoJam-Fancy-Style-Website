import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { ArticleContent } from "@/components/ArticleContent";
import { JsonLd } from "@/components/JsonLd";
import { REMAINING_ARTICLES } from "@/content/remaining-articles";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";
const PAGE_TITLE = "Decorated Text Generator Copy and Paste Symbols Frames";
const PAGE_DESCRIPTION = "Decorated text generator for copy and paste symbols, frames, borders and aesthetic cute name text free.";
export const metadata: Metadata = { ...buildPageMetadata({ title: PAGE_TITLE, description: PAGE_DESCRIPTION, path: "/decorated-text-generator", ogImage: "/og/decorated-text-generator.png" }), title: { absolute: PAGE_TITLE } };
export default function DecoratedTextGeneratorPage() {
  return (<><JsonLd data={buildFaqSchema(REMAINING_ARTICLES["decorated-text-generator"].faq)} /><ToolLandingPage slug="decorated-text-generator" hideHeroIntro><ArticleContent slug="decorated-text-generator" /></ToolLandingPage></>);
}
