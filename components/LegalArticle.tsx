import type { ReactNode } from "react";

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

/** Structured article renderer shared by all legal/static pages:
 * contents list, numbered H2 sections with anchors, H3 subsections,
 * lists, callouts and tables (mobile stacked cards via .content-table). */
export function LegalArticle({
  intro,
  sections,
  afterFirstSection,
}: {
  intro: string[];
  sections: LegalSection[];
  afterFirstSection?: ReactNode;
}) {
  return (
    <>
      {intro.map((p, i) => (
        <p key={i} className="text-base leading-relaxed sm:text-lg">{p}</p>
      ))}

      <nav
        aria-label="On this page"
        className="rounded-2xl border border-border-subtle bg-bg-subtle p-5 sm:p-6"
      >
        <p className="font-heading text-sm font-bold uppercase tracking-wide text-text-main">
          On this page
        </p>
        <ol className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {sections.map((s, i) => (
            <li key={s.id} className="text-sm">
              <a
                href={`#${s.id}`}
                className="font-medium text-brand-primary-soft underline-offset-4 hover:underline"
              >
                {i + 1}. {s.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {sections.map((s, i) => (
        <div key={s.id} className="contents">
          <section id={s.id} className="scroll-mt-24 space-y-4">
            <h2>
              {i + 1}. {s.heading}
            </h2>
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
                  <ol className="list-decimal space-y-2 pl-5">
                    {s.list.items.map((item) => <li key={item}>{item}</li>)}
                  </ol>
                ) : (
                  <ul>
                    {s.list.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </div>
            ) : null}
            {s.table ? (
              <div className="content-table-wrap overflow-hidden rounded-2xl border border-border-subtle">
                <table className="content-table w-full text-left text-sm">
                  {s.table.caption ? (
                    <caption className="bg-bg-subtle px-4 py-3 text-left font-heading font-bold text-text-main">
                      {s.table.caption}
                    </caption>
                  ) : null}
                  <thead>
                    <tr className="bg-bg-subtle">
                      {s.table.headers.map((h) => (
                        <th key={h} scope="col" className="px-4 py-3 font-heading font-bold text-text-main">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((row) => (
                      <tr key={row.join("|")} className="border-t border-border-subtle">
                        {row.map((cell, ci) => (
                          <td key={ci} data-label={s.table!.headers[ci]} className="px-4 py-3 align-top">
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
              <p className="rounded-2xl border-l-4 border-brand-primary bg-bg-subtle px-5 py-4 font-medium text-text-main">
                {s.callout}
              </p>
            ) : null}
          </section>
          {i === 0 ? afterFirstSection : null}
        </div>
      ))}
    </>
  );
}
