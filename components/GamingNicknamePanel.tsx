"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Dices, TriangleAlert } from "lucide-react";
import {
  buildClanTags,
  countGn,
  generateNicknameIdeas,
  generatedNicknamePresets,
  getGnGame,
  GN_GAMES,
  GN_SYMBOLS,
  GN_VIBES,
  gnFitsGames,
  type GnGameId,
  type GnVibe,
} from "@/lib/gamingnick/gamingnick";
import { countUnicodeCharacters } from "@/lib/unicode/limits";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface GamingNicknamePanelProps {
  inputText: string;
  selectedStyleId: string;
  gameId: GnGameId;
  onGameChange: (gameId: GnGameId) => void;
}

function DualCounter({ text, limit, testId }: { text: string; limit: number; testId: string }) {
  const count = countGn(text, limit);
  const state = !count.fitsVisible
    ? "Too long"
    : count.fitsUtf16
      ? "✓ Fits either way"
      : "⚠️ Fits visible only — counting unverified";
  return (
    <span
      data-testid={testId}
      className={cn(
        "text-[13px] font-semibold tabular-nums",
        !count.fitsVisible ? "text-[#DC2626]" : count.fitsUtf16 ? "text-emerald-600" : "text-[#B45309]",
      )}
    >
      {count.visible} visible · {count.utf16} UTF-16 / {limit} · {state}
    </span>
  );
}

