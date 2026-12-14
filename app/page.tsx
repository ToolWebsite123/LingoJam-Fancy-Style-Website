import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpDown,
  Copy,
  ShieldCheck,
  Smartphone,
  Zap,
} from "lucide-react";
import {
  HomeCategoriesSection,
  type HomeCategoryGroup,
} from "@/components/HomeCategoriesSection";
import { HomeFaqSection } from "@/components/HomeFaqSection";
import { HomeHeroIllustration } from "@/components/HomeHeroIllustration";
import { HomeHeroTypewriter } from "@/components/HomeHeroTypewriter";
import { HomeHeroWatchDemo } from "@/components/HomeHeroWatchDemo";
import { HomeToolCard } from "@/components/HomeToolCard";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getLiveToolsBySection } from "@/lib/constants/tools";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildFaqSchema,
  buildWebApplicationSchema,
  type FaqEntry,
} from "@/lib/seo/schema";

const HOMEPAGE_TITLE = `${BRAND_CONFIG.name} – Make Your Text More Creative`;
const HOMEPAGE_DESCRIPTION =
  "Discover simple tools to transform, customize, and enhance your text effortlessly. Explore fancy text generators, bold & cursive fonts, social media tools, and converters.";

export const metadata: Metadata = buildPageMetadata({
  title: HOMEPAGE_TITLE,
  description: HOMEPAGE_DESCRIPTION,
  path: "/",
});

const POPULAR_TOOLS = [
  {
    id: "fancy-text",
    href: "/fancy-text-generator",
    title: "Fancy Text Generator",
    description: "Create stylish text",
    icon: (
      <span className="font-display text-xl leading-none font-bold">Aa</span>
    ),
  },
  {
    id: "bold-text",
    href: "/bold-font-generator",
    title: "Bold Text Generator",
    description: "Make your text bold",
    icon: (
      <span className="font-display text-2xl leading-none font-extrabold">
        B
      </span>
    ),
  },
  {
    id: "cursive-text",
    href: "/cursive-font-generator",
    title: "Cursive Text Generator",
    description: "Add elegance to text",
    icon: (
      <span className="font-display text-xl leading-none font-semibold italic">
        Aa
      </span>
    ),
  },
  {
    id: "small-text",
    href: "/small-text-generator",
    title: "Small Text Generator",
    description: "Tiny text styles",
    icon: (
      <span className="font-heading text-2xl leading-none font-extrabold">
        a
      </span>
    ),
  },
  {
    id: "reverse-text",
    href: "/mirror-text-generator",
    title: "Mirror & Reverse Text Generator",
    description: "Flip your text",
    icon: <ArrowLeftRight className="h-5 w-5" />,
  },
  {
    id: "upside-down-text",
    href: "/upside-down-text",
    title: "Upside Down Text Generator",
    description: "Turn text upside down",
    icon: <ArrowUpDown className="h-5 w-5" />,
  },
] as const;

const WHY_CHOOSE_BENEFITS = [
  {
    title: "Instant Results",
    description: "Live output as you type",
    icon: Zap,
  },
  {
    title: "100% Free Forever",
    description: "No fees or hidden limits",
    icon: ShieldCheck,
  },
  {
    title: "Works Everywhere",
    description: "Social apps, chats & mobile",
    icon: Smartphone,
  },
  {
    title: "Copy with One Click",
    description: "Paste anywhere immediately",
    icon: Copy,
  },
] as const;

const HOMEPAGE_FAQS: readonly FaqEntry[] = [
  {
    question: "Is Lingojam free to use?",
    answer:
      "Yes. Every text generator, converter, and creative tool on LingoJam is 100% free to use with no subscription, paywall, or usage limits.",
  },
  {
    question: "Can I use these tools on mobile?",
    answer:
      "Absolutely. All LingoJam tools are responsive and touch-friendly, so you can style, copy, and paste text smoothly on iPhone, Android, tablets, and desktop browsers.",
  },
  {
    question: "Do I need to create an account?",
    answer:
      "No account or sign-up is required. Simply open any tool, enter your text, and copy your styled result with one click.",
  },
  {
    question: "Are the tools safe and secure?",
    answer:
      "Yes. All Unicode transformations and text conversions run directly inside your web browser—your entered text is never sent to or stored on an external server.",
  },
];

