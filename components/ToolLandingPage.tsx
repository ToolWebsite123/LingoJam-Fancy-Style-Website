import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { FAQSection } from "@/components/FAQSection";
import { JsonLd } from "@/components/JsonLd";
import { getMvpToolConfig, type MvpToolSlug } from "@/content/tools/mvp-tools";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getToolByUrl } from "@/lib/constants/tools";
import {
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/seo/schema";
import { getStyleById } from "@/lib/unicode/registry";

interface ToolLandingPageProps {
  slug: MvpToolSlug;
}

/**
 * PRD v1.5 Section 11.2 — Reusable Dedicated Tool Landing Page Template.
 * Shares the exact warm off-white, soft hero radial glow, command-bar input,
 * minimalist single-container row list, and calm ~680px editorial typography.
 */
export function ToolLandingPage({ slug }: ToolLandingPageProps) {
  const config = getMvpToolConfig(slug);

  const primaryStyles = config.styleIds
    .slice(0, 3)
    .map((id) => getStyleById(id))
    .filter((style): style is NonNullable<typeof style> => Boolean(style));

  const realExamples = primaryStyles.map((style, index) => {
    const sample =
      config.examplePhrases[index] ?? config.examplePhrases[0] ?? "Fancy Text";
    return {
      styleId: style.id,
      styleName: style.name,
      input: sample,
      output: style.transform(sample),
    };
  });

  const relatedTools = config.relatedToolUrls
    .map((url) => getToolByUrl(url))
    .filter(
      (tool): tool is NonNullable<typeof tool> =>
        tool !== undefined && tool.isLive && tool.url !== config.url,
    );

  return (
    <div className="relative overflow-x-clip">
      {/* Subtle hero radial glow matching the homepage */}
      <div
        aria-hidden="true"
        className="hero-radial-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px]"
      />

      <div className="mx-auto max-w-[960px] space-y-20 px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-24">
        <JsonLd
          data={buildWebApplicationSchema({
            name: `${config.shortTitle} — ${BRAND_CONFIG.name}`,
            description: config.seoDescription,
            path: config.url,
          })}
        />
        <JsonLd data={buildFaqSchema(config.faqs)} />

        {/* Breadcrumbs + Editorial Hero + Command Bar Generator */}
        <section aria-labelledby="hero-heading" className="space-y-8 sm:space-y-10">
          <div className="mx-auto max-w-[740px] space-y-5">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: config.shortTitle, href: config.url },
              ]}
            />

            <div className="space-y-3.5 text-center">
              <h1
                id="hero-heading"
                className="font-heading text-[34px] leading-[1.08] font-extrabold tracking-[-0.03em] text-text-main sm:text-[48px]"
              >
                {config.h1}
              </h1>

              <p className="mx-auto max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
                {config.intro}
              </p>
            </div>
          </div>

          <FancyTextGenerator
            styleIds={config.styleIds}
            showCategoryTabs={false}
            inputPlaceholder={config.inputPlaceholder}
            toolPath={config.url}
          />
        </section>

        {/* Calm Editorial SEO Content Sections (~680px max width) */}
        <div className="mx-auto max-w-[680px] space-y-16 border-t border-border-subtle/80 pt-14">
          {/* Real Output Examples */}
          <section aria-labelledby="examples-heading" className="space-y-4">
            <h2
              id="examples-heading"
              className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
            >
              Real Output Examples
            </h2>
            <div className="divide-y divide-border-subtle border-y border-border-subtle">
              {realExamples.map((example) => (
                <div
                  key={example.styleId}
                  className="flex flex-col gap-1.5 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <div className="shrink-0 text-xs text-text-secondary">
                    <span className="font-semibold tracking-[0.06em] text-text-main uppercase">
                      {example.styleName}
                    </span>{" "}
                    <span>(&ldquo;{example.input}&rdquo;)</span>
                  </div>
                  <p className="font-unicode-preview text-xl text-text-main sm:text-right sm:text-2xl">
                    {example.output}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* How to Use — 3-step horizontal row with Instrument Serif numerals */}
          <section aria-labelledby="how-to-use-heading" className="space-y-7">
            <h2
              id="how-to-use-heading"
              className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
            >
              How to Use This Tool
            </h2>
            <ol className="grid grid-cols-1 gap-7 sm:grid-cols-3">
              {config.howToUse.slice(0, 3).map((step, index) => (
                <li key={step} className="space-y-2">
                  <span
                    aria-hidden="true"
                    className="font-display block text-5xl leading-none text-brand-primary"
                  >
                    0{index + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-text-secondary">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* How It Works */}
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

          {/* Use Cases */}
          <section aria-labelledby="use-cases-heading" className="space-y-4">
            <h2
              id="use-cases-heading"
              className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
            >
              Popular Use Cases
            </h2>
            <ul className="list-disc space-y-2.5 pl-5 text-sm leading-[1.7] text-text-secondary sm:text-base">
              {config.useCases.map((useCase) => (
                <li key={useCase}>{useCase}</li>
              ))}
            </ul>
          </section>

          {/* Compatibility & Limitations */}
          <section aria-labelledby="compatibility-heading" className="space-y-4">
            <h2
              id="compatibility-heading"
              className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
            >
              Compatibility &amp; Limitations
            </h2>
            <div className="space-y-3">
              {config.compatibility.map((item) => (
                <p
                  key={item}
                  className="text-sm leading-[1.75] text-text-secondary sm:text-base"
                >
                  {item}
                </p>
              ))}
            </div>
            <ul className="list-disc space-y-2.5 pl-5 text-sm leading-[1.7] text-text-secondary sm:text-base">
              {config.limitations.map((limitation) => (
                <li key={limitation}>{limitation}</li>
              ))}
            </ul>
          </section>

          {/* Page-Specific FAQs */}
          <FAQSection items={config.faqs} />

          {/* Related Live Tools */}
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
    </div>
  );
}
