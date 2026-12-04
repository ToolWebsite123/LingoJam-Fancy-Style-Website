import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("zalgo-text-generator");

export default function ZalgoTextGeneratorPage() {
  return <ToolLandingPage slug="zalgo-text-generator" />;
}

