import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildMvpToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildMvpToolMetadata("bold-font-generator");

export default function BoldFontGeneratorPage() {
  return <ToolLandingPage slug="bold-font-generator" />;
}

