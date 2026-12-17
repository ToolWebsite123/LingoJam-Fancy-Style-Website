import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { BoldContent, BOLD_FAQ_ITEMS } from "@/components/BoldContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE =
  "Bold Font Generator: Bold Text & Bold Letters Copy and Paste";
const PAGE_DESCRIPTION =
  "Bold font generator for bold text, letters and numbers: pick a style and paste it into a bio, post or game name.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/bold-font-generator",
    ogImage: "/og/bold-font-generator.png",
  }),
  // Exact meta title from Max's content; no layout brand suffix.
  title: { absolute: PAGE_TITLE },
};

export default function BoldFontGeneratorPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(BOLD_FAQ_ITEMS)} />
      <ToolLandingPage slug="bold-font-generator" hideHeroIntro>
        <BoldContent />
      </ToolLandingPage>
    </>
  );
}
