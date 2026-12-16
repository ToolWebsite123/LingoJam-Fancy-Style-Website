"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface HomeFaqItem {
  question: string;
  answer: string;
}

export function HomeFaqAccordion({
  items,
}: {
  items: readonly HomeFaqItem[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const open = openIndex === index;
        return (
          <div
            key={item.question}
            className={`overflow-hidden rounded-2xl border bg-bg-card transition-colors ${
              open ? "border-brand-primary/50" : "border-border-subtle"
            }`}
          >
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`home-faq-panel-${index}`}
                id={`home-faq-button-${index}`}
                onClick={() => setOpenIndex(open ? null : index)}
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-bold text-text-main transition-colors hover:bg-bg-subtle sm:px-6 sm:text-base"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg-subtle text-brand-primary transition-transform duration-300 motion-reduce:transition-none ${
                    open ? "rotate-180" : ""
                  }`}
                >
                  <ChevronDown className="h-4 w-4" />
                </span>
              </button>
            </h3>
            <div
              id={`home-faq-panel-${index}`}
              role="region"
              aria-labelledby={`home-faq-button-${index}`}
              className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="px-5 pb-5 text-sm leading-relaxed text-text-secondary sm:px-6 sm:text-[15px]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
