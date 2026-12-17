import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { ArticleContent } from "@/components/ArticleContent";
import { JsonLd } from "@/components/JsonLd";
import { REMAINING_ARTICLES } from "@/content/remaining-articles";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";
const PAGE_TITLE = "Vaporwave Text Generator: Aesthetic Fullwidth Wide Text";
const PAGE_DESCRIPTION = "Vaporwave text generator for aesthetic fullwidth wide letters to copy and paste, with katakana for a bio.";
export const metadata: Metadata = { ...buildPageMetadata({ title: PAGE_TITLE, description: PAGE_DESCRIPTION, path: "/vaporwave-text-generator", ogImage: "/og/vaporwave-text-generator.png" }), title: { absolute: PAGE_TITLE } };
export default function VaporwaveTextGeneratorPage() {
  return (<><JsonLd data={buildFaqSchema(REMAINING_ARTICLES["vaporwave-text-generator"].faq)} /><ToolLandingPage slug="vaporwave-text-generator" hideHeroIntro><ArticleContent slug="vaporwave-text-generator" /></ToolLandingPage></>);
}
