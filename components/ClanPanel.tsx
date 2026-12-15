"use client";
import { useMemo, useState } from "react";
import { Check, Copy, Dices, Download, TriangleAlert } from "lucide-react";
import {
  buildClanTags, clanFitsGames, CLAN_GAMES, CLAN_SYMBOLS, CLAN_VIBES, countClan,
  generateClanIdeas, generateMottos, generatedClanPresets, getClanGame, ideasToCsv,
  rosterFormats, tagSuggestions, type ClanGameId, type ClanVibe,
} from "@/lib/clan/clan";
import { countUnicodeCharacters } from "@/lib/unicode/limits";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface Props { inputText: string; selectedStyleId: string; gameId: ClanGameId; onGameChange: (g: ClanGameId) => void }

function DualCounter({ text, limit, testId }: { text: string; limit: number; testId: string }) {
  const c = countClan(text, limit);
  const state = !c.fitsVisible ? "Too long" : c.fitsUtf16 ? "✓ Fits either way" : "⚠️ Fits visible only — counting unverified";
  return <span data-testid={testId} className={cn("text-[13px] font-semibold tabular-nums", !c.fitsVisible ? "text-[#DC2626]" : c.fitsUtf16 ? "text-emerald-600" : "text-[#B45309]")}>
    {c.visible} visible · {c.utf16} UTF-16 / {limit} · {state}</span>;
}

