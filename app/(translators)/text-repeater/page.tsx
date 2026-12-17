import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { ArticleContent } from "@/components/ArticleContent";
import { JsonLd } from "@/components/JsonLd";
import { REMAINING_ARTICLES } from "@/content/remaining-articles";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";
const PAGE_TITLE = "Text Repeater Online: Repeat Text 1000 Times, WhatsApp Free";
const PAGE_DESCRIPTION = "Text repeater online free: repeat text 1000 times, repeat emoji, add numbers, copy paste for WhatsApp.";
export const metadata: Metadata = { ...buildPageMetadata({ title: PAGE_TITLE, description: PAGE_DESCRIPTION, path: "/text-repeater", ogImage: "/og/text-repeater.png" }), title: { absolute: PAGE_TITLE } };
export default function TextRepeaterPage() {
  return (<><JsonLd data={buildFaqSchema(REMAINING_ARTICLES["text-repeater"].faq)} /><ConverterLandingPage slug="text-repeater"><ArticleContent slug="text-repeater" /></ConverterLandingPage></>);
}
