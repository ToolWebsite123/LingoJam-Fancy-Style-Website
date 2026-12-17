import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { XContent, X_FAQ_ITEMS } from "@/components/XContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE = "Twitter Fonts: Twitter Font Generator Copy and Paste Text";
const PAGE_DESCRIPTION =
  "Twitter fonts copy and paste for twitter name font and fonts for twitter, with twitter bold text and twitter italics.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/x-fonts",
    ogImage: "/og/x-fonts.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function XFontsPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(X_FAQ_ITEMS)} />
      <ToolLandingPage slug="x-fonts" hideHeroIntro>
        <XContent />
      </ToolLandingPage>
    </>
  );
}
