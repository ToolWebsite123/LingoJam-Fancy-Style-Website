import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { ArticleContent } from "@/components/ArticleContent";
import { JsonLd } from "@/components/JsonLd";
import { REMAINING_ARTICLES } from "@/content/remaining-articles";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";
const PAGE_TITLE = "Morse Code Translator: Text to Morse Code, Audio and Chart";
const PAGE_DESCRIPTION = "Morse code translator converts text to morse code and back, with audio, alphabet chart and practice quiz.";
export const metadata: Metadata = { ...buildPageMetadata({ title: PAGE_TITLE, description: PAGE_DESCRIPTION, path: "/morse-code-translator", ogImage: "/og/morse-code-translator.png" }), title: { absolute: PAGE_TITLE } };
export default function MorseCodeTranslatorPage() {
  return (<><JsonLd data={buildFaqSchema(REMAINING_ARTICLES["morse-code-translator"].faq)} /><ConverterLandingPage slug="morse-code-translator"><ArticleContent slug="morse-code-translator" /></ConverterLandingPage></>);
}
