import type { ReactNode } from "react";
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

/** Legal/static pages: compact heading-only hero, full-width content,
 * FAQ, then Related Tools before footer. */
export function LegalPageLayout({ title, children }: LegalPageLayoutProps) {
  return (
    <div>
      <section>
        <div className="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-2 text-center sm:px-6 sm:pt-8 lg:px-8">
          <h1 className="font-display text-4xl leading-tight font-bold tracking-[-0.02em] sm:text-5xl">
            {title}
          </h1>
        </div>
      </section>

      <article>{children}</article>

      <RelatedTools urls={RELATED} />
    </div>
  );
}
