import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { buildTranslatorMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildTranslatorMetadata("morse-code-translator");

export default function MorseCodeTranslatorPage() {
  return <ConverterLandingPage slug="morse-code-translator" />;
}

