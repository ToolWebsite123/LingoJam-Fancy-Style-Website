import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { CursiveContent, CURSIVE_FAQ_ITEMS } from "@/components/CursiveContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE =
  "Cursive Font Generator: Cursive Letters & Text Copy and Paste";
const PAGE_DESCRIPTION =
  "Cursive font generator for cursive letters and names: pick a script, copy and paste it into a bio, post or chat.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/cursive-font-generator",
    ogImage: "/og/cursive-font-generator.png",
  }),
  // Exact meta title from Max's content; no layout brand suffix.
  title: { absolute: PAGE_TITLE },
};

export default function CursiveFontGeneratorPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(CURSIVE_FAQ_ITEMS)} />
      <ToolLandingPage slug="cursive-font-generator" hideHeroIntro>
        <CursiveContent />
      </ToolLandingPage>
    </>
  );
}
