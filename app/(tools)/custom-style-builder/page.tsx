import type { Metadata } from "next";
import { Copy, ShieldCheck, Wand2, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CustomStyleBuilder } from "@/components/CustomStyleBuilder";
import { HomeFaqSection } from "@/components/HomeFaqSection";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
  type FaqEntry,
} from "@/lib/seo/schema";

const PAGE_TITLE =
  "Custom Style Builder – Decorated Borders, Prefixes & Symbols";
const PAGE_DESCRIPTION =
  "Build your own decorated fancy Unicode text by combining custom borders, prefixes, suffixes, accent symbols, and stylish alphabets live in your browser.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/custom-style-builder",
});

const BUILDER_FAQS: readonly FaqEntry[] = [
  {
    question: "How does the Custom Style Builder work?",
    answer:
      "Enter any name or short phrase, pick a Unicode letter style (or keep your original script), and mix borders, prefixes, suffixes, and up to 3 accent symbols. Everything updates live and copies in one click.",
  },
  {
    question: "Can I use Custom Style Builder for gaming names and social bios?",
    answer:
      "Yes. You can build custom decorated nicknames for Free Fire, PUBG, BGMI, Roblox, Discord, Instagram, and TikTok using standard Unicode symbols and frames.",
  },
  {
    question: "Does it modify my original text or store what I type?",
    answer:
      "No. Your original input always stays intact while you experiment with styles, and every transformation happens locally inside your browser with zero server storage.",
  },
  {
    question: "Can I combine borders with Urdu, Arabic, or non-Latin names?",
    answer:
      "Absolutely. Choose 'Plain (Keep Original Script)' as your letter style and frame any language cleanly with wings, brackets, prefixes, suffixes, and accent symbols.",
  },
];

export default function CustomStyleBuilderPage() {
  return (
    <div className="w-full bg-bg-main">
      <JsonLd
        data={buildBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Custom Style Builder", href: "/custom-style-builder" },
        ])}
      />
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} Custom Style Builder`,
          description: PAGE_DESCRIPTION,
          path: "/custom-style-builder",
        })}
      />
      <JsonLd data={buildFaqSchema(BUILDER_FAQS)} />

      {/* Clean Airy Editorial Hero Header */}
      <section
        aria-labelledby="hero-heading"
        data-testid="hero-band"
        className="relative overflow-hidden bg-bg-main"
      >
        <div
          aria-hidden="true"
          className="hero-ambient-wave pointer-events-none absolute inset-x-0 top-0 h-full bg-[radial-gradient(ellipse_70%_80%_at_50%_0%,rgba(252,234,241,0.75),transparent_72%)]"
        />

        <div className="relative mx-auto max-w-[1200px] px-4 pt-4 pb-6 sm:px-6 sm:pt-5 sm:pb-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Custom Style Builder", href: "/custom-style-builder" },
            ]}
          />

          <div className="mx-auto mt-3 max-w-2xl space-y-3 text-center sm:mt-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-subtle px-3.5 py-1 text-xs font-semibold text-brand-primary">
                <Wand2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Fancy Text Tools · Custom Borders &amp; Symbols</span>
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-display text-[30px] leading-[1.12] font-bold tracking-[-0.025em] text-text-main sm:text-[42px] lg:text-[46px]"
            >
              Custom Style <span className="text-brand-primary">Builder</span>
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base">
              Mix borders, prefixes, suffixes, accent symbols, and Unicode
              alphabets to craft unique decorated names and headers live.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 pt-0.5 text-xs font-medium text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Zap
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>One-click presets</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Copy
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>Instant copy</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>100% free &amp; browser-based</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Custom Style Builder Workbench */}
      <div className="mx-auto max-w-[1200px] px-4 pt-2 pb-16 sm:px-6 sm:pb-20">
        <CustomStyleBuilder />
      </div>

      {/* Cohesive Editorial FAQ */}
      <div className="editorial-section-perf mx-auto max-w-[1200px] px-4 pb-8 sm:px-6">
        <HomeFaqSection items={BUILDER_FAQS} />
      </div>
    </div>
  );
}

