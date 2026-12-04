import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("facebook-fonts");

export default function FacebookFontsPage() {
  return <ToolLandingPage slug="facebook-fonts" />;
}

