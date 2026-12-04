import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { buildTranslatorMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildTranslatorMetadata("pig-latin-translator");

export default function PigLatinTranslatorPage() {
  return <ConverterLandingPage slug="pig-latin-translator" />;
}

