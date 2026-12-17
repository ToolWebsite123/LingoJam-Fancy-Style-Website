import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { BubbleContent, BUBBLE_FAQ_ITEMS } from "@/components/BubbleContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE = "Bubble Text Generator: Circle Fonts Copy and Paste Online";
const PAGE_DESCRIPTION =
  "Bubble text generator free for circle font copy and paste, circle text, small circle text and circle fonts online.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/bubble-text-generator",
    ogImage: "/og/bubble-text-generator.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function BubbleTextGeneratorPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(BUBBLE_FAQ_ITEMS)} />
      <ToolLandingPage slug="bubble-text-generator" hideHeroIntro>
        <BubbleContent />
      </ToolLandingPage>
    </>
  );
}
