import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Copy,
  ShieldCheck,
  Smartphone,
  Zap,
} from "lucide-react";
import { HomeHeroIllustration } from "@/components/HomeHeroIllustration";
import { HomeHeroTypewriter } from "@/components/HomeHeroTypewriter";
import { HomeContent, HOME_FAQ_ITEMS } from "@/components/HomeContent";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_NAME } from "@/lib/site-config";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/seo/schema";

/* Audit Part 3 exact title/meta (18 Dec 2026). */
const HOMEPAGE_TITLE =
  "LingoJam Online: Free Font Generator to Copy and Paste";
const HOMEPAGE_DESCRIPTION =
  "Type once and copy bold, cursive, gothic, bubble and tiny text for bios, names and chats. Free Unicode font generator, no sign-up or download.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: HOMEPAGE_TITLE,
    description: HOMEPAGE_DESCRIPTION,
    path: "/",
  }),
  // Exact audit title; no layout brand suffix.
  title: { absolute: HOMEPAGE_TITLE },
};

const WHY_CHOOSE_BENEFITS = [
  {
    title: "Instant Results",
    description: "Live output as you type",
    icon: Zap,
  },
  {
    title: "Free to Use",
    description: "No fees or hidden limits",
    icon: ShieldCheck,
  },
  {
    title: "Works in Most Apps",
    description: "Social apps, chats & mobile",
    icon: Smartphone,
  },
  {
    title: "Copy with One Click",
    description: "Paste anywhere immediately",
    icon: Copy,
  },
] as const;


export default function HomePage() {
  return (
    <div className="w-full bg-bg-main">
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_NAME} — Fancy Text & Font Generator`,
          description: HOMEPAGE_DESCRIPTION,
          path: "/",
        })}
      />
      <JsonLd data={buildFaqSchema(HOME_FAQ_ITEMS)} />

      {/* Compact balanced hero: copy left, style-card preview right. */}
      <section aria-labelledby="hero-heading" data-testid="home-hero" className="relative overflow-hidden bg-transparent">
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-[8%] h-72 w-72 rounded-full bg-[#FCEAF1] blur-3xl dark:bg-[#331a27]" />
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-9 px-4 pt-9 pb-12 sm:px-6 sm:pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:pt-14 lg:pb-16">
          <div className="mx-auto min-w-0 w-full max-w-2xl text-center lg:mx-0 lg:text-left">
            <span data-testid="hero-badge" className="inline-flex items-center gap-2 rounded-full border border-[#E8CBD7] bg-white/80 px-4 py-1.5 text-xs font-semibold text-[#52001F] shadow-sm sm:text-[13px] dark:border-[#5b3346] dark:bg-[#21121a] dark:text-[#f6e9ef]">
              <span aria-hidden="true" className="text-[#800F3A] dark:text-[#f294b4]">✦</span>
              Free Text Tools · No Sign-up
            </span>
            <h1 id="hero-heading" className="font-display mt-5 text-[36px] leading-[1.04] font-bold tracking-[-0.035em] text-balance text-[#24121D] min-[380px]:text-[42px] sm:text-[54px] lg:text-[58px] dark:text-[#f6e9ef]">
              Free Font
              <HomeHeroTypewriter />
            </h1>
            <p data-testid="hero-intro" className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-pretty text-[#5c4450] sm:text-base lg:mx-0 dark:text-[#d8bcc9]">
              Type any name or sentence and see it in bold, cursive, gothic, bubble and other styles. Copy the one you like and paste it into a bio, chat or game name. The styles are Unicode characters, so there is nothing to install. It is free and needs no sign-up.
            </p>
            <div className="mt-7 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <Link href="/fancy-text-generator" data-testid="hero-fancy-text" className="group inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-[#800F3A] px-7 py-3.5 text-sm font-bold tracking-wide text-white uppercase shadow-[0_16px_30px_-12px_rgba(128,15,58,0.55)] transition hover:-translate-y-0.5 hover:bg-[#52001F] sm:w-auto sm:text-[15px]">
                Fancy Text Generator
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <p className="text-sm font-medium text-[#75606B] dark:text-[#d8bcc9]">Instant preview · One-click copy</p>
            </div>
            <div aria-hidden="true" className="mt-7 hidden flex-wrap gap-2 lg:flex">
              {["𝗕𝗼𝗹𝗱", "𝒞𝓊𝓇𝓈𝒾𝓋𝑒", "𝔊𝔬𝔱𝔥𝔦𝔠", "Ⓑⓤⓑⓑⓛⓔ"].map((x) => (
                <span key={x} className="rounded-full border border-[#F1DCE5] bg-white px-3.5 py-1.5 text-sm text-[#52001F] shadow-sm dark:border-[#4a2b3a] dark:bg-[#21121a] dark:text-[#f6e9ef]">{x}</span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] lg:justify-self-end">
            <HomeHeroIllustration />
          </div>
        </div>
      </section>

      {/* Trust line — Why Choose points arranged as one thin row */}
      <section
        id="why-choose"
        aria-label="Why choose LingoJam"
        data-testid="why-choose-section"
        className="mx-auto max-w-[1200px] scroll-mt-24 px-4 sm:px-6"
      >
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-y border-[#F1DCE5] py-4">
          {WHY_CHOOSE_BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <li
                key={benefit.title}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#24121D]"
                title={benefit.description}
              >
                <Icon className="h-4 w-4 text-[#800F3A]" aria-hidden="true" />
                {benefit.title}
              </li>
            );
          })}
        </ul>
      </section>

      {/* 3. Home page content (Max's doc, 16 Dec 2026) */}
      <HomeContent />
    </div>
  );
}
