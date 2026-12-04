import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { buildTranslatorMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildTranslatorMetadata(
  "unicode-text-converter",
);

export default function UnicodeTextConverterPage() {
  return <ConverterLandingPage slug="unicode-text-converter" />;
}

