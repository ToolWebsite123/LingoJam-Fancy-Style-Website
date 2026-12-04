import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("instagram-bio-fonts");

export default function InstagramBioFontsPage() {
  return <ToolLandingPage slug="instagram-bio-fonts" />;
}

