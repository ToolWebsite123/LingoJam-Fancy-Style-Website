import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("monospace-font-generator");

export default function MonospaceFontGeneratorPage() {
  return <ToolLandingPage slug="monospace-font-generator" />;
}

