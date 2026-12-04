import type { Metadata } from "next";
import { GamingLandingPage } from "@/components/GamingLandingPage";
import { buildGamingMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildGamingMetadata("roblox-username-generator");

export default function RobloxUsernameGeneratorPage() {
  return <GamingLandingPage slug="roblox-username-generator" />;
}

