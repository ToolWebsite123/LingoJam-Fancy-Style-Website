import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { ItalicContent, ITALIC_FAQ_ITEMS } from "@/components/ItalicContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE =
  "Italic Font Generator: Italic Text & Italic Letters Copy and Paste";
const PAGE_DESCRIPTION =
  "Italic font generator for italic text, quotes and titles: copy a slanted style and paste it into a bio or chat.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/italic-font-generator",
    ogImage: "/og/italic-font-generator.png",
  }),
  // Exact meta title from Max's content; no layout brand suffix.
  title: { absolute: PAGE_TITLE },
};

export default function ItalicFontGeneratorPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(ITALIC_FAQ_ITEMS)} />
      <ToolLandingPage slug="italic-font-generator" hideHeroIntro>
        <ItalicContent />
      </ToolLandingPage>
    </>
  );
}
