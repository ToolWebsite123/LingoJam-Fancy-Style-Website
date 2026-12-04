import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("vaporwave-text-generator");

export default function VaporwaveTextGeneratorPage() {
  return <ToolLandingPage slug="vaporwave-text-generator" />;
}

