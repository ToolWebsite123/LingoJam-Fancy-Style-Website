import type { ReactNode } from "react";
import Image from "next/image";
import { HelpCircle, Sparkles } from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";

export interface LegalTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  subsections?: { heading: string; paragraphs: string[] }[];
  list?: { title?: string; items: string[]; ordered?: boolean };
  table?: LegalTable;
  callout?: string;
}

export type LegalSlug =
  | "about"
  | "contact"
  | "privacy"
  | "cookie"
  | "terms"
  | "disclaimer"
  | "accessibility";

const FAQ: Record<LegalSlug, HomeFaqItem[]> = {
  about: [
    { question: "Is this website independent?", answer: "Yes. It is an independent fancy-text tool website and is not presented as another similarly named service." },
    { question: "Do I need an account?", answer: "No. The text tools can be used without sign-up, and styled text is created in your browser." },
    { question: "Are the styles real fonts?", answer: "Most copy-and-paste styles use Unicode characters rather than installed font files, so they can be pasted into other apps." },
    { question: "Where can I report a problem?", answer: "Use the contact page feedback form and include the tool name, device, browser and the text that did not display correctly." },
  ],
  contact: [
    { question: "What should I include in a bug report?", answer: "Include the page, device, browser, what you typed and what happened. Do not send passwords or private documents." },
    { question: "Can I suggest a new style?", answer: "Yes. Choose the suggestion category in the feedback form and describe where you want to use the style." },
    { question: "Can I ask a privacy question?", answer: "Yes. Use the feedback form or the contact address shown on this page." },
    { question: "Will every message receive a reply?", answer: "Messages are reviewed, but a reply is not guaranteed for every feedback submission." },
  ],
  privacy: [
    { question: "Is my typed text sent to a server?", answer: "The text transformations run in your browser. Copying, sharing or submitting feedback are separate actions you choose." },
    { question: "Do I need an account?", answer: "No account or profile is needed to use the tools." },
    { question: "What is stored on my device?", answer: "Preferences, favourites and similar functional choices may be stored locally in your browser." },
    { question: "How can I ask a privacy question?", answer: "Use the contact page and describe your question without sending passwords or sensitive documents." },
  ],
  cookie: [
    { question: "Are cookies needed for the tools?", answer: "The core text tools work in the browser. Functional storage can remember choices such as theme or favourites." },
    { question: "Can I change my consent choice?", answer: "Yes. Use the cookie choices control on this page whenever it is available." },
    { question: "What does the offline cache store?", answer: "It stores site files so pages can load again or work offline. It is not a copy of your private documents." },
    { question: "How do I delete browser storage?", answer: "Use your browser site-data or privacy settings to clear stored data for this website." },
  ],
  terms: [
    { question: "Can I use the styled text commercially?", answer: "You may use text you create, but you remain responsible for platform rules, trademarks and the content you publish." },
    { question: "Are styled characters guaranteed to display everywhere?", answer: "No. Display depends on the device, app and fonts available where the text is pasted." },
    { question: "Is this site affiliated with social platforms?", answer: "No. Platform names are used only to explain compatibility and are not an affiliation claim." },
    { question: "Can the tools change?", answer: "Yes. Tools and content may be improved, changed or removed as the website develops." },
  ],
  disclaimer: [
    { question: "Why can styled text show as boxes?", answer: "Some devices or apps do not support every Unicode character. A safer style may display more reliably." },
    { question: "Are platform limits permanent?", answer: "No. Apps can change name, bio and message limits, so check the destination before publishing." },
    { question: "Does a licence label remove all responsibility?", answer: "No. Check the licence and your intended use before using downloaded image-font artwork commercially." },
    { question: "Is the information legal advice?", answer: "No. This page gives general website information, not legal advice for a specific situation." },
  ],
  accessibility: [
    { question: "Can I use the site with a keyboard?", answer: "Interactive controls are designed to be reachable and usable with a keyboard, with visible focus states." },
    { question: "Why can screen readers struggle with styled text?", answer: "Some Unicode styled characters are announced letter by letter or with unexpected names. Plain text is clearer for important information." },
    { question: "What is the accessible alternative?", answer: "Keep essential names, instructions and contact details in plain text alongside any decorative styled version." },
    { question: "How do I report a barrier?", answer: "Use the contact page and include the page, device, browser and assistive technology you were using." },
  ],
};

const ALT: Record<LegalSlug, [string, string]> = {
  about: ["Burgundy illustration of creative lettering tools", "Burgundy illustration of decorative text styles"],
  contact: ["Burgundy illustration of a feedback message", "Burgundy illustration of help and questions"],
  privacy: ["Burgundy illustration representing private browser tools", "Burgundy illustration representing privacy choices"],
  cookie: ["Burgundy illustration representing browser storage choices", "Burgundy illustration representing cookie settings"],
  terms: ["Burgundy illustration representing website terms", "Burgundy illustration representing acceptable use"],
  disclaimer: ["Burgundy illustration representing an important notice", "Burgundy illustration representing Unicode text display"],
  accessibility: ["Burgundy illustration representing accessible text tools", "Burgundy illustration representing keyboard access"],
};

function SectionShell({
  id,
  heading,
  index,
  children,
}: {
  id?: string;
  heading: string;
  index: number;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`scroll-mt-24 ${index % 2 ? "bg-bg-subtle/60" : ""}`}>
      <div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-8 flex items-start gap-4 sm:mb-10">
          <span aria-hidden="true" className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#800F3A] text-white shadow-[0_10px_20px_-8px_rgba(128,15,58,0.6)]">
            <Sparkles className="h-5 w-5" />
          </span>
          <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.015em] text-text-main sm:text-[32px]">
            {heading}
          </h2>
        </div>
        {children}
      </div>
    </section>
  );
}

