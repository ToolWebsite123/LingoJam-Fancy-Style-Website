import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("whatsapp-fonts");

export default function WhatsAppFontsPage() {
  return <ToolLandingPage slug="whatsapp-fonts" />;
}

