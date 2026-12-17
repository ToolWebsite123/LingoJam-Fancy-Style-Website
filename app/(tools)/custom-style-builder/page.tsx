import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import {
  CustomStyleContent,
  CUSTOM_STYLE_FAQ_ITEMS,
} from "@/components/CustomStyleContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE = "Font Maker: Custom Font Creator Copy and Paste Online Free";
const PAGE_DESCRIPTION =
  "Font maker for custom fonts copy and paste, stylish font maker styles and custom font copy paste online free.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/custom-style-builder",
    ogImage: "/og/custom-style-builder.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function CustomStyleBuilderPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(CUSTOM_STYLE_FAQ_ITEMS)} />
      <ToolLandingPage slug="custom-style-builder" hideHeroIntro>
        <CustomStyleContent />
      </ToolLandingPage>
    </>
  );
}
