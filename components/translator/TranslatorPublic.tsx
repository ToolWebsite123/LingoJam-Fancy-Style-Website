"use client";
import { useEffect, useMemo, useState } from "react";
import {
  FONT_SIZES, TRANSLATOR_THEMES, countRules, decodeTranslator, normalizeAppearance,
  translate, type TranslatorDef,
} from "@/lib/translator/engine";
import { btn, card, field, label, primary, useToast } from "./shared";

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

export function TranslatorPublicView({ def, slug, embed = false, isOfficial = false }: {
  def: TranslatorDef; slug?: string; embed?: boolean; isOfficial?: boolean;
}) {
  const { copy, show, node } = useToast();
  const appearance = normalizeAppearance(def.appearance);
  const theme = TRANSLATOR_THEMES[appearance.theme]!;
  const fontPx = FONT_SIZES[appearance.fontSize]!.px;
  const [suggestFrom, setSuggestFrom] = useState("");
  const [suggestTo, setSuggestTo] = useState("");
  const [suggestNote, setSuggestNote] = useState("");
  const [suggestHoneypot, setSuggestHoneypot] = useState("");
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
  const [input, setInput] = useState("");
  const [swapped, setSwapped] = useState(false);
  const output = useMemo(
    () => translate(input, def, swapped ? "reverse" : "forward"),
    [def, input, swapped],
  );
  const fromLang = swapped ? def.lang2 : def.lang1;
  const toLang = swapped ? def.lang1 : def.lang2;
  const ruleCount = countRules(def);

  return (
    <div className={`mx-auto space-y-5 px-4 sm:px-6 ${embed ? "max-w-[760px] py-4" : "max-w-[1000px] py-6"}`}
      style={{ background: theme.soft, borderRadius: embed ? 0 : 24 }}>
      {node}
      <header className="text-center">
        <h1 className="font-display text-3xl font-bold" style={{ color: theme.ink }}>
          {def.name || "Translator"}{" "}
          {isOfficial && (
            <span className="align-middle text-xs font-bold tracking-wide text-white uppercase"
              style={{ background: theme.accent, borderRadius: 999, padding: "3px 10px" }}>
              ★ Official
            </span>
          )}
        </h1>
        {def.subtitle && <p className="mt-1 text-base font-medium" style={{ color: theme.accent }}>{def.subtitle}</p>}
        {def.description && <p className="mx-auto mt-2 max-w-2xl text-sm text-text-secondary">{def.description}</p>}
        <p className="mt-2 text-xs font-semibold tracking-wide text-text-secondary uppercase">
          {def.lang1} ⇄ {def.lang2} · {ruleCount} rules{def.isPrivate ? " · Private link" : ""}
        </p>
      </header>

      <section className={card} aria-label="Translator">
        <div className="grid items-start gap-3 md:grid-cols-[1fr_auto_1fr]">
          <div>
            <label className={label} htmlFor="pub-input">{fromLang}</label>
            <textarea id="pub-input" data-testid="public-input" className={field} rows={6} value={input}
              style={{ fontSize: fontPx }}
              onChange={(e) => setInput(e.target.value)} placeholder={`Type in ${fromLang}…`} />
          </div>
          <button type="button" aria-label="Swap languages" disabled={!def.reverse}
            title={def.reverse ? "Swap direction" : "Reverse translation is off for this translator"}
            onClick={() => { setSwapped((s) => !s); setInput(output); }}
            className={`${btn} mx-auto mt-6 h-11 w-11 !rounded-full !px-0 text-lg`}>
            ⇄
          </button>
          <div>
            <label className={label} htmlFor="pub-output">{toLang}</label>
            <textarea id="pub-output" data-testid="public-output" className={`${field} bg-bg-subtle/50`} rows={6}
              style={{ fontSize: fontPx }}
              value={output} readOnly placeholder={`Translation in ${toLang}…`} />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={primary} disabled={!output} onClick={() => copy(output, "Translation copied ✓")}>
            Copy Translation
          </button>
          <button type="button" className={btn} onClick={() => copy(window.location.href, "Link copied ✓")}>
            Copy Link to This Translator
          </button>
        </div>
      </section>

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
