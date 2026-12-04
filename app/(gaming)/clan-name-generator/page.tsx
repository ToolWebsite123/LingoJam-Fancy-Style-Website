import type { Metadata } from "next";
import { GamingLandingPage } from "@/components/GamingLandingPage";
import { buildGamingMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildGamingMetadata("clan-name-generator");

export default function ClanNameGeneratorPage() {
  return <GamingLandingPage slug="clan-name-generator" />;
}

