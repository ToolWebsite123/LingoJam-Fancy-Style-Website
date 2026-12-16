"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  DEFAULT_SAMPLE_SENTENCES, FONT_SIZES, TRANSLATOR_THEMES, countRules,
  decodeTranslator, normalizeAppearance, translate, type TranslatorDef,
} from "@/lib/translator/engine";
import { countWords, generateOfficialAbout } from "@/lib/translator/about";
import { rulesLabel, viewsLabel } from "@/lib/utils/plural";
import {
  btn, card, categoryLabel, field, label, primary, useToast,
  type RelatedTranslator,
} from "./shared";

export type { RelatedTranslator };

const VIEW_COUNT_WINDOW_MS = 24 * 60 * 60 * 1000;
const REPORT_REASONS = [
  { value: "spam", label: "Spam or advertising" },
  { value: "offensive", label: "Offensive or hateful content" },
  { value: "copyright", label: "Copyright / copied content" },
  { value: "broken", label: "Broken or misleading translator" },
  { value: "other", label: "Other" },
];

export function TranslatorPublic() {
  const [def, setDef] = useState<TranslatorDef | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "invalid">("loading");

  useEffect(() => {
    const load = () => {
      const hash = window.location.hash.replace(/^#/, "");
      const params = new URLSearchParams(hash);
      const data = params.get("d") ?? (hash.includes("=") ? "" : hash);
      if (!data) { setState("invalid"); return; }
      decodeTranslator(data).then((d) => {
        if (d) { setDef(d); setState("ready"); }
        else setState("invalid");
      });
    };
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);

  if (state === "loading") {
    return <div className="mx-auto max-w-[900px] px-4 py-16 text-center text-text-secondary">Loading translator…</div>;
  }
  if (state === "invalid" || !def) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-text-main">This translator link isn’t valid</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
          The link may be incomplete or damaged. Check that you copied the whole link, or create your own translator instead.
        </p>
        <a href="/create-translator" className={`${primary} mt-5`}>Create Your Own Translator</a>
      </div>
    );
  }

  return <TranslatorPublicView def={def} />;
}

