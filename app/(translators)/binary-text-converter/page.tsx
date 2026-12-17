import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { ArticleContent } from "@/components/ArticleContent";
import { JsonLd } from "@/components/JsonLd";
import { REMAINING_ARTICLES } from "@/content/remaining-articles";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";
const PAGE_TITLE = "Binary Text Converter: Text to Binary, Binary to Text, Chart";
const PAGE_DESCRIPTION = "Binary text converter converts text to binary and back, with UTF-8 bytes, ASCII chart, hex and Base64.";
export const metadata: Metadata = { ...buildPageMetadata({ title: PAGE_TITLE, description: PAGE_DESCRIPTION, path: "/binary-text-converter", ogImage: "/og/binary-text-converter.png" }), title: { absolute: PAGE_TITLE } };
export default function BinaryTextConverterPage() {
  return (<><JsonLd data={buildFaqSchema(REMAINING_ARTICLES["binary-text-converter"].faq)} /><ConverterLandingPage slug="binary-text-converter"><ArticleContent slug="binary-text-converter" /></ConverterLandingPage></>);
}
