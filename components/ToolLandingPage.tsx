import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { FAQSection } from "@/components/FAQSection";
import { JsonLd } from "@/components/JsonLd";
import type { PlatformPreviewMode } from "@/components/PlatformPreview";

const CompatibilityChecker = dynamic(() =>
  import("@/components/CompatibilityChecker").then(
    (mod) => mod.CompatibilityChecker,
  ),
);

const CustomStyleBuilder = dynamic(() =>
  import("@/components/CustomStyleBuilder").then(
    (mod) => mod.CustomStyleBuilder,
  ),
);

const PlatformPreview = dynamic(() =>
  import("@/components/PlatformPreview").then((mod) => mod.PlatformPreview),
);

const ZalgoGlitchTool = dynamic(() =>
  import("@/components/MergedToolPanels").then((mod) => mod.ZalgoGlitchTool),
);

const MirrorReverseTool = dynamic(() =>
  import("@/components/MergedToolPanels").then(
    (mod) => mod.MirrorReverseTool,
  ),
);

const SymbolLibrary = dynamic(() =>
  import("@/components/MergedToolPanels").then((mod) => mod.SymbolLibrary),
);

const InstagramBioSection = dynamic(() =>
  import("@/components/MergedToolPanels").then(
    (mod) => mod.InstagramBioSection,
  ),
);
import {
  getStyleToolConfig,
  type LiveStyleToolSlug,
} from "@/content/tools";
import type { CompatibilityTargetId } from "@/types/compatibility";

const PLATFORM_PREVIEW_BY_SLUG: Partial<
  Record<
    LiveStyleToolSlug,
    { mode: PlatformPreviewMode; compatTarget: CompatibilityTargetId }
  >
> = {
  "instagram-fonts": { mode: "instagram-caption", compatTarget: "instagram" },
  "discord-fonts": { mode: "discord-profile", compatTarget: "discord" },
  "tiktok-fonts": { mode: "tiktok-bio", compatTarget: "android" },
  "whatsapp-fonts": { mode: "whatsapp", compatTarget: "android" },
  "facebook-fonts": { mode: "facebook", compatTarget: "windows" },
  "x-fonts": { mode: "x-profile", compatTarget: "iphone" },
};
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getToolByUrl } from "@/lib/constants/tools";
import {
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/seo/schema";
import { getStyleById } from "@/lib/unicode/registry";

interface ToolLandingPageProps {
  slug: LiveStyleToolSlug;
}

/**
 * PRD Section 11.2 — Reusable Dedicated Tool Landing Page Template.
 * Compact accent hero band, live tool workspace above the fold, and
 * calm ~680px editorial SEO sections below.
 */
export function ToolLandingPage({ slug }: ToolLandingPageProps) {
  const config = getStyleToolConfig(slug);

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
    <div className="w-full">
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${config.shortTitle} — ${BRAND_CONFIG.name}`,
          description: config.seoDescription,
          path: config.url,
        })}
      />
      <JsonLd data={buildFaqSchema(config.faqs)} />

      {/* Compact Accent Hero Band */}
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

      {/* Clean Breadcrumb Bar */}
      <div className="mx-auto max-w-[1280px] px-3 pt-3 sm:px-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: config.shortTitle, href: config.url },
          ]}
        />
      </div>

      {/* Live Tool Workspace — merged/differentiated pages get dedicated panels */}
      {slug === "zalgo-text-generator" ? (
        <ZalgoGlitchTool placeholder={config.inputPlaceholder} />
      ) : slug === "mirror-text-generator" ? (
        <MirrorReverseTool placeholder={config.inputPlaceholder} />
      ) : slug === "fancy-symbols" ? (
        <SymbolLibrary />
      ) : (
        <FancyTextGenerator
          styleIds={config.styleIds}
          inputPlaceholder={config.inputPlaceholder}
          curatedTitle={config.shortTitle}
          toolPath={config.url}
        />
      )}

      {/* Small Text <-> Small Caps cross-link (differentiated pages) */}
      {slug === "small-text-generator" ? (
        <p className="mx-auto max-w-[1000px] px-3 pb-8 text-center text-sm text-text-secondary sm:px-6">
          Looking for small capitals instead?{" "}
          <Link
            href="/small-caps-generator"
            className="font-semibold text-brand-primary hover:underline"
          >
            Try Small Caps Generator →
          </Link>
        </p>
      ) : slug === "small-caps-generator" ? (
        <p className="mx-auto max-w-[1000px] px-3 pb-8 text-center text-sm text-text-secondary sm:px-6">
          Looking for superscript?{" "}
          <Link
            href="/small-text-generator"
            className="font-semibold text-brand-primary hover:underline"
          >
            Try Small Text →
          </Link>
        </p>
      ) : null}

      {/* Instagram Bio Fonts section (merged from the old bio page) */}
      {slug === "instagram-fonts" ? <InstagramBioSection /> : null}

      {/* Platform Preview & Honest Compatibility Checker on Platform Tool Pages (PRD Section 5.1 & 5.2) */}
      {PLATFORM_PREVIEW_BY_SLUG[slug] ? (
        <div className="mx-auto max-w-[1280px] space-y-6 px-3 pb-10 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PlatformPreview
              defaultPlatform={PLATFORM_PREVIEW_BY_SLUG[slug]!.mode}
              initialText={config.examplePhrases[0] ?? "LingoJam Studio"}
            />
            <CompatibilityChecker
              defaultTarget={PLATFORM_PREVIEW_BY_SLUG[slug]!.compatTarget}
              initialText={realExamples[0]?.output ?? "𝐋𝐢𝐧𝐠𝐨𝐉𝐚𝐦"}
            />
          </div>
        </div>
      ) : null}

      {slug === "decorated-text-generator" ? (
        <div className="mx-auto max-w-[1000px] px-3 pb-10 sm:px-6">
          <CustomStyleBuilder />
        </div>
      ) : null}

      {/* Calm Editorial SEO Content Sections (~680px max width) */}
      <div className="editorial-section-perf mx-auto max-w-[680px] space-y-16 border-t border-border-subtle/80 px-4 pt-14 pb-16 sm:px-6 sm:pb-24">
        {/* Real Output Examples (not on the symbol-library page) */}
        {slug !== "fancy-symbols" ? (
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
        ) : null}

        {/* How to Use — 3-step horizontal row */}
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
                  className="font-heading block text-4xl font-extrabold tracking-tight text-brand-primary"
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

        {/* Old English section (merged Old English page) */}
        {slug === "gothic-font-generator" ? (
          <section aria-labelledby="old-english-heading" className="space-y-4">
            <h2
              id="old-english-heading"
              className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
            >
              Old English Text in Gothic Fraktur Style
            </h2>
            <p className="text-sm leading-[1.75] text-text-secondary sm:text-base">
              Old English lettering and Gothic text are the same visual style:
              the blackletter Fraktur alphabet used in medieval manuscripts,
              newspaper mastheads, and tattoo lettering. Type above to create
              old english text in regular Gothic, Bold Fraktur, and
              Double-Struck variants, then copy it into names, bios, and
              titles. Note this changes how letters look — it does not
              translate modern English into the historical Anglo-Saxon
              language.
            </p>
          </section>
        ) : null}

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
  );
}
