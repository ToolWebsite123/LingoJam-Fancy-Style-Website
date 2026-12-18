import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedTools } from "@/components/RelatedTools";

interface LegalPageLayoutProps {
  title: string;
  breadcrumbLabel: string;
  path: string;
  subtitle?: string;
  lastUpdated?: string;
  children: ReactNode;
}

const RELATED = [
  "/fancy-text-generator",
  "/cursive-font-generator",
  "/bold-font-generator",
  "/instagram-fonts",
  "/fancy-symbols",
  "/bio-builder",
] as const;

/** Legal/static pages: plain centered hero (no background colour),
 * full-width content sections, FAQ, then Related Tools before footer. */
export function LegalPageLayout({
  title,
  breadcrumbLabel,
  path,
  subtitle,
  lastUpdated,
  children,
}: LegalPageLayoutProps) {
  return (
    <div>
      <section>
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8">
          <div>
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: breadcrumbLabel, href: path },
              ]}
            />
          </div>
          <p className="mt-8 inline-flex rounded-full border border-border-subtle bg-bg-subtle px-4 py-1.5 text-xs font-bold tracking-wide text-brand-primary uppercase">
            Free Text Tools · No Sign-up
          </p>
          <h1 className="mt-5 font-display text-4xl leading-tight font-bold tracking-[-0.02em] sm:text-5xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-text-secondary sm:text-lg">
              {subtitle}
            </p>
          ) : null}
          <div className="mt-7 flex flex-wrap justify-center gap-2 text-sm font-semibold">
            <span className="rounded-full bg-[#800F3A] px-4 py-2 text-white">
              Clear information
            </span>
            <span className="rounded-full border border-border-subtle bg-bg-subtle px-4 py-2 text-text-main">
              Browser-based tools
            </span>
            {lastUpdated ? (
              <span className="rounded-full border border-border-subtle bg-bg-subtle px-4 py-2 text-text-main">
                Last updated: {lastUpdated}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <article>{children}</article>

      <RelatedTools urls={RELATED} />
    </div>
  );
}