function LegalImage({ slug, number }: { slug: LegalSlug; number: 1 | 2 }) {
  return (
    <figure className="order-2 mx-auto w-full max-w-[460px] md:mx-0">
      <Image
        src={`/images/legal/${slug}-${number}.webp`}
        alt={ALT[slug][number - 1]!}
        width={1200}
        height={800}
        loading="lazy"
        className="h-auto w-full rounded-3xl border border-border-subtle object-cover shadow-[var(--shadow-list)]"
      />
    </figure>
  );
}

/** Structured article renderer matching tool-page content design:
 * full-width alternating sections, image right/text left, stacked
 * mobile tables, FAQ accordion, then Related Tools in the layout. */
export function LegalArticle({
  slug,
  intro,
  sections,
  afterFirstSection,
}: {
  slug: LegalSlug;
  intro: string[];
  sections: LegalSection[];
  afterFirstSection?: ReactNode;
}) {
  return (
    <>
      <SectionShell heading="Overview" index={0}>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0 space-y-5">
            {intro.map((p, i) => (
              <p key={i} className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{p}</p>
            ))}
            <nav aria-label="On this page" className="rounded-3xl border border-border-subtle bg-bg-card p-5 shadow-[var(--shadow-list)] sm:p-6">
              <p className="font-heading text-sm font-bold tracking-wide text-text-main uppercase">On this page</p>
              <ol className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {sections.map((s, i) => (
                  <li key={s.id} className="text-sm">
                    <a href={`#${s.id}`} className="font-medium text-brand-primary underline-offset-4 hover:underline">
                      {i + 1}. {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <LegalImage slug={slug} number={1} />
        </div>
      </SectionShell>

      {sections.map((s, i) => {
        const body = (
          <div className="order-1 min-w-0 space-y-4 text-[15px] leading-relaxed text-text-secondary sm:text-base [&_h3]:pt-2 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-text-main [&_strong]:font-semibold [&_strong]:text-text-main [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_a]:font-semibold [&_a]:text-brand-primary">
            {s.paragraphs?.map((p, j) => <p key={j}>{p}</p>)}
            {s.subsections?.map((sub) => (
              <div key={sub.heading} className="space-y-2">
                <h3>{sub.heading}</h3>
                {sub.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
              </div>
            ))}
            {s.list ? (
              <div className="space-y-2">
                {s.list.title ? <h3>{s.list.title}</h3> : null}
                {s.list.ordered ? (
                  <ol className="list-decimal space-y-2 pl-6">
                    {s.list.items.map((item) => <li key={item}>{item}</li>)}
                  </ol>
                ) : (
                  <ul>{s.list.items.map((item) => <li key={item}>{item}</li>)}</ul>
                )}
              </div>
            ) : null}
            {s.table ? (
              <div className="content-table-wrap overflow-hidden rounded-3xl border border-border-subtle bg-bg-card shadow-[var(--shadow-list)]">
                <table className="content-table w-full border-collapse text-left text-sm">
                  {s.table.caption ? <caption className="sr-only">{s.table.caption}</caption> : null}
                  <thead>
                    <tr className="bg-[#800F3A] text-white">
                      {s.table.headers.map((h) => (
                        <th key={h} scope="col" className="px-5 py-4 font-bold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((row) => (
                      <tr key={row.join("|")} className="border-t border-border-subtle hover:bg-bg-subtle/70">
                        {row.map((cell, ci) => (
                          <td key={ci} data-label={s.table!.headers[ci]} className={`px-5 py-4 align-top leading-relaxed ${ci === 0 ? "font-bold text-text-main" : ""}`}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {s.callout ? (
              <p className="rounded-3xl border-l-4 border-brand-primary bg-bg-subtle px-5 py-4 font-medium text-text-main">
                {s.callout}
              </p>
            ) : null}
          </div>
        );
        return (
          <div key={s.id} className="contents">
            <SectionShell id={s.id} heading={`${i + 1}. ${s.heading}`} index={i + 1}>
              {i === 3 ? (
                <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
                  {body}
                  <LegalImage slug={slug} number={2} />
                </div>
              ) : body}
            </SectionShell>
            {i === 0 && afterFirstSection ? (
              <SectionShell heading={slug === "cookie" ? "Your choices" : "Get in touch"} index={sections.length + 1}>
                <div className="space-y-8 text-[15px] leading-relaxed text-text-secondary sm:text-base [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-text-main">
                  {afterFirstSection}
                </div>
              </SectionShell>
            ) : null}
          </div>
        );
      })}

      <section id="faq" className="scroll-mt-24 bg-bg-subtle/60">
        <div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-8 flex items-start gap-4 sm:mb-10">
            <span aria-hidden="true" className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#800F3A] text-white shadow-[0_10px_20px_-8px_rgba(128,15,58,0.6)]">
              <HelpCircle className="h-5 w-5" />
            </span>
            <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.015em] text-text-main sm:text-[32px]">
              Frequently asked questions
            </h2>
          </div>
          <HomeFaqAccordion items={FAQ[slug]} />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: FAQ[slug].map((item) => ({
                  "@type": "Question",
                  name: item.question,
                  acceptedAnswer: { "@type": "Answer", text: item.answer },
                })),
              }),
            }}
          />
        </div>
      </section>
    </>
  );
}
