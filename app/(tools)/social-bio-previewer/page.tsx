import type { Metadata } from "next";
import { Copy, ShieldCheck, Smartphone, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HomeFaqSection } from "@/components/HomeFaqSection";
import { JsonLd } from "@/components/JsonLd";
import { SocialBioPreviewer } from "@/components/SocialBioPreviewer";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
  type FaqEntry,
} from "@/lib/seo/schema";

const PAGE_TITLE =
  "Live Social Bio & Profile Previewer – Instagram, TikTok & Gaming ID";
const PAGE_DESCRIPTION =
  "Preview how your fancy Unicode text, multi-line bios, and gamer tags look on Instagram Bio, TikTok Profile, and Gaming ID layouts in real-time and copy with clean line breaks.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/social-bio-previewer",
});

const PREVIEWER_FAQS: readonly FaqEntry[] = [
  {
    question: "Does copying my bio keep all my line breaks intact?",
    answer:
      "Yes. Clicking 'Copy Bio (Line Breaks)' copies your exact multi-line styled Unicode text with every newline preserved so it pastes cleanly across lines.",
  },
  {
    question: "How do I keep blank empty lines in Instagram or TikTok bios?",
    answer:
      "Turn on the 'Keep blank lines on IG/TikTok' option before copying. It inserts an invisible Unicode spacing character on empty lines so social apps do not collapse your paragraph gaps.",
  },
  {
    question: "Can I paste already-styled fancy text into the previewer?",
    answer:
      "Yes. Select 'Keep as typed (Plain)' in the font style menu to paste any custom text from our Fancy Text Generator or Custom Style Builder without re-styling it.",
  },
  {
    question: "What are the character limits shown for each platform?",
    answer:
      "Instagram bios support up to 150 characters, TikTok bios support up to 80 characters, and most gaming IGN fields work best under 24 characters. The live counter tracks your length as you type.",
  },
];

export default function SocialBioPreviewerPage() {
  return (
    <div className="w-full bg-bg-main">
      <JsonLd
        data={buildBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Social Bio Previewer", href: "/social-bio-previewer" },
        ])}
      />
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} Live Social Bio & Profile Previewer`,
          description: PAGE_DESCRIPTION,
          path: "/social-bio-previewer",
        })}
      />
      <JsonLd data={buildFaqSchema(PREVIEWER_FAQS)} />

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
              { label: "Social Bio Previewer", href: "/social-bio-previewer" },
            ]}
          />

          <div className="mx-auto mt-3 max-w-2xl space-y-3 text-center sm:mt-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-subtle px-3.5 py-1 text-xs font-semibold text-brand-primary">
                <Smartphone
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>Instagram Bio · TikTok Profile · Gaming ID</span>
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-display text-[30px] leading-[1.12] font-bold tracking-[-0.025em] text-text-main sm:text-[42px] lg:text-[46px]"
            >
              Live Social Bio &amp;{" "}
              <span className="text-brand-primary">Profile Previewer</span>
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base">
              Test how your custom fancy Unicode bio, display name, or gamer ID
              looks in real-time and copy it with proper line breaks.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 pt-0.5 text-xs font-medium text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Zap
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>Real-time profile preview</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Copy
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>Preserves exact line breaks</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>100% private in browser</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Live Social Bio & Profile Previewer Workbench */}
      <div className="mx-auto max-w-[1200px] px-4 pt-2 pb-16 sm:px-6 sm:pb-20">
        <SocialBioPreviewer />
      </div>

      {/* Cohesive Editorial FAQ */}
      <div className="editorial-section-perf mx-auto max-w-[1200px] px-4 pb-8 sm:px-6">
        <HomeFaqSection items={PREVIEWER_FAQS} />
      </div>
    </div>
  );
}

