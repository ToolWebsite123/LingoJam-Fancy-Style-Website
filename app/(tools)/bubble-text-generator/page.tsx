import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildMvpToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildMvpToolMetadata("bubble-text-generator");

export default function BubbleTextGeneratorPage() {
  return <ToolLandingPage slug="bubble-text-generator" />;
}

