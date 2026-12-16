"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FONT_SIZES, PRESETS, RULE_KINDS, TRANSLATOR_THEMES, columnsFromPairs, countRules,
  decodeTranslator, emptyTranslator, encodeTranslator, loadSaved, normalizeAppearance,
  pairsFromColumns, regexPatternError, storeSaved, translate,
  type RuleKind, type TranslatorDef,
} from "@/lib/translator/engine";
import { btn, card, categoryOptions, field, label, primary, useToast } from "./shared";

const TAB_LABELS: Record<RuleKind, string> = {
  words: "Words", phrases: "Phrases", prefixes: "Prefixes", suffixes: "Suffixes",
  infix: "Infix", regex: "Regex",
};
const TAB_HINTS: Record<RuleKind, string> = {
  words: "One word per line. Top rows win if a word is repeated.",
  phrases: "Whole phrases — checked before single words. Top rows win.",
  prefixes: "Word beginnings, e.g. un → not- (only when the word is longer).",
  suffixes: "Word endings, e.g. ing → in'.",
  infix: "Letter swaps inside a word, e.g. r → w.",
  regex: "Advanced patterns on the whole text, e.g. rain → cake, or (\\w+)ing → $1in'. Runs after words/phrases.",
};
type Cols = Record<RuleKind, [string, string]>;

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
}

function colsFromDef(def: TranslatorDef): Cols {
  return Object.fromEntries(RULE_KINDS.map((k) => [k, columnsFromPairs(def[k] ?? [])])) as Cols;
}

