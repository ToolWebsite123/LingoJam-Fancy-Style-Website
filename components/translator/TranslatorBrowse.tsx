"use client";
import { useEffect, useMemo, useState } from "react";
import {
  PRESETS, encodeTranslator, loadSaved, storeSaved, type TranslatorDef,
} from "@/lib/translator/engine";
import { btn, card, field, primary, useToast } from "./shared";

interface CommunityTranslator {
  slug: string; name: string; subtitle: string; lang1: string; lang2: string;
  description: string; views: number; ruleCount: number;
}
function ruleCount(d: TranslatorDef) {
  return d.words.length + d.phrases.length + d.prefixes.length + d.suffixes.length + d.infix.length;
}

export function TranslatorBrowse() {
  const { show, node } = useToast();
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<TranslatorDef[]>([]);
  const [links, setLinks] = useState<Record<string, string>>({});
  const [community, setCommunity] = useState<CommunityTranslator[]>([]);
  const [communityState, setCommunityState] = useState<"loading" | "ready" | "error">("loading");

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => { setSaved(loadSaved()); }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    const t = setTimeout(() => {
      fetch(`/api/translators?search=${encodeURIComponent(query.trim())}&limit=50`)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("api"))))
        .then((data) => { setCommunity(data.translators ?? []); setCommunityState("ready"); })
        .catch(() => setCommunityState("error"));
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const q = query.trim().toLowerCase();
  const matches = (d: TranslatorDef) =>
    !q || [d.name, d.subtitle, d.lang1, d.lang2, d.description].join(" ").toLowerCase().includes(q);
  const samples = useMemo(() => PRESETS.filter(matches), [q]); // eslint-disable-line react-hooks/exhaustive-deps
  const mine = useMemo(() => saved.filter(matches), [saved, q]); // eslint-disable-line react-hooks/exhaustive-deps

  const openLink = async (d: TranslatorDef) => {
    const key = d.id ?? d.name;
    if (!links[key]) {
      const encoded = await encodeTranslator(d);
      const url = `/translator#d=${encoded}`;
      setLinks((l) => ({ ...l, [key]: url }));
      return url;
    }
    return links[key];
  };
  const open = async (d: TranslatorDef) => { window.location.assign(await openLink(d)); };

  const remove = (d: TranslatorDef) => {
    const list = saved.filter((t) => t.id !== d.id);
    setSaved(list);
    storeSaved(list);
    show(`Deleted “${d.name}”`);
  };

  const renderCard = (d: TranslatorDef, isMine: boolean) => (
    <article key={(d.id ?? d.name) + (isMine ? "-mine" : "-sample")} className={card}>
      <h3 className="font-display text-lg font-bold text-text-main">{d.name}</h3>
      {d.subtitle && <p className="text-sm font-medium text-brand-primary">{d.subtitle}</p>}
      <p className="mt-1 line-clamp-2 min-h-10 text-sm text-text-secondary">{d.description}</p>
      <p className="mt-2 text-xs font-semibold tracking-wide text-text-secondary uppercase">
        {d.lang1} ⇄ {d.lang2} · {ruleCount(d)} rules{d.isPrivate ? " · Private" : ""}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={primary} onClick={() => open(d)}>Open</button>
        {isMine && (
          <>
            <a className={btn} href={`/create-translator#saved=${encodeURIComponent(d.id ?? "")}`}>Edit</a>
            <button type="button" className={btn} onClick={() => remove(d)}>Delete</button>
          </>
        )}
      </div>
    </article>
  );

  return (
    <div className="mx-auto max-w-[1100px] space-y-8 px-4 py-6 sm:px-6">
      {node}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input type="search" aria-label="Search translators" data-testid="browse-search"
          className={`${field} sm:max-w-md`} placeholder="Search translators… e.g. pirate, uwu, leet"
          value={query} onChange={(e) => setQuery(e.target.value)} />
        <a href="/create-translator" className={`${primary} sm:ml-auto`}>+ Create a Translator</a>
      </div>

      <section aria-label="Community translators">
        <h2 className="font-display text-xl font-bold text-text-main">Community Translators</h2>
        {communityState === "loading" ? (
          <p className="mt-2 text-sm text-text-secondary">Loading published translators…</p>
        ) : communityState === "error" ? (
          <p className="mt-2 text-sm text-text-secondary">Could not load published translators right now.</p>
        ) : community.length === 0 ? (
          <p className="mt-2 text-sm text-text-secondary">
            {q ? `No published translators match “${query}”.` : "No published translators yet — be the first to publish one!"}
          </p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {community.map((d) => (
              <article key={d.slug} className={card}>
                <h3 className="font-display text-lg font-bold text-text-main">{d.name}</h3>
                {d.subtitle && <p className="text-sm font-medium text-brand-primary">{d.subtitle}</p>}
                <p className="mt-1 line-clamp-2 min-h-10 text-sm text-text-secondary">{d.description}</p>
                <p className="mt-2 text-xs font-semibold tracking-wide text-text-secondary uppercase">
                  {d.lang1} ⇄ {d.lang2} · {d.ruleCount} rules · {d.views} views
                </p>
                <div className="mt-3"><a className={primary} href={`/t/${d.slug}`}>Open</a></div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section aria-label="My saved translators">
        <h2 className="font-display text-xl font-bold text-text-main">My Translators</h2>
        {mine.length === 0 ? (
          <p className="mt-2 text-sm text-text-secondary">
            {saved.length === 0
              ? "Nothing saved yet in this browser. Create one and press “Save to My Translators”."
              : "No saved translators match your search."}
          </p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{mine.map((d) => renderCard(d, true))}</div>
        )}
      </section>

      <section aria-label="Sample translators">
        <h2 className="font-display text-xl font-bold text-text-main">Sample Translators</h2>
        {samples.length === 0 ? (
          <p className="mt-2 text-sm text-text-secondary">No sample translators match “{query}”.</p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{samples.map((d) => renderCard(d, false))}</div>
        )}
      </section>
    </div>
  );
}
