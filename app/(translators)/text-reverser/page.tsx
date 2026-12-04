import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { buildTranslatorMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildTranslatorMetadata("text-reverser");

export default function TextReverserPage() {
  return <ConverterLandingPage slug="text-reverser" />;
}

