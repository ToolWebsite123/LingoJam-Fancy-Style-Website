import { ChevronDown } from "lucide-react";
import type { FaqEntry } from "@/lib/seo/schema";

interface HomeFaqSectionProps {
  items: readonly FaqEntry[];
}

/**
 * Clean minimal FAQ accordion for the LingoJam homepage matching the Maroon/Pink/White reference.
 */
export function HomeFaqSection({ items }: HomeFaqSectionProps) {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-24 space-y-8"
    >
      {/* Centered heading with delicate side rules */}
      <div className="flex items-center justify-center gap-4">
        <span
          aria-hidden="true"
          className="hidden h-px w-14 bg-[#DFC0CE] sm:block"
        />
        <h2
          id="faq-heading"
          className="font-display text-center text-2xl font-bold tracking-[-0.015em] text-[#24121D] sm:text-[28px]"
        >
          Frequently Asked Questions
        </h2>
        <span
          aria-hidden="true"
          className="hidden h-px w-14 bg-[#DFC0CE] sm:block"
        />
      </div>

      <div className="grid items-center gap-8 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)]">
        {/* Subtle minimal ? speech-bubble illustration on desktop/tablet */}
        <div
          aria-hidden="true"
          className="hidden items-center justify-center md:flex"
        >
          <svg
            viewBox="0 0 180 150"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto w-44"
            role="presentation"
          >
            <circle cx="88" cy="86" r="54" fill="#FCEAF1" fillOpacity="0.85" />
            <path
              d="M94 34C66 34 45 53 45 77C45 92 53 105 66 113L58 131L78 121C83 122 88 122.5 94 122.5C122 122.5 143 103 143 77C143 53 122 34 94 34Z"
              fill="#FFFFFF"
              stroke="#800F3A"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <text
              x="94"
              y="98"
              textAnchor="middle"
              fill="#800F3A"
              fontFamily="Georgia, serif"
              fontWeight="700"
              fontSize="58"
            >
              ?
            </text>
            <path
              d="M36 44L26 36"
              stroke="#800F3A"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M44 30L39 18"
              stroke="#800F3A"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M28 58L18 58"
              stroke="#800F3A"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Clean soft-pink rounded accordion items */}
        <div className="space-y-3">
          {items.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-border-subtle bg-bg-subtle/45 transition-colors open:border-brand-primary/35 open:bg-bg-card"
            >
              <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 font-heading text-sm font-semibold text-[#24121D] transition-colors hover:text-[#800F3A] sm:text-[15px] [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-[#800F3A] transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="px-5 pb-4 text-sm leading-relaxed text-[#70616A]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

