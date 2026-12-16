"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CursiveImageFonts, SYMBOLS_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  RISK_NOTES,
  SYMBOLS,
  SYMBOL_CATEGORIES,
  categoryCounts,
  searchSymbols,
  symbolByGlyph,
  type SymbolItem,
} from "@/lib/symbols/symbols";
import { splitGraphemes } from "@/lib/unicode/limits";
import { copyTextToClipboard } from "@/lib/utils/clipboard";

const btn =
  "min-h-10 cursor-pointer rounded-xl border border-border-subtle bg-white px-3 text-sm font-semibold text-text-main hover:border-brand-primary hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-50";
const primary =
  "min-h-10 cursor-pointer rounded-xl bg-brand-primary px-4 text-sm font-bold text-white disabled:opacity-50";
const card = "rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4 sm:p-5";
/** Part 4 item 23: first 40 symbols, then +40 IntersectionObserver batches. */
const PAGE_SIZE = 40;
const FAV_KEY = "lingojam-symbols-favorites";
const RECENT_KEY = "lingojam-symbols-recent";

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadGlyphs(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((g): g is string => typeof g === "string" && Boolean(symbolByGlyph(g)))
      : [];
  } catch {
    return [];
  }
}

const RISK_CLASS: Record<SymbolItem["risk"], string> = {
  Safe: "bg-emerald-50 text-emerald-700",
  "Most apps": "bg-sky-50 text-sky-700",
  "Box risk": "bg-amber-50 text-amber-800",
  Emoji: "bg-pink-50 text-pink-700",
};

