import type { Metadata } from "next";
import { TranslatorPublic } from "@/components/translator/TranslatorPublic";

export const metadata: Metadata = {
  title: "Translator",
  description: "Use this shared translator, or create your own free translator and share it with one link.",
  robots: { index: false, follow: true },
};

export default function TranslatorPage() {
  return <TranslatorPublic />;
}
