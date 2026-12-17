import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { ArticleContent } from "@/components/ArticleContent";
import { JsonLd } from "@/components/JsonLd";
import { REMAINING_ARTICLES } from "@/content/remaining-articles";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";
const PAGE_TITLE = "Upside Down Text Generator: Flip Text, Letters, Copy and Paste";
const PAGE_DESCRIPTION = "Upside down text generator: flip text upside down, copy and paste flipped letters, numbers and names online.";
export const metadata: Metadata = { ...buildPageMetadata({ title: PAGE_TITLE, description: PAGE_DESCRIPTION, path: "/upside-down-text", ogImage: "/og/upside-down-text.png" }), title: { absolute: PAGE_TITLE } };
export default function UpsideDownTextPage() {
  return (<><JsonLd data={buildFaqSchema(REMAINING_ARTICLES["upside-down-text"].faq)} /><ToolLandingPage slug="upside-down-text" hideHeroIntro><ArticleContent slug="upside-down-text" /></ToolLandingPage></>);
}
