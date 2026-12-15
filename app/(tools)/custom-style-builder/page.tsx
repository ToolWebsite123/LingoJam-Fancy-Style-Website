import type { Metadata } from "next";
import { Copy, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CustomStyleBuilder } from "@/components/CustomStyleBuilder";
import { JsonLd } from "@/components/JsonLd";
import { RelatedTools } from "@/components/RelatedTools";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { BUILDER_BASE_ALPHABET_IDS } from "@/lib/generators/custom-builder";
import { ALL_CURSIVE_DECORATIONS } from "@/lib/cursive/cursiveOptions";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildWebApplicationSchema,
} from "@/lib/seo/schema";

const PAGE_TITLE = `Custom Style Generator – Build Your Own Fancy Text (${BUILDER_BASE_ALPHABET_IDS.length} Alphabets, ${ALL_CURSIVE_DECORATIONS.length} Frames) + 24 PNG Image Fonts`;
const PAGE_DESCRIPTION =
  "Build your own fancy text style: pick a base alphabet, frame, letter spacing, case, stackable underline/strike marks, symbols and digit style — then copy, save, or share your custom style with a link. Free, no sign-up.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/custom-style-builder",
});

export default function CustomStyleBuilderPage() {
  return (
    <div className="fancy-v3 w-full bg-bg-main">
      <JsonLd
        data={buildBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Custom Style Generator", href: "/custom-style-builder" },
        ])}
      />
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} Custom Style Generator`,
          description: PAGE_DESCRIPTION,
          path: "/custom-style-builder",
        })}
      />

      {/* Compact gradient hero (same as Fancy Text Generator page) */}
      <section
        aria-labelledby="hero-heading"
        data-testid="hero-band"
        className="fancy-hero-band relative overflow-hidden text-white"
      >
        <div
          aria-hidden="true"
          className="fancy-hero-dots pointer-events-none absolute inset-0"
        />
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
                {
                  label: "Custom Style Generator",
                  href: "/custom-style-builder",
                },
              ]}
            />
          </div>
          <div className="mx-auto mt-1.5 max-w-3xl space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {BUILDER_BASE_ALPHABET_IDS.length} Base Alphabets ·{" "}
                {ALL_CURSIVE_DECORATIONS.length} Frames · 24 Image Fonts
                <span className="hidden min-[420px]:inline"> · No Sign-up</span>
              </span>
            </span>
            <h1
              id="hero-heading"
              className="font-display text-[30px] leading-[1.05] font-bold tracking-[-0.025em] sm:text-[44px]"
            >
              Custom Style{" "}
              <span className="fancy-gradient-word">Generator</span>
            </h1>
            <p className="mx-auto max-w-xl text-[13px] leading-snug text-white/85 sm:text-[15px]">
              Build your own fancy text: alphabet, frame, letter spacing, case,
              stackable marks and symbols — then copy it, save it, or share it
              with a link.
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
                  <Icon
                    className="h-3.5 w-3.5 text-[#FFD7E6]"
                    aria-hidden="true"
                  />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 pt-5 pb-4 sm:px-6">
        <CustomStyleBuilder showPlatformPreview />
      </div>

      <RelatedTools
        urls={[
          "/fancy-text-generator",
          "/cursive-font-generator",
          "/bold-font-generator",
          "/gothic-font-generator",
          "/bubble-text-generator",
          "/decorated-text-generator",
        ]}
        excludeUrl="/custom-style-builder"
      />
    </div>
  );
}
