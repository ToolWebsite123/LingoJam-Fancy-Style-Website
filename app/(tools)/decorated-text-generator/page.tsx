import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("decorated-text-generator");

export default function DecoratedTextGeneratorPage() {
  return <ToolLandingPage slug="decorated-text-generator" />;
}

