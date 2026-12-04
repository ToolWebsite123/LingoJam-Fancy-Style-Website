import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("glitch-text-generator");

export default function GlitchTextGeneratorPage() {
  return <ToolLandingPage slug="glitch-text-generator" />;
}