export function GamingNicknamePanel({
  inputText,
  selectedStyleId,
  gameId,
  onGameChange,
}: GamingNicknamePanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [clanTag, setClanTag] = useState("OP");
  const [selectedTagId, setSelectedTagId] = useState("lenticular");
  const [chat, setChat] = useState("gg wp, that clutch was insane");

  const [keyword, setKeyword] = useState("Shadow");
  const [vibe, setVibe] = useState<GnVibe>("cool");
  const [withNumbers, setWithNumbers] = useState(true);
  const [seed, setSeed] = useState(1);

  const game = getGnGame(gameId);

  const styledText = useMemo(() => {
    const style = getStyleById(selectedStyleId);
    const base = inputText.trim() || "Shadow Wolf";
    return style ? style.transform(base) : base;
  }, [inputText, selectedStyleId]);

  const builtNick = `${prefix}${styledText}${suffix}`;
  const clanTags = useMemo(() => buildClanTags(clanTag), [clanTag]);
  const selectedTag = clanTags.find((t) => t.id === selectedTagId) ?? clanTags[0]!;
  const fullName = `${selectedTag.text}${builtNick}`;
  const fitsGames = useMemo(() => gnFitsGames(fullName), [fullName]);

  const ideas = useMemo(
    () =>
      generateNicknameIdeas({
        keyword,
        vibe,
        numbers: withNumbers,
        seed: seed * 7919,
      }),
    [keyword, vibe, withNumbers, seed],
  );
  const presets = useMemo(() => generatedNicknamePresets(inputText), [inputText]);

  const copy = async (id: string, text: string) => {
    const result = await copyTextToClipboard(text);
    if (result.ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    }
  };

  const copyBtn = (id: string, text: string, label: string) => (
    <button
      type="button"
      data-testid={`gn-copy-${id}`}
      aria-label={`Copy ${label}`}
      onClick={() => copy(id, text)}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
    >
      {copiedId === id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copiedId === id ? "Copied" : "Copy"}
    </button>
  );

  const inputClass =
    "min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary/60";
  const labelClass = "mb-1 block text-xs font-bold tracking-wide text-text-main uppercase";

  return (
    <section aria-label="Gaming nickname ideas, clan tag builder and live preview" className="fancy-band-preview mt-2" data-testid="gn-panel">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div
          data-testid="gn-honest-note"
          className="rounded-3xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200 sm:p-5"
        >
          <h2 className="flex items-center gap-2 text-base font-bold">
            <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
            Pick your game first — every card badge follows its budget
          </h2>
          <p className="mt-1 text-sm">
            Budgets used here: Free Fire 12, PUBG/BGMI 14 (some sources say 16), Roblox Display 20,
            Discord 32, Xbox 12, Steam 32. Exact in-game counting — visible characters vs UTF-16
            units, where styled math letters count double — is <strong>unverified</strong> for every
            game, so counters show both counts. ⚠️ styles may show as □ boxes in slim game fonts;
            always preview in the rename dialog before spending a rename card. Name availability is
            not checked here.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Builder: game, symbols, clan tag */}
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <h2 className="text-base font-bold text-text-main">Nickname Builder</h2>
            <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Game budget" data-testid="gn-panel-games">
              {GN_GAMES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={gameId === g.id}
                  data-testid={`gn-panel-game-${g.id}`}
                  onClick={() => onGameChange(g.id)}
                  className={cn(
                    "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all",
                    gameId === g.id
                      ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
                      : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
                  )}
                >
                  {g.label} /{g.limit}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-text-secondary">{game.note}. Card badges above now judge against {game.label} /{game.limit}.</p>

            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-text-main uppercase">
                    Full name (clan tag + styled nickname)
                  </span>
                  <DualCounter text={fullName} limit={game.limit} testId="gn-full-counter" />
                </div>
                <div data-testid="gn-full-output" className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 text-base text-text-main">
                  <span className="min-w-0 truncate font-semibold">{fullName}</span>
                  {copyBtn("full-output", fullName, "full gaming name")}
                </div>
                <div data-testid="gn-fits-strip" className="mt-2 flex flex-wrap gap-1.5">
                  {GN_GAMES.map((g) => {
                    const fits = fitsGames.includes(g.id);
                    return (
                      <span
                        key={g.id}
                        data-testid={`gn-fits-${g.id}`}
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold",
                          fits
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                            : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
                        )}
                      >
                        {fits ? "✓" : "✗"} {g.short} {g.limit}
                      </span>
                    );
                  })}
                </div>
                <span className="mt-1 block text-xs text-text-secondary">
                  Styled part uses the style card you clicked above, plus prefix/suffix symbols below.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className={labelClass}>Nickname prefix</span>
                  <input value={prefix} onChange={(e) => setPrefix(e.target.value)} data-testid="gn-prefix-input" placeholder="『" className={inputClass} />
                </label>
                <label className="block">
                  <span className={labelClass}>Nickname suffix</span>
                  <input value={suffix} onChange={(e) => setSuffix(e.target.value)} data-testid="gn-suffix-input" placeholder="』★" className={inputClass} />
                </label>
              </div>

              <div>
                <span className={labelClass}>Symbol picker — cost = visible chars added</span>
                <div className="flex flex-wrap gap-1.5" data-testid="gn-symbol-picker">
                  {GN_SYMBOLS.map((item) => (
                    <span key={item.symbol + item.label} className="inline-flex overflow-hidden rounded-full border border-border-subtle">
                      <button
                        type="button"
                        data-testid={`gn-symbol-prefix-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                        title={`Add ${item.symbol} (${item.label}) as prefix · +${countUnicodeCharacters(item.symbol)} visible · box risk: ${item.risk} — ${item.note}`}
                        aria-label={`Add ${item.label} symbol as prefix`}
                        onClick={() => setPrefix((prev) => prev + item.symbol)}
                        className="min-h-9 cursor-pointer bg-bg-main px-2 text-sm text-text-main transition-colors hover:bg-bg-subtle"
                      >
                        {item.symbol}
                        <span className="ml-0.5 text-[10px] text-text-secondary tabular-nums">
                          +{countUnicodeCharacters(item.symbol)}
                          {item.risk === "higher" ? " ⚠️" : ""}
                        </span>
                      </button>
                      <button
                        type="button"
                        data-testid={`gn-symbol-suffix-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                        title={`Add ${item.symbol} (${item.label}) as suffix · box risk: ${item.risk}`}
                        aria-label={`Add ${item.label} symbol as suffix`}
                        onClick={() => setSuffix((prev) => prev + item.symbol)}
                        className="min-h-9 cursor-pointer border-l border-border-subtle bg-bg-card px-1.5 text-[10px] font-bold text-text-secondary transition-colors hover:text-brand-primary"
                      >
                        +S
                      </button>
                    </span>
                  ))}
                </div>
                <span className="mt-1 block text-xs text-text-secondary">
                  Tap a symbol for prefix, +S for suffix. ⚠️ = higher □ box risk (unverified in-game).
                </span>
              </div>

              <div>
                <span className={labelClass}>Clan tag builder</span>
                <div className="flex items-center gap-2">
                  <input
                    value={clanTag}
                    onChange={(e) => setClanTag(e.target.value.slice(0, 8))}
                    data-testid="gn-clan-tag-input"
                    placeholder="OP"
                    aria-label="Clan tag text"
                    className={cn(inputClass, "max-w-32")}
                  />
                  <span className="text-xs text-text-secondary">2–5 letters reads best in kill feeds. Cost shown per frame.</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5" data-testid="gn-clan-tags">
                  {clanTags.map((tag) => (
                    <span
                      key={tag.id}
                      className={cn(
                        "inline-flex overflow-hidden rounded-full border",
                        selectedTagId === tag.id ? "border-brand-primary" : "border-border-subtle",
                      )}
                    >
                      <button
                        type="button"
                        data-testid={`gn-clan-tag-${tag.id}`}
                        aria-pressed={selectedTagId === tag.id}
                        title={`Use ${tag.text} in the full name · ${tag.visible} visible chars`}
                        onClick={() => setSelectedTagId(tag.id)}
                        className={cn(
                          "min-h-9 cursor-pointer px-2.5 text-sm font-semibold transition-colors",
                          selectedTagId === tag.id
                            ? "bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white"
                            : "bg-bg-main text-text-main hover:bg-bg-subtle",
                        )}
                      >
                        {tag.text}
                        <span className="ml-1 text-[10px] tabular-nums opacity-70">{tag.visible} chars</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`gn-copy-clan-tag-${tag.id}`}
                        aria-label={`Copy clan tag ${tag.text}`}
                        onClick={() => copy(`clan-tag-${tag.id}`, tag.text)}
                        className="min-h-9 cursor-pointer border-l border-border-subtle bg-bg-card px-1.5 text-text-secondary transition-colors hover:text-brand-primary"
                      >
                        {copiedId === `clan-tag-${tag.id}` ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Preview + presets */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Live Gaming Profile Preview</h2>
              <div data-testid="gn-profile-preview" className="mt-3 overflow-hidden rounded-2xl bg-[#14161c] p-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0" aria-hidden="true">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-amber-400/60 bg-gradient-to-br from-[#2a2f3a] to-[#171a21] text-3xl">
                      🎮
                    </div>
                    <span className="absolute -right-1 -bottom-1 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold text-black">
                      Lv 68
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div data-testid="gn-preview-name" className="truncate text-xl font-extrabold tracking-wide">
                      {fullName}
                    </div>
                    <div data-testid="gn-preview-game" className="truncate text-sm text-white/60">
                      {game.label} · Grandmaster · K/D 4.21
                    </div>
                    <div className="mt-1 flex gap-3 text-xs text-white/70" aria-hidden="true">
                      <span><strong className="text-white">12,480</strong> Matches</span>
                      <span><strong className="text-white">3,902</strong> Booyahs</span>
                      <span><strong className="text-white">MVP</strong> ×812</span>
                    </div>
                  </div>
                </div>
                <div data-testid="gn-killfeed" className="mt-3 rounded-xl bg-white/5 px-3 py-2 text-sm text-white/85">
                  <span className="font-bold text-amber-300">{fullName}</span>
                  <span className="text-white/50"> ▸ headshot ▸ </span>
                  <span>xX_Noob_Xx</span>
                </div>
              </div>
              <div data-testid="gn-chat-preview" className="mt-3 rounded-2xl bg-[#1d2027] p-3 text-white">
                <div className="text-[11px] font-bold tracking-wide text-white/50 uppercase" aria-hidden="true">
                  Lobby chat
                </div>
                <p className="mt-1 text-sm">
                  <span data-testid="gn-chat-name" className="font-bold text-sky-300">{fullName}</span>
                  <span className="text-white/50">: </span>
                  <span data-testid="gn-chat-text">{chat}</span>
                </p>
                <p className="mt-1 text-sm text-white/70" aria-hidden="true">
                  <span className="font-bold text-amber-300">SniperOP</span>: bro that name is clean 🔥
                </p>
              </div>
              <label className="mt-3 block">
                <span className={labelClass}>Chat message</span>
                <input value={chat} onChange={(e) => setChat(e.target.value)} data-testid="gn-chat-input" className={inputClass} />
              </label>
              <p className="mt-2 text-xs text-text-secondary">
                Mock preview only — it uses the exact styled text from the card you clicked. Actual
                in-game rendering is unverified; if a symbol shows as □, pick a lower-risk style.
              </p>
            </div>

            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Presets From Your Text</h2>
              <div className="mt-2 space-y-1.5">
                {presets.map((preset, index) => (
                  <div key={preset} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                    <span data-testid={`gn-preset-generated-${index}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main">
                      {preset}
                    </span>
                    <span className="shrink-0 text-[11px] text-text-secondary tabular-nums">
                      {countUnicodeCharacters(preset)}/{game.limit}
                    </span>
                    {copyBtn(`preset-generated-${index}`, preset, preset)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Nickname ideas generator */}
        <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
          <h2 className="flex flex-wrap items-center gap-2 text-base font-bold text-text-main">
            Nickname Idea Generator
            <span data-testid="gn-availability-note" className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
              Availability unchecked
            </span>
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Every idea contains your keyword — style any idea with the 132 cards above. Badges judge
            each idea against {game.label} /{game.limit}.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block">
              <span className={labelClass}>Keyword</span>
              <input value={keyword} onChange={(e) => setKeyword(e.target.value)} data-testid="gn-gen-keyword" placeholder="Shadow" className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>Vibe</span>
              <select value={vibe} onChange={(e) => setVibe(e.target.value as GnVibe)} data-testid="gn-gen-vibe" className={inputClass}>
                {GN_VIBES.map((v) => (
                  <option key={v.id} value={v.id}>{v.label}</option>
                ))}
              </select>
            </label>
            <div className="flex items-end gap-2 pb-0.5">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-main px-3 text-sm font-semibold text-text-main">
                <input type="checkbox" checked={withNumbers} onChange={(e) => setWithNumbers(e.target.checked)} data-testid="gn-gen-numbers" className="h-4 w-4 accent-[#800F3A]" />
                Numbers
              </label>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="gn-gen-shuffle"
              onClick={() => setSeed((s) => s + 1)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#800F3A] to-[#D94678] px-4 text-sm font-bold text-white shadow transition-transform hover:scale-[1.03]"
            >
              <Dices className="h-4 w-4" aria-hidden="true" />
              Generate 30 more
            </button>
            {copyBtn("ideas-all", ideas.join("\n"), "all 30 nickname ideas")}
          </div>

          <ul data-testid="gn-ideas" className="mt-3 grid grid-cols-1 gap-1.5 min-[480px]:grid-cols-2 lg:grid-cols-3">
            {ideas.map((idea, index) => {
              const visible = countUnicodeCharacters(idea);
              const fits = visible <= game.limit;
              return (
                <li key={idea} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                  <span data-testid={`gn-idea-${index}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main">
                    {idea}
                  </span>
                  <span
                    data-testid={`gn-idea-fits-${index}`}
                    className={cn(
                      "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                      fits
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
                    )}
                  >
                    {visible}/{game.limit} {fits ? "✓" : "✗"}
                  </span>
                  {copyBtn(`idea-${index}`, idea, idea)}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
