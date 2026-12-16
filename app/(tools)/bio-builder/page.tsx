import type { Metadata } from "next";
import { Copy, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { BioBuilder } from "@/components/BioBuilder";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { RelatedTools } from "@/components/RelatedTools";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { BIO_PLATFORMS, BIO_PRESETS } from "@/lib/bio/builder";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildWebApplicationSchema,
} from "@/lib/seo/schema";

const PAGE_TITLE = `Bio Builder – Line-by-Line Fancy Bio Generator for Instagram, TikTok & Free Fire (${BIO_PRESETS.length} Presets)`;
const PAGE_DESCRIPTION =
  "Build a stylish bio line by line: per-line fancy fonts, emoji and symbol picker, dividers, live platform preview and honest character counters for Instagram, TikTok, Free Fire, Discord, X, Facebook and WhatsApp. Free, no sign-up.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/bio-builder",
});

export default function BioBuilderPage() {
  return (
    <div className="fancy-v3 w-full bg-bg-main">
      <JsonLd
        data={buildBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Bio Builder", href: "/bio-builder" },
        ])}
      />
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} Bio Builder`,
          description: PAGE_DESCRIPTION,
          path: "/bio-builder",
        })}
      />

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
                { label: "Bio Builder", href: "/bio-builder" },
              ]}
            />
          </div>
          <div className="mx-auto mt-1.5 max-w-3xl space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {BIO_PLATFORMS.length} Platforms · {BIO_PRESETS.length} Presets
                <span className="hidden min-[420px]:inline"> · No Sign-up</span>
              </span>
            </span>
            <h1
              id="hero-heading"
              className="font-display text-[30px] leading-[1.05] font-bold tracking-[-0.025em] sm:text-[44px]"
            >
              Bio <span className="fancy-gradient-word">Builder</span>
            </h1>
            <p className="mx-auto max-w-xl text-[13px] leading-snug text-white/85 sm:text-[15px]">
              Build your bio line by line — fancy font per line, emoji,
              dividers and a live preview with the real character limit for
              Instagram, TikTok, Free Fire and more.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5 text-xs font-semibold sm:gap-2">
              {[
                { icon: Zap, label: "Live preview" },
                { icon: Copy, label: "Copy whole bio" },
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
        <BioBuilder />
      </div>

      <RelatedTools
        urls={[
          "/instagram-fonts",
          "/tiktok-fonts",
          "/free-fire-stylish-name",
          "/fancy-text-generator",
          "/urdu-stylish-text",
          "/custom-style-builder",
        ]}
        excludeUrl="/bio-builder"
      />
    </div>
  );
}
