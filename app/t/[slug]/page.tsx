import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  TranslatorPublicView, type RelatedTranslator,
} from "@/components/translator/TranslatorPublic";
import { getTranslator, relatedTranslators } from "@/lib/translator/db";
import { buildCanonicalUrl, buildPageMetadata, safeJsonLdStringify } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const published = await getTranslator(slug).catch(() => null);
  if (!published) {
    return { title: "Translator Not Found", robots: { index: false, follow: true } };
  }
  const { def } = published;
  const title = `${def.name} Translator – ${def.lang1} to ${def.lang2}`;
  const description = (def.description || def.subtitle
    || `Translate ${def.lang1} to ${def.lang2} with the ${def.name} translator. Free, instant, no sign-up.`).slice(0, 300);
  return buildPageMetadata({
    title, description, path: `/t/${slug}`, noIndex: def.isPrivate,
  });
}

export default async function PublishedTranslatorPage({ params }: Props) {
  const { slug } = await params;
  const published = await getTranslator(slug).catch(() => null);
  if (!published) notFound();
  const { def } = published;
  // Views are counted client-side (once per browser per 24h) via
  // POST /api/translators/[slug]/view — no server increment on render.
  const related = (await relatedTranslators(slug, def.category, 6).catch(
    () => [],
  )) as RelatedTranslator[];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${def.name} Translator`,
    description: def.description || def.subtitle,
    url: buildCanonicalUrl(`/t/${slug}`),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }} />
      <TranslatorPublicView def={def} slug={slug} isOfficial={published.isOfficial}
        views={published.views} related={related} />
    </>
  );
}
