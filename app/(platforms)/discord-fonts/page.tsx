import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { DiscordContent, DISCORD_FAQ_ITEMS } from "@/components/DiscordContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE = "Discord Fonts: Discord Fonts Copy and Paste Name Generator";
const PAGE_DESCRIPTION =
  "Discord fonts copy and paste for discord name fonts and discord channel fonts, with discord font commands.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/discord-fonts",
    ogImage: "/og/discord-fonts.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function DiscordFontsPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(DISCORD_FAQ_ITEMS)} />
      <ToolLandingPage slug="discord-fonts" hideHeroIntro>
        <DiscordContent />
      </ToolLandingPage>
    </>
  );
}