export function SymbolsTool() {
  const [tab, setTab] = useState<"symbols" | "image">("symbols");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [safeOnly, setSafeOnly] = useState(false);
  const [view, setView] = useState<"all" | "favorites" | "recent">("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [composer, setComposer] = useState("✧˖° Nova °˖✧");
  const [selected, setSelected] = useState<SymbolItem>(
    () => symbolByGlyph("♛") ?? SYMBOLS[0]!,
  );
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate persisted picks once on mount */
    setFavorites(loadGlyphs(FAV_KEY));
    setRecent(loadGlyphs(RECENT_KEY));
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  useEffect(() => {
    if (loaded) window.localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites, loaded]);
  useEffect(() => {
    if (loaded) window.localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  }, [recent, loaded]);

  const counts = useMemo(() => categoryCounts(), []);
  const filtered = useMemo(() => {
    if (view === "all") return searchSymbols(query, category, safeOnly);
    const glyphs = view === "favorites" ? favorites : recent;
    const items = glyphs
      .map(symbolByGlyph)
      .filter((s): s is SymbolItem => Boolean(s))
      .filter(
        (s) =>
          (category === "all" || s.category === category) &&
          (!safeOnly || s.risk === "Safe" || s.risk === "Most apps"),
      );
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    return tokens.length === 0
      ? items
      : items.filter((s) =>
          tokens.every((t) => `${s.keywords} ${s.glyph}`.includes(t)),
        );
  }, [query, category, safeOnly, view, favorites, recent]);

  // Auto-batch while scrolling; Show more button remains as fallback.
  // Filter/search/category/safe/view changes reset `visible` to PAGE_SIZE
  // in their handlers below.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || visible >= filtered.length) return;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible((v) => v + PAGE_SIZE);
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [filtered.length, visible]);

  const copy = useCallback(async (text: string, label: string) => {
    const res = await copyTextToClipboard(text);
    setToast(res.ok ? label : "Copy blocked by browser");
    setTimeout(() => setToast(""), 2500);
  }, []);

  const touchRecent = useCallback((glyph: string) => {
    setRecent((prev) => [glyph, ...prev.filter((g) => g !== glyph)].slice(0, 48));
  }, []);

  const addToComposer = useCallback(
    (item: SymbolItem) => {
      setSelected(item);
      touchRecent(item.glyph);
      if (item.category === "frames" && item.glyph.includes(" ✦ ")) {
        const [left, right] = item.glyph.split(" ✦ ");
        setComposer((prev) => `${left} ${prev.trim() || "Nova"} ${right}`);
      } else {
        setComposer((prev) => (prev ? `${prev}${item.glyph}` : item.glyph));
      }
    },
    [touchRecent],
  );

  const tileClick = useCallback(
    async (item: SymbolItem) => {
      addToComposer(item);
      await copy(item.glyph, `Copied ${item.glyph} ✓ added to composer`);
    },
    [addToComposer, copy],
  );

  const toggleFavorite = useCallback((glyph: string) => {
    setFavorites((prev) =>
      prev.includes(glyph) ? prev.filter((g) => g !== glyph) : [glyph, ...prev],
    );
  }, []);

  const randomSymbol = useCallback(async () => {
    const item = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]!;
    addToComposer(item);
    await copy(item.glyph, `Random ${item.glyph} copied ✓`);
  }, [addToComposer, copy]);

  const randomCombo = useCallback(async () => {
    const pools = ["stars", "hearts", "flowers", "aesthetic", "combos", "chess"];
    const picks: string[] = [];
    for (let i = 0; i < 5; i++) {
      const pool = SYMBOLS.filter((s) => s.category === pools[i % pools.length]);
      picks.push(pool[Math.floor(Math.random() * pool.length)]!.glyph);
    }
    const combo = picks.join("");
    setComposer(combo);
    await copy(combo, `Random combo copied ✓`);
  }, [copy]);

  const downloadPng = useCallback((text: string, name: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFF8FB";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#8A1538";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let size = 220;
    ctx.font = `${size}px sans-serif`;
    while (ctx.measureText(text).width > 920 && size > 24) {
      size -= 10;
      ctx.font = `${size}px sans-serif`;
    }
    ctx.fillText(text, 512, 256);
    canvas.toBlob((blob) => {
      if (blob) download(blob, name);
    }, "image/png");
  }, []);

  const downloadSvg = useCallback((text: string, name: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="512" viewBox="0 0 1024 512"><rect width="1024" height="512" fill="#FFF8FB"/><text x="512" y="256" font-family="sans-serif" font-size="180" fill="#8A1538" text-anchor="middle" dominant-baseline="middle">${escapeXml(text)}</text></svg>`;
    download(new Blob([svg], { type: "image/svg+xml" }), name);
  }, []);

  const composerStats = `${splitGraphemes(composer).length} characters · ${composer.length} UTF-16 units`;

  return (
    <div className="mx-auto max-w-[1200px] space-y-5 px-3 pt-5 pb-10 sm:px-6">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Fancy symbols tabs">
        {(
          [
            ["symbols", "Copy & Paste Symbols"],
            ["image", "Image Fonts (PNG)"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            data-testid={`symbols-tab-${id === "symbols" ? "copy" : "image"}`}
            onClick={() => setTab(id)}
            className={tab === id ? primary : btn}
          >
            {label}
          </button>
        ))}
        {toast ? (
          <span data-testid="symbols-toast" className="text-sm font-semibold text-brand-primary">
            {toast}
          </span>
        ) : null}
      </div>

      {tab === "image" ? (
        <CursiveImageFonts
          text={composer.trim() || "✧˖° Nova °˖✧"}
          filePrefix="lingojam-fancy-symbols"
          ariaLabel="Fancy symbols image fonts"
          fallbackText="✧˖° Nova °˖✧"
          fonts={SYMBOLS_IMAGE_FONTS}
          fontDir="symbols"
          genericFamily="sans-serif"
          initialColor="#8A1538"
          initialBackgroundId="cream"
          note="24 display image fonts showing your composer text — download PNG or SVG for bios, stickers and profile art. Some symbols may fall back to a system font in the image."
        />
      ) : (
        <>
          <section className={card} aria-label="Symbol composer">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="symbols-composer"
                className="text-xs font-bold tracking-[0.06em] text-text-secondary uppercase"
              >
                Composer — click symbols to copy + add
              </label>
              <span data-testid="symbols-composer-count" className="text-xs text-text-secondary">
                {composerStats}
              </span>
            </div>
            <textarea
              id="symbols-composer"
              data-testid="symbols-composer"
              rows={2}
              value={composer}
              onChange={(e) => setComposer(e.target.value)}
              placeholder="Type your name, then click symbols to decorate it…"
              className="font-unicode-preview w-full resize-y rounded-xl border border-border-subtle bg-[#FAFAF7] p-3.5 text-xl text-text-main focus:bg-white focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="symbols-copy-composer"
                className={primary}
                onClick={() => void copy(composer, "Composer copied ✓")}
              >
                Copy composer
              </button>
              <button type="button" data-testid="symbols-clear" className={btn} onClick={() => setComposer("")}>
                Clear
              </button>
              <button type="button" data-testid="symbols-random" className={btn} onClick={() => void randomSymbol()}>
                🎲 Random symbol
              </button>
              <button type="button" data-testid="symbols-random-combo" className={btn} onClick={() => void randomCombo()}>
                ✨ Random combo
              </button>
              <button
                type="button"
                data-testid="symbols-download-png"
                className={btn}
                onClick={() => downloadPng(composer.trim() || selected.glyph, "lingojam-symbols.png")}
              >
                Download PNG
              </button>
              <button
                type="button"
                data-testid="symbols-download-svg"
                className={btn}
                onClick={() => downloadSvg(composer.trim() || selected.glyph, "lingojam-symbols.svg")}
              >
                Download SVG
              </button>
            </div>
            <div
              data-testid="symbols-selected"
              className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-[#FFF8FB] p-3"
            >
              <span className="font-unicode-preview text-4xl" aria-hidden="true">
                {selected.glyph}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-text-main">{selected.name}</span>
                <span className="block text-xs text-text-secondary">
                  {selected.codepoints} · {RISK_NOTES[selected.risk]}
                </span>
              </span>
              <button type="button" className={btn} onClick={() => void copy(selected.glyph, `Copied ${selected.glyph} ✓`)}>
                Copy
              </button>
              <button
                type="button"
                className={btn}
                aria-label={`Favorite ${selected.name}`}
                onClick={() => toggleFavorite(selected.glyph)}
              >
                {favorites.includes(selected.glyph) ? "♥ Favorited" : "♡ Favorite"}
              </button>
              <button
                type="button"
                data-testid="symbols-selected-png"
                className={btn}
                onClick={() => downloadPng(selected.glyph, "lingojam-symbol.png")}
              >
                Symbol PNG
              </button>
              <button
                type="button"
                data-testid="symbols-selected-svg"
                className={btn}
                onClick={() => downloadSvg(selected.glyph, "lingojam-symbol.svg")}
              >
                Symbol SVG
              </button>
            </div>
          </section>

          <section className={card} aria-label="Symbol library">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                data-testid="symbols-search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisible(PAGE_SIZE);
                }}
                placeholder="Search symbols — try crown, heart, star, 2605…"
                aria-label="Search symbols by name or keyword"
                className="min-h-10 min-w-52 flex-1 rounded-xl border border-border-subtle bg-white px-3 text-sm text-text-main"
              />
              <select
                data-testid="symbols-category"
                value={category}
                aria-label="Symbol category"
                onChange={(e) => {
                  setCategory(e.target.value);
                  setVisible(PAGE_SIZE);
                }}
                className="min-h-10 rounded-xl border border-border-subtle bg-white px-2 text-sm text-text-main"
              >
                {SYMBOL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                    {c.id === "all" ? ` (${SYMBOLS.length})` : ` (${counts.get(c.id) ?? 0})`}
                  </option>
                ))}
              </select>
              <button
                type="button"
                data-testid="symbols-favorites-toggle"
                aria-pressed={view === "favorites"}
                className={view === "favorites" ? primary : btn}
                onClick={() => {
                  setView(view === "favorites" ? "all" : "favorites");
                  setVisible(PAGE_SIZE);
                }}
              >
                ♡ Favorites ({favorites.length})
              </button>
              <button
                type="button"
                data-testid="symbols-recent-toggle"
                aria-pressed={view === "recent"}
                className={view === "recent" ? primary : btn}
                onClick={() => {
                  setView(view === "recent" ? "all" : "recent");
                  setVisible(PAGE_SIZE);
                }}
              >
                🕘 Recent ({recent.length})
              </button>
              <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-subtle bg-white px-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  data-testid="symbols-safe-toggle"
                  checked={safeOnly}
                  onChange={(e) => {
                    setSafeOnly(e.target.checked);
                    setVisible(PAGE_SIZE);
                  }}
                />
                Safe only
              </label>
            </div>
            <p data-testid="symbols-count" className="mt-3 text-sm text-text-secondary">
              Showing {Math.min(visible, filtered.length)} of {filtered.length} unique symbols
              {view !== "all" ? ` in ${view}` : ""} · {SYMBOLS.length} total, deduplicated — no
              inflated counts. Risk labels: Safe / Most apps / ⚠️ Box risk / Emoji.
            </p>

            {filtered.length === 0 ? (
              <p data-testid="symbols-empty" className="py-10 text-center text-sm text-text-secondary">
                {view === "favorites"
                  ? "No favorites yet — tap ♡ on any symbol."
                  : view === "recent"
                    ? "Nothing copied yet — click a symbol to start."
                    : "No symbols match that search. Try crown, heart, star or a codepoint like 2605."}
              </p>
            ) : (
              <ul data-testid="symbols-grid" className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                {filtered.slice(0, visible).map((item) => (
                  <li
                    key={item.glyph}
                    className="relative rounded-xl border border-border-subtle bg-white transition-colors hover:border-brand-primary/50 hover:bg-[#FFF8FB]"
                  >
                    <button
                      type="button"
                      data-testid="symbol-tile"
                      data-glyph={item.glyph}
                      data-category={item.category}
                      aria-label={`Copy ${item.name} ${item.glyph} and add to composer`}
                      title={`${item.name} · ${item.codepoints} · ${RISK_NOTES[item.risk]}`}
                      onClick={() => void tileClick(item)}
                      className="flex w-full cursor-pointer flex-col items-center gap-1 px-1.5 pt-3 pb-2"
                    >
                      <span className="font-unicode-preview max-w-full truncate text-2xl leading-tight">
                        {item.glyph}
                      </span>
                      <span className="w-full truncate text-center text-[10px] font-semibold text-text-secondary">
                        {item.name}
                      </span>
                      <span className="text-[10px] text-text-secondary">{item.codepoints}</span>
                      <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${RISK_CLASS[item.risk]}`}>
                        {item.risk === "Box risk" ? "⚠️ Box risk" : item.risk}
                      </span>
                    </button>
                    <button
                      type="button"
                      data-testid="symbol-fav"
                      aria-label={`${favorites.includes(item.glyph) ? "Unfavorite" : "Favorite"} ${item.name}`}
                      aria-pressed={favorites.includes(item.glyph)}
                      onClick={() => toggleFavorite(item.glyph)}
                      className="absolute top-1 right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-sm text-brand-primary hover:bg-[#FFF0F5]"
                    >
                      {favorites.includes(item.glyph) ? "♥" : "♡"}
                    </button>
                    <button
                      type="button"
                      data-testid="symbol-add"
                      aria-label={`Add ${item.name} to composer without copying`}
                      onClick={() => addToComposer(item)}
                      className="absolute top-1 left-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-text-secondary hover:bg-[#FFF0F5] hover:text-brand-primary"
                    >
                      +
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {visible < filtered.length ? (
              <div ref={sentinelRef} data-testid="symbols-sentinel" className="mt-5 text-center">
                <button
                  type="button"
                  data-testid="symbols-show-more"
                  className={btn}
                  onClick={() => setVisible((v) => v + PAGE_SIZE)}
                >
                  Show more ({filtered.length - visible} remaining)
                </button>
              </div>
            ) : null}
          </section>
        </>
      )}
    </div>
  );
}
