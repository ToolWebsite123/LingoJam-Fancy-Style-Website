import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { GothicContent, GOTHIC_FAQ_ITEMS } from "@/components/GothicContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE =
  "Gothic Font Generator: Old English Letters & Text Copy Paste";
const PAGE_DESCRIPTION =
  "Gothic font generator: copy gothic text and old English letters in Fraktur styles, the alphabet and free fonts.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/gothic-font-generator",
    ogImage: "/og/gothic-font-generator.png",
  }),
  // Exact meta title from Max's content; no layout brand suffix.
  title: { absolute: PAGE_TITLE },
};

export default function GothicFontGeneratorPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(GOTHIC_FAQ_ITEMS)} />
      <ToolLandingPage slug="gothic-font-generator" hideHeroIntro>
        <GothicContent />
      </ToolLandingPage>
    </>
  );
}
