"use client";
import { useEffect, useMemo, useState } from "react";
import { decodeTranslator, translate, type TranslatorDef } from "@/lib/translator/engine";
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

export function TranslatorPublicView({ def }: { def: TranslatorDef }) {
  const { copy, node } = useToast();
  const [input, setInput] = useState("");
  const [swapped, setSwapped] = useState(false);
  const output = useMemo(
    () => translate(input, def, swapped ? "reverse" : "forward"),
    [def, input, swapped],
  );
  const fromLang = swapped ? def.lang2 : def.lang1;
  const toLang = swapped ? def.lang1 : def.lang2;
  const ruleCount = def.words.length + def.phrases.length + def.prefixes.length + def.suffixes.length + def.infix.length;

  return (
    <div className="mx-auto max-w-[1000px] space-y-5 px-4 py-6 sm:px-6">
      {node}
      <header className="text-center">
        <h1 className="font-display text-3xl font-bold text-text-main">{def.name || "Translator"}</h1>
        {def.subtitle && <p className="mt-1 text-base font-medium text-brand-primary">{def.subtitle}</p>}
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

      <section className={`${card} text-center`}>
        <h2 className="font-display text-xl font-bold text-text-main">Make your own translator</h2>
        <p className="mx-auto mt-1 max-w-lg text-sm text-text-secondary">
          Add your own words and phrases, test it live, and share it with one link — free, no account needed.
        </p>
        <a href="/create-translator" className={`${primary} mt-4`}>Create a Translator</a>
      </section>
    </div>
  );
}
