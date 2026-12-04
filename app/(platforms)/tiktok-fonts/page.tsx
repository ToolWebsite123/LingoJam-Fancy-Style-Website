import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("tiktok-fonts");

export default function TikTokFontsPage() {
  return <ToolLandingPage slug="tiktok-fonts" />;
}

