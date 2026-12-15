"use client";
import { useEffect, useMemo, useState } from "react";
import {
  PRESETS, RULE_KINDS, columnsFromPairs, decodeTranslator, emptyTranslator,
  encodeTranslator, loadSaved, pairsFromColumns, storeSaved, translate,
  type RuleKind, type TranslatorDef,
} from "@/lib/translator/engine";
import { btn, card, field, label, primary, useToast } from "./shared";

const TAB_LABELS: Record<RuleKind, string> = {
  words: "Words", phrases: "Phrases", prefixes: "Prefixes", suffixes: "Suffixes", infix: "Infix",
};
const TAB_HINTS: Record<RuleKind, string> = {
  words: "One word per line. Top rows win if a word is repeated.",
  phrases: "Whole phrases — checked before single words. Top rows win.",
  prefixes: "Word beginnings, e.g. un → not- (only when the word is longer).",
  suffixes: "Word endings, e.g. ing → in'.",
  infix: "Letter swaps inside a word, e.g. r → w.",
};
type Cols = Record<RuleKind, [string, string]>;

function colsFromDef(def: TranslatorDef): Cols {
  return Object.fromEntries(RULE_KINDS.map((k) => [k, columnsFromPairs(def[k])])) as Cols;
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

  const liveDef = useMemo<TranslatorDef>(() => ({
    ...def,
    words: pairsFromColumns(...cols.words),
    phrases: pairsFromColumns(...cols.phrases),
    prefixes: pairsFromColumns(...cols.prefixes),
    suffixes: pairsFromColumns(...cols.suffixes),
    infix: pairsFromColumns(...cols.infix),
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
            setDef(data.translator); setCols(colsFromDef(data.translator));
            setPublished({ slug: slugParam, url: `/t/${slugParam}`,
              editUrl: `/create-translator?slug=${slugParam}&edit=${tokenParam}` });
          }
        }).catch(() => {});
      return;
    }
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const params = new URLSearchParams(hash);
    const savedId = params.get("saved");
    if (savedId) {
      const found = loadSaved().find((t) => t.id === savedId);
      if (found) { setDef(found); setCols(colsFromDef(found)); return; }
    }
    const data = params.get("d") ?? (hash.includes("=") ? "" : hash);
    if (data) {
      decodeTranslator(data).then((d) => {
        if (d) { setDef(d); setCols(colsFromDef(d)); }
      });
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const set = (patch: Partial<TranslatorDef>) => setDef((d) => ({ ...d, ...patch }));
  const setCol = (kind: RuleKind, side: 0 | 1, value: string) =>
    setCols((c) => ({ ...c, [kind]: side === 0 ? [value, c[kind][1]] : [c[kind][0], value] }));

  const sortTab = () => {
    const pairs = pairsFromColumns(...cols[tab]).sort((a, b) => a[0].localeCompare(b[0]));
    setCols((c) => ({ ...c, [tab]: columnsFromPairs(pairs) }));
    show("Sorted A–Z ✓");
  };

  const loadPreset = (preset: TranslatorDef) => {
    setDef({ ...preset });
    setCols(colsFromDef(preset));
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
    const url = shareUrl || (await makeShareUrl());
    setShareUrl(url);
    await copy(
      `<iframe src="${url}" title="${liveDef.name || "Translator"}" width="100%" height="520" style="border:0;border-radius:16px" loading="lazy"></iframe>`,
      "Embed code copied ✓",
    );
  };

  const publish = async () => {
    setPublishing(true);
    try {
      const payload = { ...liveDef, website: honeypot };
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
    } catch { show("Publish failed — check your connection"); }
    finally { setPublishing(false); }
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
        </div>
        <div className="mt-4 flex flex-wrap gap-5 text-sm font-medium text-text-main">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={def.isPrivate} onChange={(e) => set({ isPrivate: e.target.checked })} className="h-4 w-4 accent-[#800F3A]" />
            Private (only people with the link)
          </label>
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
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="tr-left">{def.lang1 || "Language 1"} ({leftCount} lines)</label>
            <textarea id="tr-left" data-testid="rules-left" className={`${field} font-mono`} rows={10} value={left}
              onChange={(e) => setCol(tab, 0, e.target.value)} placeholder={"hello\nfriend"} spellCheck={false} />
          </div>
          <div>
            <label className={label} htmlFor="tr-right">{def.lang2 || "Language 2"} ({rightCount} lines)</label>
            <textarea id="tr-right" data-testid="rules-right" className={`${field} font-mono`} rows={10} value={right}
              onChange={(e) => setCol(tab, 1, e.target.value)} placeholder={"hewwo\nfwiend"} spellCheck={false} />
          </div>
        </div>
      </section>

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
            <p className="font-bold">✅ Your translator is published{liveDef.isPrivate ? " (private — not listed or indexed)" : ""}:</p>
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
          Publish gives your translator its own public page that Google can index — no account needed,
          just keep your secret edit link safe. The share link also still works: the translator lives
          inside the link itself. Saved translators stay in this browser.
        </p>
      </section>
    </div>
  );
}