export function TranslatorPublicView({
  def, slug, embed = false, isOfficial = false, views: initialViews, related = [],
}: {
  def: TranslatorDef;
  slug?: string;
  embed?: boolean;
  isOfficial?: boolean;
  views?: number;
  related?: RelatedTranslator[];
}) {
  const { copy, show, node } = useToast();
  const appearance = normalizeAppearance(def.appearance);
  const theme = TRANSLATOR_THEMES[appearance.theme]!;
  const fontPx = FONT_SIZES[appearance.fontSize]!.px;
  const [input, setInput] = useState("");
  const [swapped, setSwapped] = useState(false);
  const [views, setViews] = useState<number | undefined>(initialViews);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]!.value);
  const [reportNote, setReportNote] = useState("");
  const [reportHoneypot, setReportHoneypot] = useState("");
  const [reporting, setReporting] = useState(false);
  const [suggestFrom, setSuggestFrom] = useState("");
  const [suggestTo, setSuggestTo] = useState("");
  const [suggestNote, setSuggestNote] = useState("");
  const [suggestHoneypot, setSuggestHoneypot] = useState("");

  const output = useMemo(
    () => translate(input, def, swapped ? "reverse" : "forward"),
    [def, input, swapped],
  );
  const fromLang = swapped ? def.lang2 : def.lang1;
  const toLang = swapped ? def.lang1 : def.lang2;
  const ruleCount = countRules(def);
  const catLabel = categoryLabel(def.category);

  /* View counting: at most once per browser per slug per 24h. The server
     no longer increments on render; this client POST is the only counter. */
  const viewCountedRef = useRef(false);
  useEffect(() => {
    if (embed || !slug || viewCountedRef.current) return;
    viewCountedRef.current = true;
    const key = `lingojam-translator-view:${slug}`;
    let last = 0;
    try { last = Number(localStorage.getItem(key)) || 0; } catch { /* private mode */ }
    if (Date.now() - last < VIEW_COUNT_WINDOW_MS) return;
    let visitorId = "";
    try {
      visitorId = localStorage.getItem("lingojam-visitor-id") ?? "";
      if (!visitorId) {
        visitorId = crypto.randomUUID();
        localStorage.setItem("lingojam-visitor-id", visitorId);
      }
    } catch { /* private mode: server falls back to IP+UA */ }
    fetch(`/api/translators/${encodeURIComponent(slug)}/view`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ visitorId }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        try { localStorage.setItem(key, String(Date.now())); } catch { /* ignore */ }
        if (data && typeof data.views === "number") setViews(data.views);
      })
      .catch(() => { /* counting is best-effort; never block the page */ });
  }, [embed, slug]);

  const randomSentence = () => {
    const own = (def.sampleSentences ?? []).map((s) => s.trim()).filter(Boolean);
    const pool = own.length > 0 ? own : [...DEFAULT_SAMPLE_SENTENCES];
    if (pool.length === 0) return;
    let pick = pool[Math.floor(Math.random() * pool.length)]!;
    if (pool.length > 1 && pick === input) {
      pick = pool[(pool.indexOf(pick) + 1) % pool.length]!;
    }
    setSwapped(false); // samples are written in lang1
    setInput(pick);
  };

  const submitSuggestion = async () => {
    if (!slug) return;
    try {
      const res = await fetch(`/api/translators/${encodeURIComponent(slug)}/suggestions`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ fromWord: suggestFrom, toWord: suggestTo, note: suggestNote, website: suggestHoneypot }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { show(data.error || "Suggestion failed — try again"); return; }
      setSuggestFrom(""); setSuggestTo(""); setSuggestNote("");
      show("Suggestion sent ✓ The owner can approve it");
    } catch { show("Suggestion failed — check your connection"); }
  };

  const submitReport = async () => {
    if (!slug) return;
    setReporting(true);
    try {
      const res = await fetch(`/api/translators/${encodeURIComponent(slug)}/report`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason: reportReason, note: reportNote, website: reportHoneypot }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { show(data.error || "Report failed — try again"); return; }
      setReportOpen(false); setReportNote("");
      show("Report sent ✓ Thank you");
    } catch { show("Report failed — check your connection"); }
    finally { setReporting(false); }
  };

  /* About: hand-written def.about wins; official translators without one
     get generated copy. Community translators without about show nothing. */
  const aboutText = embed
    ? ""
    : def.about?.trim() || (isOfficial ? generateOfficialAbout(def) : "");
  const aboutWords = aboutText ? aboutText.split(/\s+/).filter(Boolean) : [];
  const aboutCollapsible = aboutWords.length > 150;
  const aboutShown = aboutCollapsible && !aboutExpanded
    ? `${aboutWords.slice(0, 150).join(" ")}…`
    : aboutText;

  // Theme colours via CSS vars so dark mode can override the light "soft"
  // background / "ink" text (inline styles would stay light in dark mode).
  const themeVars = {
    "--tr-soft": theme.soft,
    "--tr-ink": theme.ink,
    "--tr-accent": theme.accent,
  } as CSSProperties;

  return (
    <div
      className={`mx-auto space-y-5 bg-[var(--tr-soft)] px-4 sm:px-6 dark:bg-bg-secondary ${
        embed ? "max-w-[760px] py-4" : "my-6 max-w-[1000px] rounded-3xl py-6"
      }`}
      style={themeVars}
    >
      {node}
      <header className="text-center">
        <h1 className="font-display text-3xl font-bold text-[var(--tr-ink)] dark:text-text-main">
          {def.name || "Translator"}{" "}
          {isOfficial && (
            <span className="align-middle text-xs font-bold tracking-wide text-white uppercase"
              style={{ background: theme.accent, borderRadius: 999, padding: "3px 10px" }}>
              ★ Official
            </span>
          )}
        </h1>
        {def.subtitle && (
          <p className="mt-1 text-base font-medium text-[var(--tr-accent)] dark:text-brand-primary-soft">
            {def.subtitle}
          </p>
        )}
        {def.description && <p className="mx-auto mt-2 max-w-2xl text-sm text-text-secondary">{def.description}</p>}
        <p className="mt-2 text-xs font-semibold tracking-wide text-text-secondary uppercase">
          {def.lang1} ⇄ {def.lang2} · {rulesLabel(ruleCount)}
          {!embed && typeof views === "number" ? ` · ${viewsLabel(views)}` : ""}
          {catLabel ? ` · ${catLabel}` : ""}
          {def.isPrivate ? " · Unlisted" : ""}
        </p>
      </header>

      <section className={card} aria-label="Translator">
        <div className="grid items-start gap-4 md:grid-cols-2">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label className={label} htmlFor="pub-input">{fromLang}</label>
              <button type="button" className={`${btn} mb-1 px-3 text-xs`}
                data-testid="random-sentence" onClick={randomSentence}>
                🎲 Random sentence
              </button>
            </div>
            <textarea id="pub-input" data-testid="public-input" className={`${field} min-h-44 resize-y`} rows={9}
              value={input} style={{ fontSize: fontPx }}
              onChange={(e) => setInput(e.target.value)} placeholder={`Type in ${fromLang}…`} />
          </div>
          <div>
            <label className={`${label} md:pt-1.5`} htmlFor="pub-output">{toLang}</label>
            <textarea id="pub-output" data-testid="public-output"
              className={`${field} min-h-44 resize-y bg-bg-subtle/50 dark:bg-bg-subtle/40`} rows={9}
              style={{ fontSize: fontPx }}
              value={output} readOnly placeholder={`Translation in ${toLang}…`} />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={primary} data-testid="public-copy"
            disabled={!output} onClick={() => copy(output, "Translation copied ✓")}>
            Copy
          </button>
          <button type="button" className={btn} data-testid="public-clear"
            disabled={!input} onClick={() => setInput("")}>
            Clear
          </button>
          <button type="button" className={btn} data-testid="public-swap"
            aria-label="Swap languages" disabled={!def.reverse}
            title={def.reverse ? "Swap direction" : "Reverse translation is off for this translator"}
            onClick={() => { setSwapped((s) => !s); setInput(output); }}>
            ⇄ Swap direction
          </button>
          {!embed && (
            <button type="button" className={btn} data-testid="public-share"
              onClick={() => copy(window.location.href, "Link copied ✓")}>
              Share link
            </button>
          )}
          {slug && !embed && (
            <button type="button" className={`${btn} ml-auto`} data-testid="report-open"
              aria-expanded={reportOpen} onClick={() => setReportOpen((o) => !o)}>
              ⚑ Report
            </button>
          )}
        </div>

        {slug && !embed && reportOpen && (
          <div className="mt-4 rounded-2xl border border-border-subtle bg-bg-subtle/40 p-4 dark:bg-bg-subtle/30"
            data-testid="report-form">
            <h2 className="text-sm font-bold text-text-main">Report this translator</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Tell us what is wrong and we will take a look. No account needed.
            </p>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
              className="hidden" value={reportHoneypot}
              onChange={(e) => setReportHoneypot(e.target.value)} />
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
              <select aria-label="Report reason" data-testid="report-reason" className={field}
                value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                {REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
              <input aria-label="Report note (optional)" data-testid="report-note" className={field}
                placeholder="Note (optional)" value={reportNote}
                onChange={(e) => setReportNote(e.target.value)} />
              <button type="button" className={primary} data-testid="report-submit"
                disabled={reporting} onClick={submitReport}>
                {reporting ? "Sending…" : "Send report"}
              </button>
            </div>
          </div>
        )}
      </section>

      {aboutText && (
        <section className={card} aria-label={`About ${def.name}`} data-testid="translator-about">
          <h2 className="font-display text-lg font-bold text-text-main">
            About the {def.name} Translator
          </h2>
          <div className="mt-2 space-y-3 text-sm leading-relaxed whitespace-pre-wrap text-text-secondary">
            {aboutShown}
          </div>
          {aboutCollapsible && (
            <button type="button" className={`${btn} mt-3`} data-testid="about-toggle"
              aria-expanded={aboutExpanded}
              onClick={() => setAboutExpanded((e) => !e)}>
              {aboutExpanded ? "Read less" : `Read more (${countWords(aboutText)} words)`}
            </button>
          )}
        </section>
      )}

      {slug && !embed && (
        <section className={card} aria-label="Suggest a word">
          <h2 className="font-display text-lg font-bold text-text-main">Suggest a word</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Missing a word? Suggest a {def.lang1} → {def.lang2} pair and the owner can approve it.
          </p>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
            className="hidden" value={suggestHoneypot} onChange={(e) => setSuggestHoneypot(e.target.value)} />
          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <input aria-label={`Suggested ${def.lang1} word`} data-testid="suggest-from" className={field}
              placeholder={def.lang1} value={suggestFrom} onChange={(e) => setSuggestFrom(e.target.value)} />
            <input aria-label={`Suggested ${def.lang2} word`} data-testid="suggest-to" className={field}
              placeholder={def.lang2} value={suggestTo} onChange={(e) => setSuggestTo(e.target.value)} />
            <input aria-label="Suggestion note (optional)" className={field}
              placeholder="Note (optional)" value={suggestNote} onChange={(e) => setSuggestNote(e.target.value)} />
            <button type="button" className={primary} data-testid="suggest-submit"
              disabled={!suggestFrom.trim() || !suggestTo.trim()} onClick={submitSuggestion}>
              Send Suggestion
            </button>
          </div>
        </section>
      )}

      {slug && !embed && (
        <section aria-label="Related translators" data-testid="related-translators">
          <h2 className="font-display text-xl font-bold text-[var(--tr-ink)] dark:text-text-main">
            Related translators
          </h2>
          {related.length === 0 ? (
            <p className="mt-2 text-sm text-text-secondary">
              No related translators yet —{" "}
              <a className="font-semibold text-brand-primary underline" href="/translators">
                browse all translators
              </a>{" "}
              to find more.
            </p>
          ) : (
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.slice(0, 6).map((d) => (
                <article key={d.slug} className={card}>
                  <h3 className="font-display text-lg font-bold text-text-main">
                    <a className="hover:text-brand-primary" href={`/t/${d.slug}`}>{d.name}</a>{" "}
                    {d.isOfficial && (
                      <span className="align-middle rounded-full bg-brand-primary px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                        ★ Official
                      </span>
                    )}
                  </h3>
                  {d.subtitle && <p className="text-sm font-medium text-brand-primary">{d.subtitle}</p>}
                  <p className="mt-1 line-clamp-2 min-h-10 text-sm text-text-secondary">{d.description}</p>
                  <p className="mt-2 text-xs font-semibold tracking-wide text-text-secondary uppercase">
                    {d.lang1} ⇄ {d.lang2} · {rulesLabel(d.ruleCount)} · {viewsLabel(d.views)}
                    {categoryLabel(d.category) ? ` · ${categoryLabel(d.category)}` : ""}
                  </p>
                  <div className="mt-3"><a className={primary} href={`/t/${d.slug}`}>Open</a></div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {!embed && (
        <section className={`${card} text-center`}>
          <h2 className="font-display text-xl font-bold text-text-main">Make your own translator</h2>
          <p className="mx-auto mt-1 max-w-lg text-sm text-text-secondary">
            Add your own words and phrases, test it live, and share it with one link — free, no account needed.
          </p>
          <a href="/create-translator" className={`${primary} mt-4`}>Create a Translator</a>
        </section>
      )}
      {embed && (
        <p className="text-center text-xs text-text-secondary">
          Powered by <a className="font-semibold underline" href="/create-translator" target="_blank" rel="noreferrer">LingoJam — create your own translator</a>
        </p>
      )}
    </div>
  );
}
