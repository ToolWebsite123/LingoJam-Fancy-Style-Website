import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildMvpToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildMvpToolMetadata("italic-font-generator");

export default function ItalicFontGeneratorPage() {
  return <ToolLandingPage slug="italic-font-generator" />;
}

