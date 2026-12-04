import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import {
  buildBreadcrumbSchema,
  type BreadcrumbItem,
} from "@/lib/seo/schema";

interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
}

/**
 * PRD Section 11.1 & 11.4 — Accessible Breadcrumb Navigation + BreadcrumbList JSON-LD.
 */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <>
      <JsonLd data={buildBreadcrumbSchema(items)} />
      <nav aria-label="Breadcrumb" className="text-xs text-text-secondary sm:text-sm">
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={item.href} className="inline-flex items-center gap-1.5">
                {index > 0 ? (
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-text-secondary/60"
                    aria-hidden="true"
                  />
                ) : null}
                {isLast ? (
                  <span
                    aria-current="page"
                    className="font-medium text-text-main"
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-brand-primary-soft"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

