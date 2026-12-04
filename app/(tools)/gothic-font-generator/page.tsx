import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildMvpToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildMvpToolMetadata("gothic-font-generator");

export default function GothicFontGeneratorPage() {
  return <ToolLandingPage slug="gothic-font-generator" />;
}

