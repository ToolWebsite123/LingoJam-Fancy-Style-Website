import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import { WhatsAppContent, WHATSAPP_FAQ_ITEMS } from "@/components/WhatsAppContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE = "WhatsApp Font Generator: Copy and Paste Stylish Name Text";
const PAGE_DESCRIPTION =
  "WhatsApp font generator copy and paste stylish text, whatsapp small text and symbols for whatsapp status.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/whatsapp-fonts",
    ogImage: "/og/whatsapp-fonts.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function WhatsAppFontsPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(WHATSAPP_FAQ_ITEMS)} />
      <ToolLandingPage slug="whatsapp-fonts" hideHeroIntro>
        <WhatsAppContent />
      </ToolLandingPage>
    </>
  );
}
