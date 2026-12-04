import type { Metadata } from "next";
import { GamingLandingPage } from "@/components/GamingLandingPage";
import { buildGamingMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildGamingMetadata("gaming-name-generator");

export default function GamingNameGeneratorPage() {
  return <GamingLandingPage slug="gaming-name-generator" />;
}

