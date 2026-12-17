import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { ArticleContent } from "@/components/ArticleContent";
import { JsonLd } from "@/components/JsonLd";
import { REMAINING_ARTICLES } from "@/content/remaining-articles";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";
const PAGE_TITLE = "Pig Latin Translator: English to Pig Latin, Rules and Examples";
const PAGE_DESCRIPTION = "Pig latin translator converts english to pig latin and back, with rules, examples, alphabet and practice quiz.";
export const metadata: Metadata = { ...buildPageMetadata({ title: PAGE_TITLE, description: PAGE_DESCRIPTION, path: "/pig-latin-translator", ogImage: "/og/pig-latin-translator.png" }), title: { absolute: PAGE_TITLE } };
export default function PigLatinTranslatorPage() {
  return (<><JsonLd data={buildFaqSchema(REMAINING_ARTICLES["pig-latin-translator"].faq)} /><ConverterLandingPage slug="pig-latin-translator"><ArticleContent slug="pig-latin-translator" /></ConverterLandingPage></>);
}
