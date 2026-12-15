import type { Metadata } from "next";
import { PageHero } from "@/components/translator/shared";
import { TranslatorEditor } from "@/components/translator/TranslatorEditor";

export const metadata: Metadata = {
  title: "Create Your Own Translator – Free, No Sign-up",
  description:
    "Build your own online translator with your own words, phrases, prefixes and suffixes. Test it live, save it, and share it with one link.",
  alternates: { canonical: "/create-translator" },
};

export default function CreateTranslatorPage() {
  return (
    <>
      <PageHero
        title="Create Your Own Translator"
        sub="Add your own words and phrases, test them live as you type, then share your translator with one link. Free — no account needed."
      />
      <TranslatorEditor />
    </>
  );
}
