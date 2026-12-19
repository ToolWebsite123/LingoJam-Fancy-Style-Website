import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Gamepad2, HelpCircle, Sparkles } from "lucide-react";
import { HomeFaqAccordion } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";
import {
  GAMING_ARTICLES,
  type GamingArticleBlock,
} from "@/content/gaming-articles";
import type { Phase4GamingSlug } from "@/content/tools/phase4-gaming";

const inlineLink =
  "font-semibold text-brand-primary underline decoration-brand-primary/40 underline-offset-4 hover:decoration-brand-primary";

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.filter(Boolean).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = link[2]!;
      if (
        href.startsWith("https://www.lingojam.online") ||
        href.startsWith("https://lingojam.online")
      ) {
        // Keep the absolute www.lingojam.online link exactly as written in
        // content — do not convert it to a relative path (Max instruction).
        return (
          <Link key={i} href={href} className={inlineLink}>
            {link[1]}
          </Link>
        );
      }
      if (href.startsWith("#") || href.startsWith("/")) {
        return (
          <Link key={i} href={href} className={inlineLink}>
            {link[1]}
          </Link>
        );
      }
      return (
        <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={inlineLink}>
          {link[1]}
        </a>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="rounded-md bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.92em] text-text-main">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return <span key={i}>{part}</span>;
  });
}

function Block({ block }: { block: GamingArticleBlock }) {
  if (block.type === "p") {
    return (
      <p className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
        {renderInline(block.text)}
      </p>
    );
  }
  if (block.type === "h3") {
    return (
      <h3 className="pt-2 font-display text-xl font-bold text-text-main">
        {renderInline(block.text)}
      </h3>
    );
  }
  if (block.type === "ul" || block.type === "ol") {
    const List = block.type;
    return (
      <List
        className={`space-y-2 pl-6 text-[15px] leading-relaxed text-text-secondary sm:text-base ${
          block.type === "ol" ? "list-decimal" : "list-disc"
        }`}
      >
        {block.items.map((item, i) => (
          <li key={i}>{renderInline(item)}</li>
        ))}
      </List>
    );
  }
  if (block.type !== "table") return null;
  return (
    <div className="content-table-wrap overflow-x-auto rounded-3xl border border-border-subtle bg-bg-card shadow-[var(--shadow-list)]">
      <table className="content-table w-full border-collapse text-left text-sm">
        <caption className="sr-only">{block.caption}</caption>
        <thead>
          <tr className="bg-[#800F3A] text-white">
            {block.head.map((h, i) => (
              <th key={i} scope="col" className="px-5 py-4 font-bold">
                {renderInline(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {withTableDataLabels(
            block.rows.map((row, i) => (
              <tr
                key={i}
                className="border-t border-border-subtle transition-colors hover:bg-bg-subtle/70"
              >
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={`px-5 py-4 align-top leading-relaxed ${
                      j === 0
                        ? "font-bold text-text-main"
                        : "text-text-secondary"
                    }`}
                  >
                    {renderInline(cell)}
                  </td>
                ))}
              </tr>
            )),
            block.head,
          )}
        </tbody>
      </table>
    </div>
  );
}

export function GamingContent({ slug }: { slug: Phase4GamingSlug }) {
  const article = GAMING_ARTICLES[slug];
  return (
    <div data-testid={`${slug}-content`}>
      {article.sections.map((section, sectionIndex) => {
        const image =
          sectionIndex === 0
            ? article.images[0]
            : sectionIndex === Math.min(4, article.sections.length - 2)
              ? article.images[1]
              : null;
        const blocks = (
          <div className="order-1 min-w-0 space-y-4">
            {section.blocks.map((block, i) => (
              <Block key={i} block={block} />
            ))}
          </div>
        );
        return (
          <section
            key={section.id}
            id={section.id}
            className={`scroll-mt-24 ${sectionIndex % 2 ? "bg-bg-subtle/60" : ""}`}
          >
            <div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
              <div className="mb-8 flex items-start gap-4 sm:mb-10">
                <span
                  aria-hidden="true"
                  className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#800F3A] text-white shadow-[0_10px_20px_-8px_rgba(128,15,58,0.6)]"
                >
                  {sectionIndex === 0 ? (
                    <Gamepad2 className="h-5 w-5" />
                  ) : (
                    <Sparkles className="h-5 w-5" />
                  )}
                </span>
                <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.015em] text-text-main sm:text-[32px]">
                  {section.heading}
                </h2>
              </div>
              {image ? (
                <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
                  {blocks}
                  <figure className="order-2 mx-auto w-full max-w-[460px] md:mx-0">
                    <Image
                      src={image.src}
                      alt={image.alt}
                      width={1200}
                      height={800}
                      loading="lazy"
                      className="h-auto w-full rounded-3xl border border-border-subtle object-cover shadow-[var(--shadow-list)]"
                    />
                  </figure>
                </div>
              ) : (
                blocks
              )}
            </div>
          </section>
        );
      })}
      <section id="faq" className="scroll-mt-24 bg-bg-subtle/60">
        <div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-8 flex items-start gap-4 sm:mb-10">
            <span
              aria-hidden="true"
              className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#800F3A] text-white shadow-[0_10px_20px_-8px_rgba(128,15,58,0.6)]"
            >
              <HelpCircle className="h-5 w-5" />
            </span>
            <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.015em] text-text-main sm:text-[32px]">
              {article.faqHeading}
            </h2>
          </div>
          <HomeFaqAccordion items={article.faq} />
        </div>
      </section>
    </div>
  );
}
