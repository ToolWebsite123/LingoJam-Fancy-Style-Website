import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getToolByUrl } from "@/lib/constants/tools";

/**
 * Shared Related Tools section (curated tool pages + Fancy Text Generator).
 * Always the last section on the page, directly before the footer:
 * full-width container with a card grid instead of a narrow list.
 */
export function RelatedTools({
  urls,
  excludeUrl,
}: {
  urls: readonly string[];
  excludeUrl?: string;
}) {
  const relatedTools = urls
    .map((url) => getToolByUrl(url))
    .filter(
      (tool): tool is NonNullable<typeof tool> =>
        tool !== undefined && tool.isLive && tool.url !== excludeUrl,
    );

  if (relatedTools.length === 0) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pt-2 pb-14 sm:px-6 sm:pb-20 lg:px-8">
      <section
        aria-labelledby="related-tools-heading"
        className="space-y-6 border-t border-border-subtle pt-10"
      >
        <h2
          id="related-tools-heading"
          className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
        >
          Related Tools
        </h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {relatedTools.map((tool) => (
            <li key={tool.id}>
              <Link
                href={tool.url}
                className="group flex h-full items-start gap-4 rounded-2xl border border-border-subtle bg-bg-main p-5 transition-all hover:-translate-y-0.5 hover:border-brand-primary/50 hover:bg-brand-primary/[0.04] hover:shadow-[0_12px_32px_-16px_rgba(128,15,58,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-primary/10 font-heading text-lg font-bold text-brand-primary transition-colors group-hover:bg-brand-primary group-hover:text-white"
                >
                  {tool.name.charAt(0)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-base font-semibold text-text-main transition-colors group-hover:text-brand-primary">
                    {tool.name}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-text-secondary">
                    {tool.shortDescription}
                  </span>
                </span>
                <ArrowRight
                  className="mt-1 h-4 w-4 shrink-0 text-text-secondary transition-all group-hover:translate-x-1 group-hover:text-brand-primary"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
