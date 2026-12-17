import type { Metadata } from "next";
import { ToolLandingPage } from "@/components/ToolLandingPage";
import {
  MonospaceContent,
  MONOSPACE_FAQ_ITEMS,
} from "@/components/MonospaceContent";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildFaqSchema } from "@/lib/seo/schema";

const PAGE_TITLE = "Monospace Font Generator: Typewriter Font Copy and Paste";
const PAGE_DESCRIPTION =
  "Monospace font generator for typewriter font copy and paste, typewriter text and monospace text styles.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/monospace-font-generator",
    ogImage: "/og/monospace-font-generator.png",
  }),
  title: { absolute: PAGE_TITLE },
};

export default function MonospaceFontGeneratorPage() {
  return (
    <>
      <JsonLd data={buildFaqSchema(MONOSPACE_FAQ_ITEMS)} />
      <ToolLandingPage slug="monospace-font-generator" hideHeroIntro>
        <MonospaceContent />
      </ToolLandingPage>
    </>
  );
}
