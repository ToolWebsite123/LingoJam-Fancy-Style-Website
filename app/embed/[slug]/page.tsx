import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TranslatorPublicView } from "@/components/translator/TranslatorPublic";
import { getTranslator } from "@/lib/translator/db";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const published = await getTranslator(slug).catch(() => null);
  return {
    title: published ? `${published.def.name} Translator (Embed)` : "Translator Not Found",
    robots: { index: false, follow: false },
  };
}

/** Minimal iframe-friendly translator (no site header/footer). */
export default async function EmbedTranslatorPage({ params }: Props) {
  const { slug } = await params;
  const published = await getTranslator(slug).catch(() => null);
  if (!published) notFound();
  return (
    <>
      {/* Hide site chrome inside the iframe */}
      <style>{`body > header, body > footer, [data-testid="site-footer"] { display: none !important; }`}</style>
      <TranslatorPublicView def={published.def} slug={slug} embed isOfficial={published.isOfficial} />
    </>
  );
}