export function ClanPanel({ inputText, selectedStyleId, gameId, onGameChange }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [prefix, setPrefix] = useState(""); const [suffix, setSuffix] = useState("");
  const [tag, setTag] = useState("SW"); const [selectedTagId, setSelectedTagId] = useState("lenticular");
  const [member, setMember] = useState("Shadow");
  const [keyword, setKeyword] = useState("Shadow"); const [vibe, setVibe] = useState<ClanVibe>("dark");
  const [seed, setSeed] = useState(1); const [mottoSeed, setMottoSeed] = useState(1);
  const game = getClanGame(gameId);
  const styledText = useMemo(() => {
    const style = getStyleById(selectedStyleId); const base = inputText.trim() || "Shadow Wolves";
    return style ? style.transform(base) : base;
  }, [inputText, selectedStyleId]);
  const fullName = `${prefix}${styledText}${suffix}`;
  const suggestions = useMemo(() => tagSuggestions(inputText), [inputText]);
  const clanTags = useMemo(() => buildClanTags(tag), [tag]);
  const selectedTag = clanTags.find(t => t.id === selectedTagId) ?? clanTags[0]!;
  const roster = useMemo(() => rosterFormats(tag, member), [tag, member]);
  const ideas = useMemo(() => generateClanIdeas({ keyword, vibe, seed: seed * 7919 }), [keyword, vibe, seed]);
  const mottos = useMemo(() => generateMottos(inputText, vibe, mottoSeed), [inputText, vibe, mottoSeed]);
  const presets = useMemo(() => generatedClanPresets(inputText), [inputText]);
  const fits = clanFitsGames(fullName);

  const copy = async (id: string, text: string) => {
    const r = await copyTextToClipboard(text);
    if (r.ok) { setCopiedId(id); window.setTimeout(() => setCopiedId(null), 1600); }
  };
  const copyBtn = (id: string, text: string, label: string) => (
    <button type="button" data-testid={`clan-copy-${id}`} aria-label={`Copy ${label}`} onClick={() => copy(id, text)}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary">
      {copiedId === id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copiedId === id ? "Copied" : "Copy"}</button>
  );
  const downloadCsv = () => {
    const blob = new Blob([ideasToCsv(ideas, tag, mottos[0] ?? "")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "lingojam-clan-names.csv"; a.click(); URL.revokeObjectURL(url);
  };
  const inputClass = "min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary/60";
  const labelClass = "mb-1 block text-xs font-bold tracking-wide text-text-main uppercase";
  const chip = (active: boolean) => cn("inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all",
    active ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
           : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary");

  return (
    <section aria-label="Clan tag builder, motto, roster and live preview" className="fancy-band-preview mt-2" data-testid="clan-panel">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div data-testid="clan-honest-note" className="rounded-3xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200 sm:p-5">
          <h2 className="flex items-center gap-2 text-base font-bold"><TriangleAlert className="h-5 w-5 shrink-0" />Full clan workflow — name, tag, motto, roster</h2>
          <p className="mt-1 text-sm">Budgets: Free Fire Guild 12, PUBG/BGMI Clan 20, Discord Server 100, Generic 32 — helper budgets, <strong>unverified in-game</strong>; counters show visible + UTF-16. Tag length is always counted in roster formats. ⚠️ symbols may show as □ boxes. Clan-name availability is not checked.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <h2 className="text-base font-bold text-text-main">Clan Builder</h2>
            <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Clan game budget" data-testid="clan-panel-games">
              {CLAN_GAMES.map(g => <button key={g.id} type="button" role="tab" aria-selected={gameId===g.id} data-testid={`clan-panel-game-${g.id}`} onClick={() => onGameChange(g.id)} className={chip(gameId===g.id)}>{g.label} /{g.limit}</button>)}
            </div>
            <p className="mt-1.5 text-xs text-text-secondary">{game.note}. Card badges above judge against {game.label} /{game.limit}.</p>

            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-text-main uppercase">Styled clan name</span>
                  <DualCounter text={fullName} limit={game.limit} testId="clan-full-counter" />
                </div>
                <div data-testid="clan-full-output" className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 text-base text-text-main">
                  <span className="min-w-0 truncate font-semibold">{fullName}</span>{copyBtn("full-output", fullName, "styled clan name")}
                </div>
                <div data-testid="clan-fits-strip" className="mt-2 flex flex-wrap gap-1.5">
                  {CLAN_GAMES.map(g => { const f = fits.includes(g.id); return (
                    <span key={g.id} data-testid={`clan-fits-${g.id}`} className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold", f ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300")}>{f?"✓":"✗"} {g.short} {g.limit}</span>); })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block"><span className={labelClass}>Name prefix</span><input value={prefix} onChange={e=>setPrefix(e.target.value)} data-testid="clan-prefix-input" placeholder="『" className={inputClass} /></label>
                <label className="block"><span className={labelClass}>Name suffix</span><input value={suffix} onChange={e=>setSuffix(e.target.value)} data-testid="clan-suffix-input" placeholder="』★" className={inputClass} /></label>
              </div>

              <div>
                <span className={labelClass}>Symbol picker — cost = visible chars added</span>
                <div className="flex flex-wrap gap-1.5" data-testid="clan-symbol-picker">
                  {CLAN_SYMBOLS.map(item => (
                    <span key={item.symbol+item.label} className="inline-flex overflow-hidden rounded-full border border-border-subtle">
                      <button type="button" data-testid={`clan-symbol-prefix-${item.label.toLowerCase().replace(/[^a-z0-9]+/g,"-")}`}
                        title={`Add ${item.symbol} as prefix · +${countUnicodeCharacters(item.symbol)} visible · box risk: ${item.risk}`}
                        aria-label={`Add ${item.label} symbol as prefix`} onClick={() => setPrefix(p=>p+item.symbol)}
                        className="min-h-9 cursor-pointer bg-bg-main px-2 text-sm text-text-main hover:bg-bg-subtle">
                        {item.symbol}<span className="ml-0.5 text-[10px] text-text-secondary tabular-nums">+{countUnicodeCharacters(item.symbol)}{item.risk==="higher"?" ⚠️":""}</span>
                      </button>
                      <button type="button" data-testid={`clan-symbol-suffix-${item.label.toLowerCase().replace(/[^a-z0-9]+/g,"-")}`}
                        aria-label={`Add ${item.label} symbol as suffix`} onClick={() => setSuffix(s=>s+item.symbol)}
                        className="min-h-9 cursor-pointer border-l border-border-subtle bg-bg-card px-1.5 text-[10px] font-bold text-text-secondary hover:text-brand-primary">+S</button>
                    </span>))}
                </div>
              </div>

              <div>
                <span className={labelClass}>Tag builder — initials from your clan name</span>
                <div className="flex flex-wrap gap-1.5" data-testid="clan-tag-suggestions">
                  {suggestions.map(s => <button key={s} type="button" data-testid={`clan-tag-suggestion-${s}`} aria-pressed={tag===s} onClick={() => setTag(s)} className={chip(tag===s)}>{s}</button>)}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <input value={tag} onChange={e=>setTag(e.target.value.slice(0,8))} data-testid="clan-tag-input" placeholder="SW" aria-label="Clan tag text" className={cn(inputClass,"max-w-32")} />
                  <span className="text-xs text-text-secondary">2–5 letters reads best. Frame cost counted below.</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5" data-testid="clan-tags">
                  {clanTags.map(t => (
                    <span key={t.id} className={cn("inline-flex overflow-hidden rounded-full border", selectedTagId===t.id?"border-brand-primary":"border-border-subtle")}>
                      <button type="button" data-testid={`clan-tag-${t.id}`} aria-pressed={selectedTagId===t.id} onClick={() => setSelectedTagId(t.id)}
                        className={cn("min-h-9 cursor-pointer px-2.5 text-sm font-semibold", selectedTagId===t.id?"bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white":"bg-bg-main text-text-main hover:bg-bg-subtle")}>
                        {t.text}<span className="ml-1 text-[10px] tabular-nums opacity-70">{t.visible} chars</span>
                      </button>
                      <button type="button" data-testid={`clan-copy-tag-${t.id}`} aria-label={`Copy clan tag ${t.text}`} onClick={() => copy(`tag-${t.id}`, t.text)}
                        className="min-h-9 cursor-pointer border-l border-border-subtle bg-bg-card px-1.5 text-text-secondary hover:text-brand-primary">
                        {copiedId===`tag-${t.id}`?<Check className="h-3.5 w-3.5 text-emerald-600"/>:<Copy className="h-3.5 w-3.5"/>}
                      </button>
                    </span>))}
                </div>
              </div>

              <div>
                <span className={labelClass}>Member roster format — tag counted</span>
                <label className="mb-2 block"><span className="sr-only">Member name</span>
                  <input value={member} onChange={e=>setMember(e.target.value)} data-testid="clan-member-input" placeholder="Member name" className={inputClass} /></label>
                <div className="space-y-1.5" data-testid="clan-roster">
                  {roster.map(r => (
                    <div key={r.id} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                      <span data-testid={`clan-roster-${r.id}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main">{r.text}</span>
                      <span className="shrink-0 text-[11px] text-text-secondary tabular-nums">{r.visible} chars</span>
                      {copyBtn(`roster-${r.id}`, r.text, r.text)}
                    </div>))}
                </div>
                {copyBtn("roster-all", roster.map(r=>r.text).join("\n"), "all roster formats")}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Live Clan Profile Preview</h2>
              <div data-testid="clan-profile-preview" className="mt-3 overflow-hidden rounded-2xl bg-[#14161c] p-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0" aria-hidden="true">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-amber-400/60 bg-gradient-to-br from-[#2a2f3a] to-[#171a21] text-xl font-extrabold">{selectedTag.text}</div>
                    <span className="absolute -right-1 -bottom-1 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold text-black">Lv 10</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div data-testid="clan-preview-name" className="truncate text-xl font-extrabold tracking-wide">{fullName}</div>
                    <div data-testid="clan-preview-motto" className="truncate text-sm text-white/60">{mottos[0]}</div>
                    <div className="mt-1 flex gap-3 text-xs text-white/70" aria-hidden="true">
                      <span><strong className="text-white">48/50</strong> Members</span>
                      <span><strong className="text-white">#3</strong> Region</span>
                      <span><strong className="text-white">{game.label}</strong></span>
                    </div>
                  </div>
                </div>
                <div data-testid="clan-preview-roster" className="mt-3 space-y-1 rounded-xl bg-white/5 px-3 py-2 text-sm text-white/85">
                  <p><span className="font-bold text-amber-300">{selectedTag.text}{member || "Shadow"}</span><span className="text-white/50"> · Leader · online</span></p>
                  <p aria-hidden="true"><span className="font-bold text-sky-300">{selectedTag.text}ViperOP</span><span className="text-white/50"> · Elder · in match</span></p>
                  <p aria-hidden="true"><span className="font-bold text-emerald-300">{selectedTag.text}Mochi</span><span className="text-white/50"> · Member · online</span></p>
                </div>
              </div>
              <p className="mt-2 text-xs text-text-secondary">Mock preview using the exact styled text from the card you clicked. In-game rendering unverified.</p>
            </div>

            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Clan Motto / Bio Generator</h2>
              <div className="mt-2 space-y-1.5" data-testid="clan-mottos">
                {mottos.map((m,i) => (
                  <div key={m} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                    <span data-testid={`clan-motto-${i}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main">{m}</span>
                    <span className="shrink-0 text-[11px] text-text-secondary tabular-nums">{countUnicodeCharacters(m)}</span>
                    {copyBtn(`motto-${i}`, m, m)}
                  </div>))}
              </div>
              <button type="button" data-testid="clan-motto-shuffle" onClick={() => setMottoSeed(s=>s+1)}
                className="mt-3 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#800F3A] to-[#D94678] px-4 text-sm font-bold text-white shadow">
                <Dices className="h-4 w-4" /> More mottos</button>
            </div>

            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Presets From Your Clan Name</h2>
              <div className="mt-2 space-y-1.5">
                {presets.map((p,i) => (
                  <div key={p} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                    <span data-testid={`clan-preset-generated-${i}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main">{p}</span>
                    <span className="shrink-0 text-[11px] text-text-secondary tabular-nums">{countUnicodeCharacters(p)}/{game.limit}</span>
                    {copyBtn(`preset-generated-${i}`, p, p)}
                  </div>))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
          <h2 className="flex flex-wrap items-center gap-2 text-base font-bold text-text-main">Clan Name Idea Generator
            <span data-testid="clan-availability-note" className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">Availability unchecked</span></h2>
          <p className="mt-1 text-sm text-text-secondary">Every idea contains your keyword. Badges judge against {game.label} /{game.limit}. Export the list as CSV with tag + motto.</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block"><span className={labelClass}>Keyword</span>
              <input value={keyword} onChange={e=>setKeyword(e.target.value)} data-testid="clan-gen-keyword" placeholder="Shadow" className={inputClass} /></label>
            <label className="block"><span className={labelClass}>Vibe</span>
              <select value={vibe} onChange={e=>setVibe(e.target.value as ClanVibe)} data-testid="clan-gen-vibe" className={inputClass}>
                {CLAN_VIBES.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
              </select></label>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" data-testid="clan-gen-shuffle" onClick={() => setSeed(s=>s+1)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#800F3A] to-[#D94678] px-4 text-sm font-bold text-white shadow">
              <Dices className="h-4 w-4" /> Generate 30 more</button>
            {copyBtn("ideas-all", ideas.join("\n"), "all 30 clan ideas")}
            <button type="button" data-testid="clan-csv-download" onClick={downloadCsv}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary">
              <Download className="h-3.5 w-3.5" /> Download CSV</button>
          </div>
          <ul data-testid="clan-ideas" className="mt-3 grid grid-cols-1 gap-1.5 min-[480px]:grid-cols-2 lg:grid-cols-3">
            {ideas.map((idea,i) => { const v = countUnicodeCharacters(idea); const f = v <= game.limit; return (
              <li key={idea} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                <span data-testid={`clan-idea-${i}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main">{idea}</span>
                <span data-testid={`clan-idea-fits-${i}`} className={cn("shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums", f?"bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300":"bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300")}>{v}/{game.limit} {f?"✓":"✗"}</span>
                {copyBtn(`idea-${i}`, idea, idea)}
              </li>); })}
          </ul>
        </div>
      </div>
    </section>
  );
}
