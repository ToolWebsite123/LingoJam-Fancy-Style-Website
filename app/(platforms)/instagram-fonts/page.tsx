import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { InstagramContent, INSTAGRAM_FAQ_ITEMS } from "@/components/InstagramContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE = "Instagram Fonts: Instagram Font Generator Copy and Paste";
const PAGE_DESCRIPTION =
  "Instagram fonts for instagram bio fonts, insta fonts, ig fonts and fonts for instagram copy and paste text.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/instagram-fonts",
    ogImage: "/og/instagram-fonts.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function InstagramFontsPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(INSTAGRAM_FAQ_ITEMS)} />
      <ToolLandingPage slug="instagram-fonts" hideHeroIntro>
        <InstagramContent />
      </ToolLandingPage>
    </>
  );
}
