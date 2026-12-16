import type { Metadata } from "next";
import { PageHero } from "@/components/translator/shared";
import { TranslatorBrowse } from "@/components/translator/TranslatorBrowse";

export const metadata: Metadata = {
  title: "Browse Translators – UwU, Leet, Pirate & More",
  description:
    "Browse sample translators and your own saved translators, or create a new translator with your own words and share it with one link.",
  alternates: { canonical: "/translators" },
};

export default function TranslatorsPage() {
  return (
    <>
      <PageHero
        title="Browse Translators"
        sub="Try a sample translator, open one you saved, or create your own and share it with one link."
      />
      <TranslatorBrowse />
    </>
  );
}
