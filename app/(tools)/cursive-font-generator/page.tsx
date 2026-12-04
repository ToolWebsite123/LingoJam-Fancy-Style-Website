import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildMvpToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildMvpToolMetadata("cursive-font-generator");

export default function CursiveFontGeneratorPage() {
  return <ToolLandingPage slug="cursive-font-generator" />;
}

