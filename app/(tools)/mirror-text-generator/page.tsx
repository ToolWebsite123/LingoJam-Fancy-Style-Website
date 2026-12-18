import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { ArticleContent } from "@/components/ArticleContent";
import { JsonLd } from "@/components/JsonLd";
import { REMAINING_ARTICLES } from "@/content/remaining-articles";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";
const PAGE_TITLE = "Mirror Text Generator: Reverse, Backwards Text Copy and Paste";
const PAGE_DESCRIPTION = "Mirror text generator for reverse backwards text to copy and paste, with 132 stylish mirror and backwards styles.";
export const metadata: Metadata = { ...buildPageMetadata({ title: PAGE_TITLE, description: PAGE_DESCRIPTION, path: "/mirror-text-generator", ogImage: "/og/mirror-text-generator.png" }), title: { absolute: PAGE_TITLE } };
export default function MirrorTextGeneratorPage() {
  return (<><JsonLd data={buildFaqSchema(REMAINING_ARTICLES["mirror-text-generator"].faq)} /><ToolLandingPage slug="mirror-text-generator" hideHeroIntro><ArticleContent slug="mirror-text-generator" /></ToolLandingPage></>);
}
