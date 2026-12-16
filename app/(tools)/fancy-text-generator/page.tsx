import type { Metadata } from "next";
import { Copy, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CursiveAlphabet } from "@/components/CursiveAlphabet";
import { FancyGeneratorWithPreview } from "@/components/FancyGeneratorWithPreview";
import { RelatedTools } from "@/components/RelatedTools";
import { FancyContent, FANCY_FAQ_ITEMS } from "@/components/FancyContent";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { TEXT_STYLES } from "@/lib/unicode/registry";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/seo/schema";

const STYLE_COUNT = TEXT_STYLES.length;

const PAGE_TITLE =
  "Fancy Text Generator: Cool Fonts, Cute Fonts Copy and Paste";
const PAGE_DESCRIPTION =
  "Fancy text generator with cool fonts, cute fonts and fancy letters: pick a style, copy it and paste it anywhere.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: "/fancy-text-generator",
  }),
  // Exact meta title from Max's content; no layout brand suffix.
  title: { absolute: PAGE_TITLE },
};

export default function FancyTextGeneratorPage() {
  return (
    <div className="fancy-v3 w-full bg-bg-main">
      <JsonLd
        data={buildBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Fancy Text Generator", href: "/fancy-text-generator" },
        ])}
      />
      <JsonLd data={buildFaqSchema(FANCY_FAQ_ITEMS)} />
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} Fancy Text Generator`,
          description: PAGE_DESCRIPTION,
          path: "/fancy-text-generator",
        })}
      />

      {/* Compact gradient hero */}
      <section
        aria-labelledby="hero-heading"
        data-testid="hero-band"
        className="fancy-hero-band relative overflow-hidden text-white"
      >
        <div aria-hidden="true" className="fancy-hero-dots pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[8%] h-56 w-56 rounded-full bg-[#D94678]/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-[4%] h-56 w-56 rounded-full bg-[#F294B4]/30 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1200px] px-4 pt-3 pb-3.5 sm:px-6 sm:pt-3.5 sm:pb-4">
          <div className="[&_a]:text-white/75 [&_a:hover]:text-white [&_span]:text-white/90">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Fancy Text Generator", href: "/fancy-text-generator" },
              ]}
            />
          </div>

          <div className="mx-auto mt-1.5 max-w-3xl space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {STYLE_COUNT}{" "}
                <span className="hidden min-[420px]:inline">Copy-Paste </span>
                Styles · 24 Image Fonts
                <span className="hidden min-[420px]:inline">
                  {" "}
                  · No Sign-up
                </span>
              </span>
            </span>

            <h1
              id="hero-heading"
              className="font-display text-[30px] leading-[1.05] font-bold tracking-[-0.025em] sm:text-[44px]"
            >
              Fancy Text <span className="fancy-gradient-word">Generator</span>
            </h1>

            <p className="mx-auto max-w-xl text-[13px] leading-snug text-white/85 sm:text-[15px]">
              Type once, get stylish Unicode fonts for Instagram,
              TikTok, Discord, gaming tags, and creative bios — copy in one
              click, or download real fancy display fonts as PNG images.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5 text-xs font-semibold sm:gap-2">
              {[
                { icon: Zap, label: "Instant preview" },
                { icon: Copy, label: "One-click copy" },
                { icon: ShieldCheck, label: "100% free" },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[11px] whitespace-nowrap text-white backdrop-blur-sm sm:gap-1.5 sm:px-2.5 sm:text-xs"
                >
                  <Icon className="h-3.5 w-3.5 text-[#FFD7E6]" aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* Live generator + synced platform preview (shared lifted state) */}
      <FancyGeneratorWithPreview withImageFonts />

      <CursiveAlphabet variant="fancy" />

      <RelatedTools
        urls={[
          "/cursive-font-generator",
          "/bold-font-generator",
          "/italic-font-generator",
          "/instagram-fonts",
          "/discord-fonts",
        ]}
        excludeUrl="/fancy-text-generator"
      />

      <FancyContent />
    </div>
  );
}
