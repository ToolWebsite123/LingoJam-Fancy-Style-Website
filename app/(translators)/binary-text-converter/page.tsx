import type { Metadata } from "next";
import { ConverterLandingPage } from "@/components/ConverterLandingPage";
import { buildTranslatorMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildTranslatorMetadata("binary-text-converter");

export default function BinaryTextConverterPage() {
  return <ConverterLandingPage slug="binary-text-converter" />;
}

