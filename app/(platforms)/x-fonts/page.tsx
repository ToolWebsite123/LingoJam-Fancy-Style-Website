import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("x-fonts");

export default function XFontsPage() {
  return <ToolLandingPage slug="x-fonts" />;
}

