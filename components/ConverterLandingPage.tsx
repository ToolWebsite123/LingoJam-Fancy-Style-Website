import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ConverterToolClient } from "@/components/ConverterToolClient";
import { FAQSection } from "@/components/FAQSection";
import { JsonLd } from "@/components/JsonLd";
import {
  getTranslatorPageConfig,
  type Phase5TranslatorSlug,
} from "@/content/tools/phase5-translators";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getToolByUrl } from "@/lib/constants/tools";
import { buildFaqSchema, buildWebApplicationSchema } from "@/lib/seo/schema";

interface ConverterLandingPageProps {
  slug: Phase5TranslatorSlug;
}

/**
 * PRD Section 6 & 11.2 — Reusable Dedicated Translator & Converter Landing Page.
 */
export function ConverterLandingPage({ slug }: ConverterLandingPageProps) {
  const config = getTranslatorPageConfig(slug);

  const relatedTools = config.relatedToolUrls
    .map((url) => getToolByUrl(url))
    .filter(
      (tool): tool is NonNullable<typeof tool> =>
        tool !== undefined && tool.isLive && tool.url !== config.url,
    );

  return (
    <div className="w-full">
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${config.shortTitle} — ${BRAND_CONFIG.name}`,
          description: config.seoDescription,
          path: config.url,
        })}
      />
      <JsonLd data={buildFaqSchema(config.faqs)} />

      <section
        aria-labelledby="hero-heading"
        className="hero-accent-band w-full text-white"
      >
        <div className="mx-auto max-w-[1280px] px-4 py-5 text-center sm:px-6 sm:py-6">
          <h1
            id="hero-heading"
            className="font-heading text-[26px] leading-[1.12] font-extrabold tracking-[-0.025em] text-white sm:text-[36px] lg:text-[40px]"
          >
            {config.h1}
          </h1>
          <p className="mx-auto mt-1.5 max-w-2xl text-xs leading-relaxed text-white sm:text-sm">
            {config.intro}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1000px] px-3 pt-3 sm:px-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: config.shortTitle, href: config.url },
          ]}
        />
      </div>

      <ConverterToolClient slug={slug} placeholder={config.inputPlaceholder} />

      <div className="editorial-section-perf mx-auto max-w-[680px] space-y-16 border-t border-border-subtle/80 px-4 pt-14 pb-16 sm:px-6 sm:pb-24">
        <section aria-labelledby="examples-heading" className="space-y-4">
          <h2
            id="examples-heading"
            className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
          >
            Real Examples
          </h2>
          <div className="divide-y divide-border-subtle border-y border-border-subtle">
            {config.examples.map((ex) => (
              <div
                key={ex.input}
                className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <span className="shrink-0 text-xs font-semibold text-text-secondary">
                  {ex.input}
                </span>
                <span className="font-unicode-preview font-mono text-sm break-all text-text-main sm:text-right">
                  {ex.output}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="how-it-works-heading" className="space-y-4">
          <h2
            id="how-it-works-heading"
            className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
          >
            How the {config.shortTitle} Works
          </h2>
          {config.howItWorks.map((paragraph) => (
            <p
              key={paragraph}
              className="text-sm leading-[1.75] text-text-secondary sm:text-base"
            >
              {paragraph}
            </p>
          ))}
        </section>

        <FAQSection items={config.faqs} />

        {relatedTools.length > 0 ? (
          <section
            aria-labelledby="related-tools-heading"
            className="space-y-5 border-t border-border-subtle pt-12"
          >
            <h2
              id="related-tools-heading"
              className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
            >
              Related Tools
            </h2>
            <ul className="divide-y divide-border-subtle border-y border-border-subtle">
              {relatedTools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.url}
                    className="group -mx-3 flex min-h-12 items-center justify-between gap-4 rounded-xl px-3 py-3.5 transition-colors hover:bg-[#F3F1FF]"
                  >
                    <div className="min-w-0">
                      <span className="block font-heading text-sm font-semibold text-text-main transition-colors group-hover:text-brand-primary sm:text-base">
                        {tool.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-text-secondary sm:text-sm">
                        {tool.shortDescription}
                      </span>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-text-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}

