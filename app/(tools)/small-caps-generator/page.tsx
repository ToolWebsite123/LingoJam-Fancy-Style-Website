import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { SmallCapsContent, SMALL_CAPS_FAQ_ITEMS } from "@/components/SmallCapsContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE = "Small Caps Generator: Small Caps Font Copy and Paste Text";
const PAGE_DESCRIPTION =
  "Small caps generator for small caps copy and paste, small caps fonts and small caps text online free.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/small-caps-generator",
    ogImage: "/og/small-caps-generator.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function SmallCapsGeneratorPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(SMALL_CAPS_FAQ_ITEMS)} />
      <ToolLandingPage slug="small-caps-generator" hideHeroIntro>
        <SmallCapsContent />
      </ToolLandingPage>
    </>
  );
}
