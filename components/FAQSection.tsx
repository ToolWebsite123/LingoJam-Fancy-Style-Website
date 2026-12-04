import { ChevronDown } from "lucide-react";
import type { FaqEntry } from "@/lib/seo/schema";

interface FAQSectionProps {
  id?: string;
  heading?: string;
  items: readonly FaqEntry[];
}

/**
 * Clean editorial FAQ accordion (Server Component — native <details>/<summary>,
 * crisp hairline dividers, generous padding).
 */
export function FAQSection({
  id = "faq",
  heading = "Frequently Asked Questions",
  items,
}: FAQSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-24 space-y-6"
    >
      <h2
        id={`${id}-heading`}
        className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
      >
        {heading}
      </h2>

      <div className="divide-y divide-border-subtle border-y border-border-subtle">
        {items.map((item) => (
          <details key={item.question} className="group py-4 sm:py-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-heading text-base font-semibold text-text-main transition-colors hover:text-brand-primary [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-text-secondary transition-transform duration-200 group-open:rotate-180 group-open:text-brand-primary"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 pr-8 text-sm leading-[1.75] text-text-secondary sm:text-base">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