export function TranslatorEditor() {
  const { show, copy, node } = useToast();
  const [def, setDef] = useState<TranslatorDef>(() => ({
    ...emptyTranslator(), name: "My Translator",
    words: [["hello", "hewwo"], ["friend", "fwiend"]],
  }));
  const [cols, setCols] = useState<Cols>(() => colsFromDef(def));
  const [tab, setTab] = useState<RuleKind>("words");
  const [test, setTest] = useState("Hello friend, thank you!");
  const [shareUrl, setShareUrl] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState<{ slug: string; url: string; editUrl: string } | null>(null);
  const [editSlug, setEditSlug] = useState("");
  const [editToken, setEditToken] = useState("");
  const [analytics, setAnalytics] = useState<{
    views: number; ruleCount: number; createdAt: string; updatedAt: string;
  } | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetId = useRef<string | undefined>(undefined);
  const [suggestions, setSuggestions] = useState<
    { id: number; fromWord: string; toWord: string; note: string; createdAt: string }[]
  >([]);

  const liveDef = useMemo<TranslatorDef>(() => ({
    ...def,
    words: pairsFromColumns(...cols.words),
    phrases: pairsFromColumns(...cols.phrases),
    prefixes: pairsFromColumns(...cols.prefixes),
    suffixes: pairsFromColumns(...cols.suffixes),
    infix: pairsFromColumns(...cols.infix),
    regex: pairsFromColumns(...cols.regex),
    category: def.category ?? categoryOptions()[0]?.value,
    about: (def.about ?? "").trim(),
    sampleSentences: (def.sampleSentences ?? [])
      .map((line) => line.trim()).filter(Boolean).slice(0, 30),
  }), [def, cols]);

  // Load from share hash (edit a shared translator) or saved id
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const slugParam = query.get("slug"), tokenParam = query.get("edit");
    if (slugParam && tokenParam) {
      setEditSlug(slugParam); setEditToken(tokenParam);
      fetch(`/api/translators/${encodeURIComponent(slugParam)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.translator) {
            const loaded = { ...emptyTranslator(), ...data.translator };
            setDef(loaded); setCols(colsFromDef(loaded));
            setPublished({ slug: slugParam, url: `/t/${slugParam}`,
              editUrl: `/create-translator?slug=${slugParam}&edit=${tokenParam}` });
            setAnalytics({
              views: data.views ?? 0, ruleCount: data.ruleCount ?? countRules(loaded),
              createdAt: data.createdAt ?? "", updatedAt: data.updatedAt ?? "",
            });
          }
        }).catch(() => {});
      fetch(`/api/translators/${encodeURIComponent(slugParam)}/suggestions`,
        { headers: { "x-edit-token": tokenParam } })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => { if (data?.suggestions) setSuggestions(data.suggestions); })
        .catch(() => {});
      return;
    }
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const params = new URLSearchParams(hash);
    const savedId = params.get("saved");
    if (savedId) {
      const found = loadSaved().find((t) => t.id === savedId);
      if (found) { const d = { ...emptyTranslator(), ...found }; setDef(d); setCols(colsFromDef(d)); return; }
    }
    const data = params.get("d") ?? (hash.includes("=") ? "" : hash);
    if (data) {
      decodeTranslator(data).then((d) => {
        if (d) { const nd = { ...emptyTranslator(), ...d }; setDef(nd); setCols(colsFromDef(nd)); }
      });
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  /* Cloudflare Turnstile: only when a site key is configured. Without a
     key nothing renders and publishing works exactly as before. */
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileRef.current) return;
    let cancelled = false;
    const renderWidget = () => {
      const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (cancelled || !api || !turnstileRef.current || turnstileWidgetId.current) return;
      turnstileWidgetId.current = api.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (token: string) => setTurnstileToken(token),
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => setTurnstileToken(""),
      });
    };
    if ((window as unknown as { turnstile?: TurnstileApi }).turnstile) {
      renderWidget();
    } else {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]',
      );
      if (existing) {
        existing.addEventListener("load", renderWidget);
      } else {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.addEventListener("load", renderWidget);
        document.head.appendChild(script);
      }
    }
    return () => {
      cancelled = true;
      const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (api && turnstileWidgetId.current) {
        try { api.remove(turnstileWidgetId.current); } catch { /* already gone */ }
        turnstileWidgetId.current = undefined;
      }
    };
  }, []);

  const set = (patch: Partial<TranslatorDef>) => setDef((d) => ({ ...d, ...patch }));
  const setCol = (kind: RuleKind, side: 0 | 1, value: string) =>
    setCols((c) => ({ ...c, [kind]: side === 0 ? [value, c[kind][1]] : [c[kind][0], value] }));

  const sortTab = () => {
    const pairs = pairsFromColumns(...cols[tab]).sort((a, b) => a[0].localeCompare(b[0]));
    setCols((c) => ({ ...c, [tab]: columnsFromPairs(pairs) }));
    show("Sorted A–Z ✓");
  };

  const loadPreset = (preset: TranslatorDef) => {
    const loaded = { ...emptyTranslator(), ...preset };
    setDef(loaded);
    setCols(colsFromDef(loaded));
    setShareUrl("");
    show(`Loaded “${preset.name}” ✓`);
  };

  const save = () => {
    const list = loadSaved();
    const id = liveDef.id ?? `t-${Date.now().toString(36)}`;
    const entry = { ...liveDef, id };
    const idx = list.findIndex((t) => t.id === id);
    if (idx >= 0) list[idx] = entry; else list.unshift(entry);
    storeSaved(list);
    setDef((d) => ({ ...d, id }));
    show("Saved to My Translators ✓");
  };

  const makeShareUrl = async () => {
    const encoded = await encodeTranslator(liveDef);
    return `${window.location.origin}/translator#d=${encoded}`;
  };
  const copyShare = async () => {
    const url = await makeShareUrl();
    setShareUrl(url);
    await copy(url, "Share link copied ✓");
  };
  const copyEmbed = async () => {
    const url = published
      ? `${window.location.origin}/embed/${published.slug}`
      : shareUrl || (await makeShareUrl());
    if (!published) setShareUrl(url);
    await copy(
      `<iframe src="${url}" title="${liveDef.name || "Translator"}" width="100%" height="520" style="border:0;border-radius:16px" loading="lazy"></iframe>`,
      "Embed code copied ✓",
    );
  };

  const publish = async () => {
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      show("Please complete the verification check first");
      return;
    }
    setPublishing(true);
    try {
      const payload = {
        ...liveDef, website: honeypot,
        ...(TURNSTILE_SITE_KEY ? { turnstileToken } : {}),
      };
      const res = editSlug && editToken
        ? await fetch(`/api/translators/${encodeURIComponent(editSlug)}`, {
            method: "PUT", headers: { "content-type": "application/json", "x-edit-token": editToken },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/translators", {
            method: "POST", headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
          });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { show(data.error || "Publish failed — try again"); return; }
      if (data.editToken) {
        setEditSlug(data.slug); setEditToken(data.editToken);
        setPublished({ slug: data.slug, url: data.url, editUrl: data.editUrl });
      } else {
        setPublished({ slug: editSlug, url: `/t/${editSlug}`,
          editUrl: `/create-translator?slug=${editSlug}&edit=${editToken}` });
      }
      show(editSlug ? "Published page updated ✓" : "Published ✓ Your translator has its own page");
      // Turnstile tokens are single-use: reset for the next publish/update.
      setTurnstileToken("");
      const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (api && turnstileWidgetId.current) {
        try { api.reset(turnstileWidgetId.current); } catch { /* ignore */ }
      }
    } catch { show("Publish failed — check your connection"); }
    finally { setPublishing(false); }
  };

  const actOnSuggestion = async (id: number, action: "approve" | "dismiss") => {
    try {
      const res = await fetch(
        `/api/translators/${encodeURIComponent(editSlug)}/suggestions/${id}`,
        { method: "PUT", headers: { "content-type": "application/json", "x-edit-token": editToken },
          body: JSON.stringify({ action }) },
      );
      if (!res.ok) { show("Could not update suggestion"); return; }
      setSuggestions((list) => list.filter((x) => x.id !== id));
      if (action === "approve") {
        const found = suggestions.find((x) => x.id === id);
        if (found && !liveDef.words.some(([f]) => f.toLowerCase() === found.fromWord.toLowerCase())) {
          const words = [...liveDef.words, [found.fromWord, found.toWord] as [string, string]];
          setCols((c) => ({ ...c, words: columnsFromPairs(words) }));
        }
        show("Suggestion approved ✓ Added to Words");
      } else show("Suggestion dismissed");
    } catch { show("Could not update suggestion"); }
  };

  const [left, right] = cols[tab];
  const leftCount = left.split("\n").filter((l) => l.trim()).length;
  const rightCount = right.split("\n").filter((l) => l.trim()).length;
  const mismatch = leftCount !== rightCount;
  const previewForward = translate(test, liveDef, "forward");
  const previewBack = liveDef.reverse ? translate(previewForward, liveDef, "reverse") : "";

  return (
    <div className="mx-auto max-w-[1100px] space-y-5 px-4 py-6 sm:px-6">
      {node}
      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-text-main">Start from an example:</span>
        {PRESETS.map((p) => (
          <button key={p.name} type="button" className={btn} onClick={() => loadPreset(p)}>{p.name}</button>
        ))}
        <button type="button" className={btn} onClick={() => loadPreset(emptyTranslator())}>Blank</button>
      </div>

      {/* Basics */}
      <section className={card} aria-label="Translator details">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={label} htmlFor="tr-name">Translator name</label>
            <input id="tr-name" className={field} value={def.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. UwU Speak" /></div>
          <div><label className={label} htmlFor="tr-subtitle">Subtitle</label>
            <input id="tr-subtitle" className={field} value={def.subtitle} onChange={(e) => set({ subtitle: e.target.value })} placeholder="Short tagline" /></div>
          <div><label className={label} htmlFor="tr-lang1">Language 1</label>
            <input id="tr-lang1" className={field} value={def.lang1} onChange={(e) => set({ lang1: e.target.value })} /></div>
          <div><label className={label} htmlFor="tr-lang2">Language 2</label>
            <input id="tr-lang2" className={field} value={def.lang2} onChange={(e) => set({ lang2: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={label} htmlFor="tr-desc">Description</label>
            <textarea id="tr-desc" className={field} rows={2} value={def.description} onChange={(e) => set({ description: e.target.value })} placeholder="What does this translator do?" /></div>
          <div>
            <label className={label} htmlFor="tr-category">Category</label>
            <select id="tr-category" data-testid="translator-category" className={field}
              value={def.category ?? categoryOptions()[0]?.value ?? ""}
              onChange={(e) => set({ category: e.target.value })}>
              {categoryOptions().map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="tr-samples">Sample sentences (optional)</label>
            <textarea id="tr-samples" data-testid="sample-sentences" className={field} rows={3}
              value={(def.sampleSentences ?? []).join("\n")}
              onChange={(e) => set({ sampleSentences: e.target.value.split("\n").slice(0, 30) })}
              placeholder={"One sentence per line, up to 30.\nUsed by the Random sentence button."} />
            <p className="mt-1 text-xs text-text-secondary">
              {(def.sampleSentences ?? []).filter((line) => line.trim()).length}/30 sentences
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="tr-about">About this translator (optional)</label>
            <textarea id="tr-about" data-testid="translator-about" className={field} rows={5}
              value={def.about ?? ""} onChange={(e) => set({ about: e.target.value })}
              placeholder="Tell visitors what this translator is, who it is for, and how to use it…" />
            <p className="mt-1 text-xs text-text-secondary">
              Shown on your public page. Aim for 300–600 words
              {" "}({(def.about ?? "").split(/\s+/).filter(Boolean).length} so far) — leave blank to skip.
            </p>
          </div>
        </div>
        <fieldset className="mt-4">
          <legend className={label}>Who can see it?</legend>
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Translator visibility">
            <label className={`flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 text-sm ${
              def.isPrivate
                ? "border-brand-primary bg-bg-subtle/60 dark:bg-bg-subtle/40"
                : "border-border-subtle bg-bg-card"
            }`}>
              <input type="radio" name="translator-visibility" value="unlisted"
                data-testid="visibility-unlisted" checked={def.isPrivate}
                onChange={() => set({ isPrivate: true })}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#800F3A]" />
              <span>
                <span className="font-bold text-text-main">Unlisted</span>
                <span className="block text-text-secondary">
                  Link only — not in Browse, and search engines are told not to index it (noindex).
                </span>
              </span>
            </label>
            <label className={`flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 text-sm ${
              !def.isPrivate
                ? "border-brand-primary bg-bg-subtle/60 dark:bg-bg-subtle/40"
                : "border-border-subtle bg-bg-card"
            }`}>
              <input type="radio" name="translator-visibility" value="public"
                data-testid="visibility-public" checked={!def.isPrivate}
                onChange={() => set({ isPrivate: false })}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#800F3A]" />
              <span>
                <span className="font-bold text-text-main">Public</span>
                <span className="block text-text-secondary">
                  Listed in Browse for everyone, and it can appear on Google.
                </span>
              </span>
            </label>
          </div>
        </fieldset>
        <div className="mt-4 flex flex-wrap gap-5 text-sm font-medium text-text-main">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={def.reverse} onChange={(e) => set({ reverse: e.target.checked })} className="h-4 w-4 accent-[#800F3A]" />
            Allow reverse translation
          </label>
        </div>
      </section>

      {/* Rules */}
      <section className={card} aria-label="Translation rules">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Rule types">
          {RULE_KINDS.map((k) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={tab === k ? primary : btn}>
              {TAB_LABELS[k]} ({pairsFromColumns(...cols[k]).length})
            </button>
          ))}
          <button type="button" className={`${btn} ml-auto`} onClick={sortTab}>Sort A–Z</button>
        </div>
        <p className="mt-2 text-sm text-text-secondary">{TAB_HINTS[tab]} Lines must line up: line 1 on the left becomes line 1 on the right.</p>
        {mismatch && (
          <p role="alert" className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
            ⚠️ Line counts don’t match: {leftCount} on the left, {rightCount} on the right. Extra lines are ignored until both sides line up.
          </p>
        )}
        {tab === "regex" && liveDef.regex.map(([pattern]) => regexPatternError(pattern)).filter(Boolean).length > 0 && (
          <div role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
            {liveDef.regex.map(([pattern], i) => {
              const err = regexPatternError(pattern);
              return err ? <p key={i}>⚠️ Pattern “{pattern.slice(0, 40)}”: {err} It will be skipped.</p> : null;
            })}
          </div>
        )}
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="tr-left">{tab === "regex" ? "Pattern" : def.lang1 || "Language 1"} ({leftCount} lines)</label>
            <textarea id="tr-left" data-testid="rules-left" className={`${field} font-mono`} rows={10} value={left}
              onChange={(e) => setCol(tab, 0, e.target.value)} placeholder={"hello\nfriend"} spellCheck={false} />
          </div>
          <div>
            <label className={label} htmlFor="tr-right">{tab === "regex" ? "Replacement ($1 = first group)" : def.lang2 || "Language 2"} ({rightCount} lines)</label>
            <textarea id="tr-right" data-testid="rules-right" className={`${field} font-mono`} rows={10} value={right}
              onChange={(e) => setCol(tab, 1, e.target.value)} placeholder={"hewwo\nfwiend"} spellCheck={false} />
          </div>
        </div>
      </section>

      {/* Appearance + ordering */}
      <section className={card} aria-label="Appearance and word ordering">
        <h2 className="text-base font-bold text-text-main">Appearance</h2>
        <p className="mt-1 text-sm text-text-secondary">Theme and text size for your public translator page.</p>
        <div className="mt-3 flex flex-wrap items-end gap-4">
          <div>
            <span className={label}>Theme</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Translator theme">
              {Object.entries(TRANSLATOR_THEMES).map(([id, t]) => (
                <button key={id} type="button" role="radio" data-testid={`theme-${id}`}
                  aria-checked={normalizeAppearance(def.appearance).theme === id}
                  onClick={() => set({ appearance: { ...normalizeAppearance(def.appearance), theme: id } })}
                  className="flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-sm font-semibold"
                  style={{
                    borderColor: normalizeAppearance(def.appearance).theme === id ? t.accent : "#e5e7eb",
                    background: t.soft, color: t.ink,
                    outline: normalizeAppearance(def.appearance).theme === id ? `2px solid ${t.accent}` : "none",
                  }}>
                  <span className="inline-block h-3.5 w-3.5 rounded-full" style={{ background: t.accent }} />
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className={label} htmlFor="tr-fontsize">Text size</label>
            <select id="tr-fontsize" data-testid="appearance-fontsize" className={field}
              value={normalizeAppearance(def.appearance).fontSize}
              onChange={(e) => set({ appearance: { ...normalizeAppearance(def.appearance), fontSize: e.target.value } })}>
              {Object.entries(FONT_SIZES).map(([id, f]) => (
                <option key={id} value={id}>{f.label} ({f.px}px)</option>
              ))}
            </select>
          </div>
          <div className="min-w-56 flex-1">
            <label className={label} htmlFor="tr-ordering">Word ordering (optional)</label>
            <input id="tr-ordering" data-testid="ordering-input" className={`${field} font-mono`}
              placeholder="{{2}} {{1}}" value={def.ordering ?? ""}
              onChange={(e) => set({ ordering: e.target.value })} />
            <p className="mt-1 text-xs text-text-secondary">
              {"{{2}} {{1}}"} swaps the first two words of each sentence. Extra words follow in order.
            </p>
          </div>
        </div>
      </section>

      {/* Analytics + suggestions (edit mode) */}
      {editSlug && analytics && (
        <section className={card} aria-label="Analytics and suggestions">
          <h2 className="text-base font-bold text-text-main">📊 Analytics</h2>
          <div className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div className="rounded-xl bg-bg-subtle/60 p-3">
              <p className={label}>Views</p>
              <p data-testid="analytics-views" className="text-xl font-bold text-text-main">{analytics.views}</p>
            </div>
            <div className="rounded-xl bg-bg-subtle/60 p-3">
              <p className={label}>Rules</p>
              <p className="text-xl font-bold text-text-main">{countRules(liveDef)}</p>
            </div>
            <div className="rounded-xl bg-bg-subtle/60 p-3">
              <p className={label}>Created</p>
              <p className="font-semibold text-text-main">
                {analytics.createdAt ? new Date(analytics.createdAt).toLocaleDateString() : "—"}
              </p>
            </div>
            <div className="rounded-xl bg-bg-subtle/60 p-3">
              <p className={label}>Last updated</p>
              <p className="font-semibold text-text-main">
                {analytics.updatedAt ? new Date(analytics.updatedAt).toLocaleDateString() : "—"}
              </p>
            </div>
          </div>
          <h3 className="mt-4 text-sm font-bold text-text-main">
            Visitor word suggestions ({suggestions.length})
          </h3>
          {suggestions.length === 0 ? (
            <p className="mt-1 text-sm text-text-secondary">
              No suggestions yet. Visitors can suggest words from your public page.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {suggestions.map((sg) => (
                <li key={sg.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border-subtle px-3 py-2 text-sm">
                  <span className="font-semibold text-text-main">{sg.fromWord} → {sg.toWord}</span>
                  {sg.note && <span className="text-text-secondary">“{sg.note}”</span>}
                  <span className="ml-auto flex gap-2">
                    <button type="button" className={primary} data-testid={`suggestion-approve-${sg.id}`}
                      onClick={() => actOnSuggestion(sg.id, "approve")}>Approve</button>
                    <button type="button" className={btn} data-testid={`suggestion-dismiss-${sg.id}`}
                      onClick={() => actOnSuggestion(sg.id, "dismiss")}>Dismiss</button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Live preview */}
      <section className={card} aria-label="Live preview">
        <h2 className="text-base font-bold text-text-main">Live preview — test it now</h2>
        <label className={`${label} mt-3`} htmlFor="tr-test">Type in {def.lang1 || "Language 1"}</label>
        <textarea id="tr-test" data-testid="preview-input" className={field} rows={2} value={test} onChange={(e) => setTest(e.target.value)} />
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-bg-subtle/60 p-3">
            <p className={label}>{def.lang2 || "Language 2"}</p>
            <p data-testid="preview-forward" className="min-h-6 text-sm break-words whitespace-pre-wrap text-text-main">{previewForward || "—"}</p>
          </div>
          <div className="rounded-xl bg-bg-subtle/60 p-3">
            <p className={label}>Back to {def.lang1 || "Language 1"}</p>
            <p data-testid="preview-back" className="min-h-6 text-sm break-words whitespace-pre-wrap text-text-main">
              {liveDef.reverse ? previewBack || "—" : "Reverse translation is off"}
            </p>
          </div>
        </div>
      </section>

      {/* Actions */}
      <section className={card} aria-label="Save and share">
        {/* Honeypot: hidden from people, bots fill it */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
          className="hidden" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        {TURNSTILE_SITE_KEY && (
          <div ref={turnstileRef} data-testid="turnstile-widget" className="mb-3" />
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={primary} onClick={publish} disabled={publishing}>
            {publishing ? "Publishing…" : editSlug ? "Update Published Page" : "🚀 Publish — Get Public Page"}
          </button>
          <button type="button" className={btn} onClick={save}>Save to My Translators</button>
          <button type="button" className={btn} onClick={copyShare}>Copy Share Link</button>
          <button type="button" className={btn} onClick={copyEmbed}>Copy Embed Code</button>
          <a className={btn} href="/translators">Browse Translators</a>
        </div>
        {published && (
          <div className="mt-3 rounded-xl bg-emerald-50 px-3 py-3 text-sm text-emerald-900" role="status">
            <p className="font-bold">✅ Your translator is published{liveDef.isPrivate ? " (unlisted — link only, not in Browse or on Google)" : " (public — listed in Browse)"}:</p>
            <p className="mt-1 break-all">Public page:{" "}
              <a className="font-semibold underline" href={published.url}>{window.location.origin}{published.url}</a>
              <button type="button" className={`${btn} ml-2`} onClick={() => copy(`${window.location.origin}${published.url}`, "Public link copied ✓")}>Copy</button>
            </p>
            <p className="mt-2 break-all">Secret edit link:{" "}
              <a className="font-semibold underline" href={published.editUrl}>{window.location.origin}{published.editUrl}</a>
              <button type="button" className={`${btn} ml-2`} onClick={() => copy(`${window.location.origin}${published.editUrl}`, "Edit link copied ✓")}>Copy</button>
            </p>
            <p className="mt-1 font-semibold">⚠️ Save the secret edit link somewhere safe — it is the only way to edit or delete your translator. Anyone with it can change your page, so do not share it.</p>
          </div>
        )}
        {shareUrl && (
          <p className="mt-3 text-sm break-all text-text-secondary">
            Share link: <a className="font-semibold text-brand-primary underline" href={shareUrl}>{shareUrl}</a>
          </p>
        )}
        <p className="mt-3 text-sm text-text-secondary">
          Publish gives your translator its own page — public ones are listed in Browse and can
          appear on Google, unlisted ones open only with the link. No account needed,
          just keep your secret edit link safe. The share link also still works: the translator lives
          inside the link itself. Saved translators stay in this browser.
        </p>
      </section>
    </div>
  );
}
