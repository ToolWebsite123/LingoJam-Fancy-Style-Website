import Link from "next/link";
import { ArrowRight, Copy, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GamingNameGenerator } from "@/components/GamingNameGenerator";
import { CursiveAlphabet } from "@/components/CursiveAlphabet";
import { CursiveTool } from "@/components/CursiveTool";
import { RelatedTools } from "@/components/RelatedTools";
import {
  FREEFIRE_FILTER_GROUPS,
  FREEFIRE_STYLE_IDS,
} from "@/lib/freefire/freefire";
import { PUBG_FILTER_GROUPS, PUBG_STYLE_IDS } from "@/lib/pubg/pubg";
import { ROBLOX_FILTER_GROUPS, ROBLOX_STYLE_IDS } from "@/lib/roblox/roblox";
import { GAMINGNICK_FILTER_GROUPS, GAMINGNICK_STYLE_IDS } from "@/lib/gamingnick/gamingnick";
import { CLAN_FILTER_GROUPS, CLAN_STYLE_IDS } from "@/lib/clan/clan";
import { JsonLd } from "@/components/JsonLd";
import {
  getGamingPageConfig,
  type Phase4GamingSlug,
} from "@/content/tools/phase4-gaming";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getToolByUrl } from "@/lib/constants/tools";
import { buildWebApplicationSchema } from "@/lib/seo/schema";

interface GamingLandingPageProps {
  slug: Phase4GamingSlug;
}

/**
 * PRD Section 7 & 11.2 — Reusable Dedicated Gaming Name Generator Page Template.
 */
export function GamingLandingPage({ slug }: GamingLandingPageProps) {
  const config = getGamingPageConfig(slug);

  const relatedTools = config.relatedToolUrls
    .map((url) => getToolByUrl(url))
    .filter(
      (tool): tool is NonNullable<typeof tool> =>
        tool !== undefined && tool.isLive && tool.url !== config.url,
    );

  if (slug === "free-fire-stylish-name" || slug === "pubg-stylish-name" || slug === "roblox-username-generator" || slug === "gaming-name-generator" || slug === "clan-name-generator") {
    const isPubg = slug === "pubg-stylish-name";
    const isRoblox = slug === "roblox-username-generator";
    const isGamingNick = slug === "gaming-name-generator";
    const isClan = slug === "clan-name-generator";
    const styleIds = isClan ? CLAN_STYLE_IDS : isGamingNick ? GAMINGNICK_STYLE_IDS : isRoblox ? ROBLOX_STYLE_IDS : isPubg ? PUBG_STYLE_IDS : FREEFIRE_STYLE_IDS;
    const filterGroups = isClan ? CLAN_FILTER_GROUPS : isGamingNick ? GAMINGNICK_FILTER_GROUPS : isRoblox ? ROBLOX_FILTER_GROUPS : isPubg ? PUBG_FILTER_GROUPS : FREEFIRE_FILTER_GROUPS;
    return (
      <div className="fancy-v3 w-full bg-bg-main">
        <JsonLd
          data={buildWebApplicationSchema({
            name: `${config.shortTitle} — ${BRAND_CONFIG.name}`,
            description: config.seoDescription,
            path: config.url,
          })}
        />
        <section
          aria-labelledby="hero-heading"
          data-testid="hero-band"
          className="fancy-hero-band relative overflow-hidden text-white"
        >
          <div aria-hidden="true" className="fancy-hero-dots pointer-events-none absolute inset-0" />
          <div aria-hidden="true" className="pointer-events-none absolute -top-24 right-[8%] h-56 w-56 rounded-full bg-[#D94678]/40 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 left-[4%] h-56 w-56 rounded-full bg-[#F294B4]/30 blur-3xl" />
          <div className="relative mx-auto max-w-[1200px] px-4 pt-3 pb-3.5 sm:px-6 sm:pt-3.5 sm:pb-4">
            <div className="[&_a]:text-white/75 [&_a:hover]:text-white [&_span]:text-white/90">
              <Breadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: config.shortTitle, href: config.url },
                ]}
              />
            </div>
            <div className="mx-auto mt-1.5 max-w-3xl space-y-2 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {styleIds.length}{" "}
                  <span className="hidden min-[420px]:inline">Copy-Paste </span>
                  Styles · 24 Image Fonts
                  <span className="hidden min-[420px]:inline"> · No Sign-up</span>
                </span>
              </span>
              <h1 id="hero-heading" className="font-display text-[30px] leading-[1.05] font-bold tracking-[-0.025em] sm:text-[44px]">
                {isClan ? "Clan Name" : isGamingNick ? "Gaming Nickname" : isRoblox ? "Roblox Username" : isPubg ? "PUBG & BGMI Stylish Name" : "Free Fire Stylish Name"}{" "}
                <span className="fancy-gradient-word">Generator</span>
              </h1>
              <p className="mx-auto max-w-xl text-[13px] leading-snug text-white/85 sm:text-[15px]">
                {config.intro}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5 text-xs font-semibold sm:gap-2">
                {[
                  { icon: Zap, label: "Instant preview" },
                  { icon: Copy, label: "One-click copy" },
                  { icon: ShieldCheck, label: "100% free" },
                ].map(({ icon: Icon, label }) => (
                  <span key={label} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[11px] whitespace-nowrap text-white backdrop-blur-sm sm:gap-1.5 sm:px-2.5 sm:text-xs">
                    <Icon className="h-3.5 w-3.5 text-[#FFD7E6]" aria-hidden="true" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
        <CursiveTool
          styleIds={styleIds}
          toolPath={config.url}
          inputPlaceholder={config.inputPlaceholder}
          curatedTitle={config.shortTitle}
          curatedFilterGroups={filterGroups}
          variant={isClan ? "clan" : isGamingNick ? "gamingnick" : isRoblox ? "roblox" : isPubg ? "pubg" : "freefire"}
        />
        <CursiveAlphabet variant={isClan ? "clan" : isGamingNick ? "gamingnick" : isRoblox ? "roblox" : isPubg ? "pubg" : "freefire"} />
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

      <div className="mx-auto max-w-[1280px] px-3 pt-3 sm:px-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: config.shortTitle, href: config.url },
          ]}
        />
      </div>

      <GamingNameGenerator
        defaultCategory={config.defaultCategory}
        defaultCompatTarget={config.defaultCompatTarget}
        inputPlaceholder={config.inputPlaceholder}
      />

      <div className="mx-auto max-w-[680px] px-4 pt-2 pb-14 sm:px-6 sm:pb-20">
        {relatedTools.length > 0 ? (
          <section
            aria-labelledby="related-tools-heading"
            className="space-y-5 border-t border-border-subtle pt-8"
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

