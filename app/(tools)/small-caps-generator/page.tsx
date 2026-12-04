import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { buildToolMetadata } from "@/lib/seo/tool-metadata";

export const metadata: Metadata = buildToolMetadata("small-caps-generator");

export default function SmallCapsGeneratorPage() {
  return <ToolLandingPage slug="small-caps-generator" />;
}

