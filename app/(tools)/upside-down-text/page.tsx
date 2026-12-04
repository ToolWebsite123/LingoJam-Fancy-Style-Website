import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildMvpToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildMvpToolMetadata("upside-down-text");

export default function UpsideDownTextPage() {
  return <ToolLandingPage slug="upside-down-text" />;
}

