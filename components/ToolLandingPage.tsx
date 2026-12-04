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
 * PRD Section 11.2 — Reusable Dedicated Tool Landing Page Template.
 *
 * Powers all 10 Phase 2 MVP tool pages from one clean, shared layout:
 * 1. Breadcrumbs + BreadcrumbList JSON-LD
 * 2. One H1 + concise original introduction
 * 3. Focused Generate-on-click generator above the fold (2-col animated boxes)
 * 4. Real output examples computed live from TEXT_STYLES
 * 5. How it works & How to use
 * 6. Popular use cases
 * 7. Honest compatibility information & limitations
 * 8. Page-specific FAQs (+ FAQPage JSON-LD)
 * 9. Related live tools (contextual internal links)
 */
export function ToolLandingPage({ slug }: ToolLandingPageProps) {
  const config = getMvpToolConfig(slug);

  // Resolve real output examples directly from the central TEXT_STYLES registry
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

  // Resolve contextual related tools (strictly live routes from Master Tool Registry)
  const relatedTools = config.relatedToolUrls
    .map((url) => getToolByUrl(url))
    .filter(
      (tool): tool is NonNullable<typeof tool> =>
        tool !== undefined && tool.isLive && tool.url !== config.url,
    );

  return (
    <div className="mx-auto max-w-[1000px] space-y-16 px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${config.shortTitle} — ${BRAND_CONFIG.name}`,
          description: config.seoDescription,
          path: config.url,
        })}
      />
      <JsonLd data={buildFaqSchema(config.faqs)} />

      {/* Breadcrumbs + Hero + Tool Interface Above the Fold */}
      <section aria-labelledby="hero-heading" className="space-y-8">
        <div className="mx-auto max-w-[760px] space-y-5">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: config.shortTitle, href: config.url },
            ]}
          />

          <div className="space-y-3 text-center">
            <h1
              id="hero-heading"
              className="font-heading text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl"
            >
              {config.h1}
            </h1>

            <p className="mx-auto max-w-xl text-base leading-relaxed text-text-secondary">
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

      {/* Clean Readable SEO Content Sections (PRD Section 11.2) */}
      <div className="mx-auto max-w-[760px] space-y-12 border-t border-border-subtle/80 pt-12">
        {/* Real Output Examples */}
        <section aria-labelledby="examples-heading" className="space-y-4">
          <h2
            id="examples-heading"
            className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
          >
            Real Output Examples
          </h2>
          <div className="divide-y divide-border-subtle/70 border-y border-border-subtle/70">
            {realExamples.map((example) => (
              <div
                key={example.styleId}
                className="flex flex-col gap-1.5 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <div className="shrink-0 text-xs text-text-secondary">
                  <span className="font-medium text-text-main">
                    {example.styleName}
                  </span>{" "}
                  <span>(&ldquo;{example.input}&rdquo;)</span>
                </div>
                <p className="font-unicode-preview text-lg text-text-main sm:text-right sm:text-xl">
                  {example.output}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section aria-labelledby="how-it-works-heading" className="space-y-4">
          <h2
            id="how-it-works-heading"
            className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
          >
            How the {config.shortTitle} Works
          </h2>
          {config.howItWorks.map((paragraph) => (
            <p
              key={paragraph}
              className="text-sm leading-relaxed text-text-secondary sm:text-base"
            >
              {paragraph}
            </p>
          ))}
        </section>

        {/* How to Use */}
        <section aria-labelledby="how-to-use-heading" className="space-y-4">
          <h2
            id="how-to-use-heading"
            className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
          >
            How to Use This Tool
          </h2>
          <ol className="list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-text-secondary sm:text-base">
            {config.howToUse.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        {/* Use Cases */}
        <section aria-labelledby="use-cases-heading" className="space-y-4">
          <h2
            id="use-cases-heading"
            className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
          >
            Popular Use Cases
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-secondary sm:text-base">
            {config.useCases.map((useCase) => (
              <li key={useCase}>{useCase}</li>
            ))}
          </ul>
        </section>

        {/* Compatibility & Limitations */}
        <section aria-labelledby="compatibility-heading" className="space-y-4">
          <h2
            id="compatibility-heading"
            className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
          >
            Compatibility &amp; Limitations
          </h2>
          <div className="space-y-3">
            {config.compatibility.map((item) => (
              <p
                key={item}
                className="text-sm leading-relaxed text-text-secondary sm:text-base"
              >
                {item}
              </p>
            ))}
          </div>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-secondary sm:text-base">
            {config.limitations.map((limitation) => (
              <li key={limitation}>{limitation}</li>
            ))}
          </ul>
        </section>

        {/* Page-Specific FAQs */}
        <FAQSection items={config.faqs} />

        {/* Related Live Tools (Contextual Internal Links) */}
        {relatedTools.length > 0 ? (
          <section
            aria-labelledby="related-tools-heading"
            className="space-y-4 border-t border-border-subtle/80 pt-10"
          >
            <h2
              id="related-tools-heading"
              className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
            >
              Related Tools
            </h2>
            <ul className="divide-y divide-border-subtle/70 border-y border-border-subtle/70">
              {relatedTools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.url}
                    className="group flex min-h-12 items-center justify-between gap-4 py-3.5 transition-colors hover:text-brand-primary-soft"
                  >
                    <div className="min-w-0">
                      <span className="block font-heading text-sm font-semibold text-text-main transition-colors group-hover:text-brand-primary-soft sm:text-base">
                        {tool.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-text-secondary sm:text-sm">
                        {tool.shortDescription}
                      </span>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-text-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary-soft"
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
