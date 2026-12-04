import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { buildTranslatorMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildTranslatorMetadata(
  "old-english-text-generator",
);

export default function OldEnglishTextGeneratorPage() {
  return <ConverterLandingPage slug="old-english-text-generator" />;
}

