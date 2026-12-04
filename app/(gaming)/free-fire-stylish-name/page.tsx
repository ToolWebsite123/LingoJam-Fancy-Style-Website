import type { Metadata } from "next";
import { GamingLandingPage } from "@/components/GamingLandingPage";
import { buildGamingMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildGamingMetadata("free-fire-stylish-name");

export default function FreeFireStylishNamePage() {
  return <GamingLandingPage slug="free-fire-stylish-name" />;
}

