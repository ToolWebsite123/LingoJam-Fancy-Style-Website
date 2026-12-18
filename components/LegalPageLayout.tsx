import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";

interface LegalPageLayoutProps {
  title: string;
  breadcrumbLabel: string;
  path: string;
  subtitle?: string;
  lastUpdated?: string;
  children: ReactNode;
}

/**
 * Reusable editorial layout for static and legal pages (/about, /contact,
 * /privacy-policy, /cookie-policy, /terms, /disclaimer, /accessibility).
 */
export function LegalPageLayout({
  title,
  breadcrumbLabel,
  path,
  subtitle,
  lastUpdated,
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="mx-auto max-w-[880px] space-y-10 px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-4 border-b border-border-subtle/80 pb-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: breadcrumbLabel, href: path },
          ]}
        />

        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl">
          {title}
        </h1>

        {subtitle ? (
          <p className="text-base leading-relaxed text-text-secondary">
            {subtitle}
          </p>
        ) : null}

        {lastUpdated ? (
          <p className="text-xs font-medium text-text-secondary">
            Last updated: {lastUpdated}
          </p>
        ) : null}
      </div>

      <article className="space-y-8 text-sm leading-relaxed text-text-secondary sm:text-base [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-text-main [&_strong]:font-semibold [&_strong]:text-text-main [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_h3]:font-heading [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-text-main [&_a]:text-brand-primary-soft">
        {children}
      </article>
    </div>
  );
}

