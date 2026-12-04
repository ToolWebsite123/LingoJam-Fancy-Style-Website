import type { Metadata } from "next";
import { GamingLandingPage } from "@/components/GamingLandingPage";
import { buildGamingMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildGamingMetadata("pubg-stylish-name");

export default function PubgStylishNamePage() {
  return <GamingLandingPage slug="pubg-stylish-name" />;
}

