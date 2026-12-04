import { ChevronDown } from "lucide-react";
import type { FaqEntry } from "@/lib/seo/schema";

interface FAQSectionProps {
  id?: string;
  heading?: string;
  items: readonly FaqEntry[];
}

/**
 * Clean, readable FAQ accordion (Server Component — native <details>/<summary>,
 * minimal hairline dividers instead of boxed cards).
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
      className="scroll-mt-24 space-y-5"
    >
      <h2
        id={`${id}-heading`}
        className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
      >
        {heading}
      </h2>

      <div className="divide-y divide-border-subtle/60 border-y border-border-subtle/60">
        {items.map((item) => (
          <details key={item.question} className="group py-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-heading text-sm font-semibold text-text-main transition-colors hover:text-brand-primary-soft sm:text-base [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-text-secondary transition-transform group-open:rotate-180 group-open:text-brand-primary-soft"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-2.5 pr-6 text-sm leading-relaxed text-text-secondary sm:text-base">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
