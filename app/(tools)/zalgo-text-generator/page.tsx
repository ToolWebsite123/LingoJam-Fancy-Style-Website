import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { ArticleContent } from "@/components/ArticleContent";
import { JsonLd } from "@/components/JsonLd";
import { REMAINING_ARTICLES } from "@/content/remaining-articles";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";
const PAGE_TITLE = "Zalgo Text Generator: Glitch, Cursed Text Copy and Paste";
const PAGE_DESCRIPTION = "Zalgo text generator for glitch, cursed and creepy text to copy and paste for Discord, bios and captions.";
export const metadata: Metadata = { ...buildPageMetadata({ title: PAGE_TITLE, description: PAGE_DESCRIPTION, path: "/zalgo-text-generator", ogImage: "/og/zalgo-text-generator.png" }), title: { absolute: PAGE_TITLE } };
export default function ZalgoTextGeneratorPage() {
  return (<><JsonLd data={buildFaqSchema(REMAINING_ARTICLES["zalgo-text-generator"].faq)} /><ToolLandingPage slug="zalgo-text-generator" hideHeroIntro><ArticleContent slug="zalgo-text-generator" /></ToolLandingPage></>);
}
