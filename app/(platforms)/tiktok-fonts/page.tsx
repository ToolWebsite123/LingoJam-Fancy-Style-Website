import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { TikTokContent, TIKTOK_FAQ_ITEMS } from "@/components/TikTokContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE = "TikTok Fonts: TikTok Font Generator Name Fonts Nickname";
const PAGE_DESCRIPTION =
  "TikTok fonts generator for tiktok name fonts, tiktok nickname text, tiktok caption font and fonts for tiktok name.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/tiktok-fonts",
    ogImage: "/og/tiktok-fonts.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function TikTokFontsPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(TIKTOK_FAQ_ITEMS)} />
      <ToolLandingPage slug="tiktok-fonts" hideHeroIntro>
        <TikTokContent />
      </ToolLandingPage>
    </>
  );
}
