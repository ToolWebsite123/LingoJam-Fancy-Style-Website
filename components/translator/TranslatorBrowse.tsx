"use client";
import { useEffect, useMemo, useState } from "react";
import {
  PRESETS, countRules, encodeTranslator, loadSaved, storeSaved, type TranslatorDef,
} from "@/lib/translator/engine";
import { rulesLabel, viewsLabel } from "@/lib/utils/plural";
import { btn, card, categoryLabel, field, primary, useToast } from "./shared";

interface CommunityTranslator {
  slug: string; name: string; subtitle: string; lang1: string; lang2: string;
  description: string; views: number; ruleCount: number; isOfficial?: boolean;
  category?: string;
}
type BrowseFilter = "all" | "official" | "community";
type BrowseSort = "popular" | "newest";
const PAGE_SIZE = 24;

export function TranslatorBrowse() {
  const { show, node } = useToast();
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<TranslatorDef[]>([]);
  const [links, setLinks] = useState<Record<string, string>>({});
  const [community, setCommunity] = useState<CommunityTranslator[]>([]);
  const [communityState, setCommunityState] = useState<"loading" | "ready" | "error">("loading");
  const [filter, setFilter] = useState<BrowseFilter>("all");
  const [sort, setSort] = useState<BrowseSort>("popular");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState<number | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => { setSaved(loadSaved()); }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => {
      const params = new URLSearchParams({
        search: query.trim(),
        filter,
        sort,
        limit: String(PAGE_SIZE),
        offset: String((page - 1) * PAGE_SIZE),
      });
      fetch(`/api/translators?${params.toString()}`)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("api"))))
        .then((data) => {
          if (cancelled) return;
          const list: CommunityTranslator[] = data.translators ?? [];
          setCommunity(list);
          setHasMore(
            typeof data.hasMore === "boolean" ? data.hasMore : list.length === PAGE_SIZE,
          );
          setTotal(typeof data.total === "number" ? data.total : null);
          setCommunityState("ready");
        })
        .catch(() => { if (!cancelled) setCommunityState("error"); });
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [query, filter, sort, page]);

  const totalPages = total !== null ? Math.max(1, Math.ceil(total / PAGE_SIZE)) : null;
  const canPrev = page > 1;
  const canNext = totalPages !== null ? page < totalPages : hasMore;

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

  const metaLine = (d: {
    lang1: string; lang2: string; ruleCount: number; views?: number;
    category?: string; isPrivate?: boolean;
  }) => (
    <p className="mt-2 text-xs font-semibold tracking-wide text-text-secondary uppercase">
      {d.lang1} ⇄ {d.lang2} · {rulesLabel(d.ruleCount)}
      {typeof d.views === "number" ? ` · ${viewsLabel(d.views)}` : ""}
      {categoryLabel(d.category) ? ` · ${categoryLabel(d.category)}` : ""}
      {d.isPrivate ? " · Unlisted" : ""}
    </p>
  );

  const renderCard = (d: TranslatorDef, isMine: boolean) => (
    <article key={(d.id ?? d.name) + (isMine ? "-mine" : "-sample")} className={card}>
      <h3 className="font-display text-lg font-bold text-text-main">{d.name}</h3>
      {d.subtitle && <p className="text-sm font-medium text-brand-primary">{d.subtitle}</p>}
      <p className="mt-1 line-clamp-2 min-h-10 text-sm text-text-secondary">{d.description}</p>
      {metaLine({
        lang1: d.lang1, lang2: d.lang2, ruleCount: countRules(d),
        category: d.category, isPrivate: d.isPrivate,
      })}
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
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <input type="search" aria-label="Search translators" data-testid="browse-search"
          className={`${field} sm:max-w-md`} placeholder="Search translators… e.g. pirate, uwu, leet"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        <label className="flex items-center gap-2 text-sm font-semibold text-text-main">
          Show
          <select aria-label="Filter translators" data-testid="browse-filter" className={field}
            value={filter}
            onChange={(e) => { setFilter(e.target.value as BrowseFilter); setPage(1); }}>
            <option value="all">All</option>
            <option value="official">Official</option>
            <option value="community">Community</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-text-main">
          Sort
          <select aria-label="Sort translators" data-testid="browse-sort" className={field}
            value={sort}
            onChange={(e) => { setSort(e.target.value as BrowseSort); setPage(1); }}>
            <option value="popular">Popular</option>
            <option value="newest">Newest</option>
          </select>
        </label>
        <a href="/create-translator" className={`${primary} sm:ml-auto`}>+ Create a Translator</a>
      </div>

      <section aria-label="Published translators">
        <h2 className="font-display text-xl font-bold text-text-main">Published Translators</h2>
        {communityState === "loading" ? (
          <p className="mt-2 text-sm text-text-secondary">Loading published translators…</p>
        ) : communityState === "error" ? (
          <p className="mt-2 text-sm text-text-secondary">Could not load published translators right now.</p>
        ) : community.length === 0 ? (
          <p className="mt-2 text-sm text-text-secondary">
            {q
              ? `No published translators match “${query}”.`
              : filter === "official"
                ? "No official translators yet."
                : filter === "community"
                  ? "No community translators yet — be the first to publish one!"
                  : "No published translators yet — be the first to publish one!"}
          </p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {community.map((d) => (
              <article key={d.slug} className={card}>
                <h3 className="font-display text-lg font-bold text-text-main">
                  {d.name}{" "}
                  {d.isOfficial && (
                    <span className="align-middle rounded-full bg-brand-primary px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                      ★ Official
                    </span>
                  )}
                </h3>
                {d.subtitle && <p className="text-sm font-medium text-brand-primary">{d.subtitle}</p>}
                <p className="mt-1 line-clamp-2 min-h-10 text-sm text-text-secondary">{d.description}</p>
                {metaLine(d)}
                <div className="mt-3"><a className={primary} href={`/t/${d.slug}`}>Open</a></div>
              </article>
            ))}
          </div>
        )}

        <nav aria-label="Published translators pages"
          className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button type="button" className={btn} data-testid="browse-prev"
            disabled={!canPrev} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            ← Prev
          </button>
          <span className="text-sm font-semibold text-text-secondary" data-testid="browse-page-info">
            Page {page}{totalPages !== null ? ` of ${totalPages}` : ""}
            {total !== null ? ` · ${total.toLocaleString("en-US")} translators` : ""}
          </span>
          <button type="button" className={btn} data-testid="browse-next"
            disabled={!canNext} onClick={() => setPage((p) => p + 1)}>
            Next →
          </button>
        </nav>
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