export default function HomePage() {
  const fontTools = getLiveToolsBySection("font-generator");
  const textTools = getLiveToolsBySection("text-styles");
  const socialTools = getLiveToolsBySection("social-media");
  const gamingTools = getLiveToolsBySection("gaming-names");
  const translatorTools = getLiveToolsBySection("text-translators");

  const exploreCategories: HomeCategoryGroup[] = [
    {
      id: "fancy-text-tools",
      label: "Fancy Text Tools",
      iconKey: "star",
      tools: fontTools.map((t) => ({
        name: t.name,
        href: t.url,
        description: t.shortDescription,
      })),
    },
    {
      id: "social-media-tools",
      label: "Social Media Tools",
      iconKey: "share",
      tools: socialTools.map((t) => ({
        name: t.name,
        href: t.url,
        description: t.shortDescription,
      })),
    },
    {
      id: "gaming-text-tools",
      label: "Gaming Text Tools",
      iconKey: "gamepad",
      tools: gamingTools.map((t) => ({
        name: t.name,
        href: t.url,
        description: t.shortDescription,
      })),
    },
    {
      id: "text-converter-tools",
      label: "Text Converter Tools",
      iconKey: "refresh",
      tools: translatorTools.map((t) => ({
        name: t.name,
        href: t.url,
        description: t.shortDescription,
      })),
    },
    {
      id: "more-tools",
      label: "More Tools",
      iconKey: "grid",
      tools: [
        ...textTools.map((t) => ({
          name: t.name,
          href: t.url,
          description: t.shortDescription,
        })),
        {
          name: "Unicode Guides & Blog",
          href: "/blog",
          description: "Tips on Unicode fonts, bios, and compatibility.",
        },
      ],
    },
  ];

  return (
    <div className="w-full bg-bg-main">
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} — Creative Text Tools`,
          description: HOMEPAGE_DESCRIPTION,
          path: "/",
        })}
      />
      <JsonLd data={buildFaqSchema(HOMEPAGE_FAQS)} />

      {/* 1. Spacious White Minimal Hero Section (No generator input box or font previews) */}
      <section
        aria-labelledby="hero-heading"
        data-testid="home-hero"
        className="relative overflow-hidden bg-bg-main"
      >
        {/* Very subtle bottom-left pastel blush wave accent fading smoothly into white */}
        <svg
          aria-hidden="true"
          viewBox="0 0 720 140"
          fill="none"
          preserveAspectRatio="none"
          className="hero-ambient-wave pointer-events-none absolute bottom-0 left-0 h-16 w-[55%] max-w-[600px] sm:h-24"
        >
          <defs>
            <linearGradient id="heroWaveFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FCEAF1" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FCEAF1" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 24C118 76 238 40 388 86C504 122 612 134 720 140H0V24Z"
            fill="url(#heroWaveFade)"
          />
        </svg>

        <div className="relative mx-auto grid max-w-[1200px] items-center gap-8 px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-20 lg:grid-cols-[0.94fr_1.06fr] lg:gap-8 lg:pt-12 lg:pb-18">
          <div className="max-w-xl space-y-5 sm:space-y-6">
            {/* Soft-pink pill badge */}
            <div>
              <span
                data-testid="hero-badge"
                className="inline-flex items-center gap-2 rounded-full bg-[#FCEAF1] px-4 py-1.5 text-xs font-semibold tracking-[0.01em] text-[#52001F] sm:text-[13px]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-3.5 w-3.5 shrink-0 text-[#800F3A]"
                >
                  <path
                    d="M8.5 2L10 7L15 8.5L10 10L8.5 15L7 10L2 8.5L7 7L8.5 2Z"
                    fill="currentColor"
                  />
                  <path
                    d="M15.5 11.5L16.3 14.2L19 15L16.3 15.8L15.5 18.5L14.7 15.8L12 15L14.7 14.2L15.5 11.5Z"
                    fill="currentColor"
                  />
                </svg>
                <span>Creative Text Tools Hub</span>
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-display text-[30px] leading-[1.1] font-bold tracking-[-0.025em] text-[#24121D] min-[380px]:text-[35px] sm:text-[48px] lg:text-[54px]"
            >
              <span className="block">Make Your Text</span>
              <HomeHeroTypewriter />
            </h1>

            <p className="max-w-[440px] pt-1 text-base leading-relaxed text-[#70616A] sm:text-[17px]">
              Discover simple tools to transform, customize and enhance your
              text effortlessly.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 sm:gap-5">
              <Link
                href="#popular-tools"
                data-testid="hero-explore-all-tools"
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#800F3A] px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_-12px_rgba(128,15,58,0.5)] transition-colors hover:bg-[#52001F] sm:text-[15px]"
              >
                <span>Explore All Tools</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <HomeHeroWatchDemo />
            </div>
          </div>

          <HomeHeroIllustration />
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] space-y-20 px-4 pb-8 sm:px-6 sm:space-y-24">
        {/* 2. Popular Tools (6 clean cards) */}
        <section
          id="popular-tools"
          aria-labelledby="popular-tools-heading"
          data-testid="popular-tools-section"
          className="scroll-mt-24 space-y-8"
        >
          <div className="space-y-2 text-center">
            <div className="flex items-center justify-center gap-4">
              <span
                aria-hidden="true"
                className="hidden h-px w-14 bg-[#DFC0CE] sm:block"
              />
              <h2
                id="popular-tools-heading"
                className="font-display text-2xl font-bold tracking-[-0.015em] text-[#24121D] sm:text-[30px]"
              >
                Popular <span className="text-[#800F3A]">Tools</span>
              </h2>
              <span
                aria-hidden="true"
                className="hidden h-px w-14 bg-[#DFC0CE] sm:block"
              />
            </div>
            <p className="text-sm text-[#70616A] sm:text-[15px]">
              Your favorite text tools, all in one place
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR_TOOLS.map((tool) => (
              <HomeToolCard
                key={tool.id}
                href={tool.href}
                title={tool.title}
                description={tool.description}
                icon={tool.icon}
                testId={`popular-tool-${tool.id}`}
              />
            ))}
          </div>
        </section>

        {/* 3. Explore Categories (5 clean category cards) */}
        <section
          id="explore-categories"
          aria-labelledby="explore-categories-heading"
          data-testid="explore-categories-section"
          className="scroll-mt-24 space-y-8"
        >
          <div className="space-y-2 text-center">
            <div className="flex items-center justify-center gap-4">
              <span
                aria-hidden="true"
                className="hidden h-px w-14 bg-[#DFC0CE] sm:block"
              />
              <h2
                id="explore-categories-heading"
                className="font-display text-2xl font-bold tracking-[-0.015em] text-[#24121D] sm:text-[30px]"
              >
                Explore <span className="text-[#800F3A]">Categories</span>
              </h2>
              <span
                aria-hidden="true"
                className="hidden h-px w-14 bg-[#DFC0CE] sm:block"
              />
            </div>
            <p className="text-sm text-[#70616A] sm:text-[15px]">
              Find the perfect tool for your creative needs
            </p>
          </div>

          <HomeCategoriesSection categories={exploreCategories} />
        </section>

        {/* 4. Why Choose LingoJam? (4 benefits) */}
        <section
          id="why-choose"
          aria-labelledby="why-choose-heading"
          data-testid="why-choose-section"
          className="scroll-mt-24 rounded-3xl border border-[#F1DCE5] bg-white px-6 py-10 sm:px-8 sm:py-12"
        >
          <div className="grid items-center gap-10 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-8">
            <div className="space-y-4">
              <h2
                id="why-choose-heading"
                className="font-display text-3xl leading-[1.15] font-bold tracking-[-0.02em] text-[#24121D]"
              >
                Why Choose
                <br />
                <span className="text-[#800F3A]">LingoJam?</span>
              </h2>
              <p className="text-sm text-[#70616A]">
                Simple. Fast. Free. Always.
              </p>
              <Link
                href="/about"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#800F3A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#52001F]"
              >
                <span>Learn More</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#F1DCE5]">
              {WHY_CHOOSE_BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="flex flex-col items-center space-y-2.5 text-center lg:px-5"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FCEAF1] text-[#800F3A]"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-heading text-sm font-bold text-[#24121D]">
                      {benefit.title}
                    </h3>
                    <p className="max-w-[160px] text-xs leading-relaxed text-[#70616A]">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Frequently Asked Questions (4 questions) */}
        <HomeFaqSection items={HOMEPAGE_FAQS} />
      </div>
    </div>
  );
}
