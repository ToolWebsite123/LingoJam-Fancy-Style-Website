import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { FacebookContent, FACEBOOK_FAQ_ITEMS } from "@/components/FacebookContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE = "Facebook Fonts: Facebook Font Generator Copy and Paste Text";
const PAGE_DESCRIPTION =
  "Facebook fonts copy and paste, facebook font generator for bold facebook text and facebook story text.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/facebook-fonts",
    ogImage: "/og/facebook-fonts.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function FacebookFontsPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(FACEBOOK_FAQ_ITEMS)} />
      <ToolLandingPage slug="facebook-fonts" hideHeroIntro>
        <FacebookContent />
      </ToolLandingPage>
    </>
  );
}
