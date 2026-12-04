import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildMvpToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildMvpToolMetadata("instagram-fonts");

export default function InstagramFontsPage() {
  return <ToolLandingPage slug="instagram-fonts" />;
}

