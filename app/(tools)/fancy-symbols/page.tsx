import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { ArticleContent } from "@/components/ArticleContent";
import { JsonLd } from "@/components/JsonLd";
import { REMAINING_ARTICLES } from "@/content/remaining-articles";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";
const PAGE_TITLE = "Fancy Symbols Copy and Paste: Hearts, Stars, Arrow Symbols";
const PAGE_DESCRIPTION = "Fancy symbols copy and paste: aesthetic symbols, heart symbols, star symbols, dividers for Instagram bio.";
export const metadata: Metadata = { ...buildPageMetadata({ title: PAGE_TITLE, description: PAGE_DESCRIPTION, path: "/fancy-symbols", ogImage: "/og/fancy-symbols.png" }), title: { absolute: PAGE_TITLE } };
export default function FancySymbolsPage() {
  return (<><JsonLd data={buildFaqSchema(REMAINING_ARTICLES["fancy-symbols"].faq)} /><ToolLandingPage slug="fancy-symbols" hideHeroIntro><ArticleContent slug="fancy-symbols" /></ToolLandingPage></>);
}
