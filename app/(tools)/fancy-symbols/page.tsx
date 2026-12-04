import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildMvpToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildMvpToolMetadata("fancy-symbols");

export default function FancySymbolsPage() {
  return <ToolLandingPage slug="fancy-symbols" />;
}

