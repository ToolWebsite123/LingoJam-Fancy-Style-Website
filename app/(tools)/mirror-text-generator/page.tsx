import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("mirror-text-generator");

export default function MirrorTextGeneratorPage() {
  return <ToolLandingPage slug="mirror-text-generator" />;
}

