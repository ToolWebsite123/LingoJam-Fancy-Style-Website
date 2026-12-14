import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getToolByUrl } from "@/lib/constants/tools";

/**
 * Shared Related Tools section (curated tool pages + Fancy Text Generator)
 * so every fancy-standard page ends with the same internal-link block.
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
    <div className="mx-auto max-w-[680px] px-4 pt-2 pb-14 sm:px-6 sm:pb-20">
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
    </div>
  );
}
