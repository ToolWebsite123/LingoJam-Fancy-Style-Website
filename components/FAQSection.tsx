import { ChevronDown } from "lucide-react";
import type { FaqEntry } from "@/lib/seo/schema";

interface FAQSectionProps {
  id?: string;
  heading?: string;
  items: readonly FaqEntry[];
}

/**
 * Reusable accessible FAQ accordion (Server Component — uses native <details>/<summary>
 * for zero-JS keyboard and screen-reader support).
 */
export function FAQSection({
  id = "faq",
  heading = "Frequently Asked Questions",
  items,
}: FAQSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="space-y-6">
      <div className="space-y-2">
        <h2
          id={`${id}-heading`}
          className="font-heading text-2xl font-bold tracking-tight text-text-main sm:text-3xl"
        >
          {heading}
        </h2>
        <p className="max-w-2xl text-sm text-text-secondary sm:text-base">
          Honest answers about how Unicode fancy text works, where it displays
          cleanly, and accessibility best practices.
        </p>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <details
            key={item.question}
            className="group rounded-2xl border border-border-subtle bg-bg-card px-5 py-4 transition-colors open:border-brand-primary/50"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-base font-semibold text-text-main [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-text-secondary transition-transform group-open:rotate-180 group-open:text-accent-blue"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
