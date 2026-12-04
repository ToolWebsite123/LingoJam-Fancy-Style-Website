import type { Metadata } from "next";
import { GamingLandingPage } from "@/components/GamingLandingPage";
import { buildGamingMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildGamingMetadata("bgmi-stylish-name");

export default function BgmiStylishNamePage() {
  return <GamingLandingPage slug="bgmi-stylish-name" />;
}

