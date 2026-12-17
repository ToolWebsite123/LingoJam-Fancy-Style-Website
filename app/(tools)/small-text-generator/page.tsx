import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import {
  SmallTextContent,
  SMALL_TEXT_FAQ_ITEMS,
} from "@/components/SmallTextContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE =
  "Small Text Generator: Tiny Text Generator, Tiny Font, Small Font";
const PAGE_DESCRIPTION =
  "Small text generator for tiny text, tiny font, superscript, subscript, small font and mini text maker styles.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/small-text-generator",
    ogImage: "/og/small-text-generator.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function SmallTextGeneratorPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(SMALL_TEXT_FAQ_ITEMS)} />
      <ToolLandingPage slug="small-text-generator" hideHeroIntro>
        <SmallTextContent />
      </ToolLandingPage>
    </>
  );
}
