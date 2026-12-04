import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { buildTranslatorMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildTranslatorMetadata("text-repeater");

export default function TextRepeaterPage() {
  return <ConverterLandingPage slug="text-repeater" />;
}

