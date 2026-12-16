import type { Metadata } from "next";
import { Copy, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { RelatedTools } from "@/components/RelatedTools";
import { UrduStylishText } from "@/components/UrduStylishText";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { URDU_VARIANTS } from "@/lib/urdu/urdu";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildWebApplicationSchema,
} from "@/lib/seo/schema";

const PAGE_TITLE = `Urdu Stylish Text Generator – ${URDU_VARIANTS.length} Kashida, Frame & Ornament Styles to Copy & Paste`;
const PAGE_DESCRIPTION =
  "Decorate Urdu names and phrases with kashida (ـ) stretching, royal frames, Islamic ornaments and symbols. RTL editor, honest joining-letter rules, copy-and-paste for WhatsApp, Instagram and Free Fire. Free, no sign-up.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/urdu-stylish-text",
});

export default function UrduStylishTextPage() {
  return (
    <div className="fancy-v3 w-full bg-bg-main">
      <JsonLd
        data={buildBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Urdu Stylish Text Generator", href: "/urdu-stylish-text" },
        ])}
      />
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} Urdu Stylish Text Generator`,
          description: PAGE_DESCRIPTION,
          path: "/urdu-stylish-text",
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
                {
                  label: "Urdu Stylish Text Generator",
                  href: "/urdu-stylish-text",
                },
              ]}
            />
          </div>
          <div className="mx-auto mt-1.5 max-w-3xl space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {URDU_VARIANTS.length} Urdu Styles · Kashida ـ Stretching
                <span className="hidden min-[420px]:inline"> · No Sign-up</span>
              </span>
            </span>
            <h1
              id="hero-heading"
              className="font-display text-[30px] leading-[1.05] font-bold tracking-[-0.025em] sm:text-[44px]"
            >
              Urdu Stylish Text{" "}
              <span className="fancy-gradient-word">Generator</span>
            </h1>
            <p className="mx-auto max-w-xl text-[13px] leading-snug text-white/85 sm:text-[15px]">
              <span dir="rtl" lang="ur">
                اردو نام اور جملے سجائیں
              </span>{" "}
              — stretch joining letters with kashida, add royal frames and
              Islamic ornaments, then copy and paste anywhere.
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
        <UrduStylishText />
      </div>

      <RelatedTools
        urls={[
          "/fancy-text-generator",
          "/decorated-text-generator",
          "/fancy-symbols",
          "/whatsapp-fonts",
          "/free-fire-stylish-name",
          "/bio-builder",
        ]}
        excludeUrl="/urdu-stylish-text"
      />
    </div>
  );
}
