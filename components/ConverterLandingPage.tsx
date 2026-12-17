import { Copy, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ConverterToolClient } from "@/components/ConverterToolClient";
import { JsonLd } from "@/components/JsonLd";
import { BinaryTool } from "@/components/BinaryTool";
import { MorseTool } from "@/components/MorseTool";
import { PigLatinTool } from "@/components/PigLatinTool";
import { TextRepeaterTool } from "@/components/TextRepeaterTool";
import { RelatedTools } from "@/components/RelatedTools";
import {
  getTranslatorPageConfig,
  type Phase5TranslatorSlug,
} from "@/content/tools/phase5-translators";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildWebApplicationSchema } from "@/lib/seo/schema";

interface ConverterLandingPageProps {
  slug: Phase5TranslatorSlug;
  children?: React.ReactNode;
}

/**
 * PRD Section 6 & 11.2 — Reusable Dedicated Translator & Converter Landing Page.
 */
export function ConverterLandingPage({ slug, children }: ConverterLandingPageProps) {
  const config = getTranslatorPageConfig(slug);


  if (slug === "morse-code-translator" || slug === "pig-latin-translator" || slug === "binary-text-converter" || slug === "text-repeater") {
    const isMorse = slug === "morse-code-translator";
    const isBinary = slug === "binary-text-converter";
    const isRepeater = slug === "text-repeater";
    return (
      <div className="fancy-v3 w-full bg-bg-main">
        <JsonLd data={buildWebApplicationSchema({ name: `${config.shortTitle} — ${BRAND_CONFIG.name}`, description: config.seoDescription, path: config.url })} />
        <section aria-labelledby="hero-heading" data-testid="hero-band" className="fancy-hero-band relative overflow-hidden text-white">
          <div aria-hidden="true" className="fancy-hero-dots pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-[1200px] px-4 pt-3 pb-3.5 sm:px-6 sm:pt-3.5 sm:pb-4">
            <div className="[&_a]:text-white/75 [&_a:hover]:text-white [&_span]:text-white/90">
              <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: config.shortTitle, href: config.url }]} />
            </div>
            <div className="mx-auto mt-1.5 max-w-3xl space-y-2 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{isRepeater ? "Up to 50,000 Repeats · Fit Checker" : isBinary ? "6 Formats · UTF-8 + File Upload" : isMorse ? "22 Morse Styles · Audio + Flash" : "4 Dialects · Listen + Practice"} · 24 Image Fonts<span className="hidden min-[420px]:inline"> · No Sign-up</span></span>
              </span>
              <h1 id="hero-heading" className="font-display text-[30px] leading-[1.05] font-bold tracking-[-0.025em] sm:text-[44px]">
                {isRepeater ? "Text" : isBinary ? "Binary Text" : isMorse ? "Morse Code" : "Pig Latin"} <span className="fancy-gradient-word">{isRepeater ? "Repeater" : isBinary ? "Converter" : "Translator"}</span>
              </h1>
              {children ? null : <p className="mx-auto max-w-xl text-[13px] leading-snug text-white/85 sm:text-[15px]">{config.intro}</p>}
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5 text-xs font-semibold sm:gap-2">
                {[{icon:Zap,label:"Instant preview"},{icon:Copy,label:"One-click copy"},{icon:ShieldCheck,label:"100% free"}].map(({icon:Icon,label})=>(
                  <span key={label} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[11px] whitespace-nowrap text-white backdrop-blur-sm sm:gap-1.5 sm:px-2.5 sm:text-xs">
                    <Icon className="h-3.5 w-3.5 text-[#FFD7E6]" aria-hidden="true" />{label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
        <div id="tool" className="scroll-mt-24">{isRepeater ? <TextRepeaterTool /> : isBinary ? <BinaryTool /> : isMorse ? <MorseTool /> : <PigLatinTool />}</div>
        {children}
        <RelatedTools urls={config.relatedToolUrls} excludeUrl={config.url} />
      </div>
    );
  }

  return (
    <div className="w-full">
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${config.shortTitle} — ${BRAND_CONFIG.name}`,
          description: config.seoDescription,
          path: config.url,
        })}
      />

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

      <RelatedTools urls={config.relatedToolUrls} excludeUrl={config.url} />
    </div>
  );
}

