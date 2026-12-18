import type { ReactNode } from "react";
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
    { question: "What is stored on my device?", answer: "Preferences, favourites, recent texts, your last text, and recently copied style IDs may be stored locally in your browser. The Cookie Policy lists every storage name and lifetime." },
    { question: "How can I ask a privacy question?", answer: "Use the contact page and describe your question without sending passwords or sensitive documents." },
  ],
  cookie: [
    { question: "Are cookies needed for the tools?", answer: "The core text tools work in the browser. Functional storage can remember choices such as theme or favourites." },
    { question: "Can I change my consent choice?", answer: "Yes. Open Cookie Preferences using the button under Your choices on this page, or the Cookie Preferences button in the footer, then reject, accept, or save your individual choices." },
    { question: "What does the offline cache store?", answer: "It stores site files so pages can load again or work offline. It is not a copy of your private documents." },
    { question: "How do I delete browser storage?", answer: "Use your browser site-data or privacy settings to clear stored data for this website." },
  ],
  terms: [
    { question: "Can I use the styled text commercially?", answer: "Yes. You may use styled text you create commercially, including in branding and products, with no fee or credit required for that text. You remain responsible for platform rules, other people's trademarks, and the content you publish; image downloads follow the OFL or Apache 2.0 licence labelled beside the font." },
    { question: "Are styled characters guaranteed to display everywhere?", answer: "No. Display depends on the device, app and fonts available where the text is pasted." },
    { question: "Is this site affiliated with social platforms?", answer: "No. Platform names are used only to explain compatibility and are not an affiliation claim." },
    { question: "Can the tools change?", answer: "Yes. Tools and content may be improved, changed or removed as the website develops." },
  ],
  disclaimer: [
    { question: "Why can styled text show as boxes?", answer: "Some devices or apps do not support every Unicode character. A safer style may display more reliably." },
    { question: "Are platform limits permanent?", answer: "No. Apps can change name, bio and message limits, so check the destination before publishing." },
    { question: "Does a licence label remove all responsibility?", answer: "No. Image fonts are labelled OFL or Apache 2.0, which generally allow commercial use of images made with the font, but check the licence and your intended use first, including any trademark in your wording." },
    { question: "Is the information legal advice?", answer: "No. This page gives general website information, not legal advice for a specific situation." },
  ],
  accessibility: [
    { question: "Can I use the site with a keyboard?", answer: "Interactive controls are designed to be reachable and usable with a keyboard, with visible focus states." },
    { question: "Why can screen readers struggle with styled text?", answer: "Some Unicode styled characters are announced letter by letter or with unexpected names. Plain text is clearer for important information." },
    { question: "What is the accessible alternative?", answer: "Keep essential names, instructions and contact details in plain text alongside any decorative styled version." },
    { question: "How do I report a barrier?", answer: "Use the contact page and include the page, device, browser and assistive technology you were using." },
  ],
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
      <div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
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

/** Structured article renderer: full-width alternating sections,
 * stacked mobile tables, FAQ accordion, then Related Tools. */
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
        <div className="min-w-0 space-y-5">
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
              <p className="mt-4 border-t border-border-subtle pt-4 text-sm text-text-secondary">
                Related pages:{" "}
                <a href="/contact" className="font-semibold text-brand-primary underline-offset-4 hover:underline">Contact</a>
                {" · "}
                <a href="/privacy-policy" className="font-semibold text-brand-primary underline-offset-4 hover:underline">Privacy Policy</a>
                {" · "}
                <a href="/cookie-policy" className="font-semibold text-brand-primary underline-offset-4 hover:underline">Cookie Policy</a>
              </p>
            </nav>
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
              {body}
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
        <div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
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
