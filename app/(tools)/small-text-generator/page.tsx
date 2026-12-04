import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildMvpToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildMvpToolMetadata("small-text-generator");

export default function SmallTextGeneratorPage() {
  return <ToolLandingPage slug="small-text-generator" />;
}

