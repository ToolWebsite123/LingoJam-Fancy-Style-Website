"use client";

import { useMemo, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import {
  countPubg,
  PUBG_BIO_LIMIT,
  PUBG_CLAN_LIMIT,
  PUBG_MODES,
  PUBG_NICK_LIMIT,
  PUBG_PRESET_NICKS,
  PUBG_SYMBOLS,
  generatedPubgPresets,
  INVISIBLE_SPACES,
  trimSuggestion,
  type PubgMode,
} from "@/lib/pubg/pubg";
import { countUnicodeCharacters } from "@/lib/unicode/limits";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface PubgPanelProps {
  inputText: string;
  selectedStyleId: string;
}

function DualCounter({ text, limit, testId }: { text: string; limit: number; testId: string }) {
  const count = countPubg(text, limit);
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

export function PubgPanel({ inputText, selectedStyleId }: PubgPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mode, setMode] = useState<PubgMode>("nickname");
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [clan, setClan] = useState("亗LEGENDS");
  const [clanTag, setClanTag] = useState("OP");
  const [bio, setBio] = useState("Winner Winner 🏆");

  const styledText = useMemo(() => {
    const style = getStyleById(selectedStyleId);
    const base = inputText.trim() || "Shadow";
    return style ? style.transform(base) : base;
  }, [inputText, selectedStyleId]);

  const builtNick = `${prefix}${styledText}${suffix}`;
  const activeMode = PUBG_MODES.find((m) => m.id === mode) ?? PUBG_MODES[0]!;
  const modeText =
    mode === "nickname" ? builtNick : mode === "clan" ? clan : mode === "clan-tag" ? `『${clanTag}』` : bio;
  const suggestion = useMemo(() => trimSuggestion(builtNick, PUBG_NICK_LIMIT), [builtNick]);
  const presets = useMemo(() => generatedPubgPresets(inputText), [inputText]);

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
      data-testid={`pubg-copy-${id}`}
      aria-label={`Copy ${label}`}
      onClick={() => copy(id, text)}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
    >
      {copiedId === id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copiedId === id ? "Copied" : "Copy"}
    </button>
  );

  return (
    <section aria-label="PUBG and BGMI 14-character budget, symbols and lobby preview" className="fancy-band-preview mt-2" data-testid="pubg-panel">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div
          data-testid="pubg-honest-note"
          className="rounded-3xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200 sm:p-5"
        >
          <h2 className="flex items-center gap-2 text-base font-bold">
            <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
            14-character budget — sources disagree (14 vs 16), unverified in-game
          </h2>
          <p className="mt-1 text-sm">
            PUBG Mobile / BGMI nickname limits are reported differently: one checker uses 4-14 characters, another FAQ claims 16, and whether the game counts visible characters or UTF-16 units (styled math letters count double) is not verified here - no in-game test was run. This page budgets to the stricter 14, every counter shows both counts, and risky styles may show boxes in the game font. Always preview in the Rename Card dialog before confirming.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Modes + builder */}
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <h2 className="text-base font-bold text-text-main">Name Builder &amp; Counters</h2>
            <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="PUBG and BGMI field mode" data-testid="pubg-modes">
              {PUBG_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === m.id}
                  data-testid={`pubg-mode-${m.id}`}
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all",
                    mode === m.id
                      ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
                      : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
                  )}
                >
                  {m.label} /{m.limit}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-text-main uppercase">
                    {activeMode.label} — {activeMode.hint}
                  </span>
                  <DualCounter text={modeText} limit={activeMode.limit} testId="pubg-mode-counter" />
                </div>
                <div data-testid="pubg-built-nick" className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 text-base text-text-main">
                  <span className="truncate font-semibold">{modeText}</span>
                  {copyBtn("built-nick", modeText, activeMode.label)}
                </div>
                <span className="mt-1 block text-xs text-text-secondary">
                  Nickname uses the style card you clicked above, plus your prefix/suffix symbols below.
                </span>
                {suggestion !== builtNick ? (
                  <div data-testid="pubg-trim-suggestion" className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-dashed border-brand-primary/40 bg-[#FFF8FB] px-3 py-2 text-sm text-text-main dark:bg-white/5">
                    <span className="min-w-0 truncate">
                      Auto-trim suggestion: <strong>{suggestion}</strong>{" "}
                      <span className="text-xs text-text-secondary tabular-nums">
                        ({countUnicodeCharacters(suggestion)} visible)
                      </span>
                    </span>
                    {copyBtn("trim", suggestion, "trimmed nickname")}
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold tracking-wide text-text-main uppercase">Prefix</span>
                  <input
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    data-testid="pubg-prefix-input"
                    placeholder="『"
                    className="min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary/60"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold tracking-wide text-text-main uppercase">Suffix</span>
                  <input
                    value={suffix}
                    onChange={(e) => setSuffix(e.target.value)}
                    data-testid="pubg-suffix-input"
                    placeholder="』彡"
                    className="min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary/60"
                  />
                </label>
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold tracking-wide text-text-main uppercase">
                  Symbol picker — cost = visible chars added
                </span>
                <div className="flex flex-wrap gap-1.5" data-testid="pubg-symbol-picker">
                  {PUBG_SYMBOLS.map((item) => (
                    <span key={item.symbol + item.label} className="inline-flex overflow-hidden rounded-full border border-border-subtle">
                      <button
                        type="button"
                        data-testid={`pubg-symbol-prefix-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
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
                        data-testid={`pubg-symbol-suffix-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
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
                  Tap a symbol for prefix, +S for suffix. ⚠️ = higher □ box risk in the game font (unverified in-game).
                </span>
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold tracking-wide text-text-main uppercase">Invisible space</span>
                <div className="flex flex-wrap gap-2">
                  {INVISIBLE_SPACES.map((item) => (
                    <span key={item.id} className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-main py-1 pr-1 pl-3 text-xs font-semibold text-text-main">
                      {item.label}
                      {copyBtn(`invisible-${item.id}`, item.char, item.label)}
                    </span>
                  ))}
                </div>
                <span data-testid="pubg-invisible-note" className="mt-1 block text-xs text-text-secondary">
                  Reports conflict on which invisible character PUBG/BGMI accepts — U+3164 vs U+00A0 is
                  unverified in-game, so both are offered. Test in the rename dialog first.
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-bold tracking-wide text-text-main uppercase">Clan name</span>
                    <DualCounter text={clan} limit={PUBG_CLAN_LIMIT} testId="pubg-clan-counter" />
                  </span>
                  <input
                    value={clan}
                    onChange={(e) => setClan(e.target.value)}
                    data-testid="pubg-clan-input"
                    className="min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary/60"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold tracking-wide text-text-main uppercase">Clan tag</span>
                  <input
                    value={clanTag}
                    onChange={(e) => setClanTag(e.target.value)}
                    data-testid="pubg-clan-tag-input"
                    placeholder="OP"
                    className="min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary/60"
                  />
                  <span className="mt-1 block text-xs text-text-secondary">Shown as 『{clanTag || "OP"}』 in Clan Tag mode and the lobby preview.</span>
                </label>
                <label className="block">
                  <span className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-bold tracking-wide text-text-main uppercase">Bio helper</span>
                    <DualCounter text={bio} limit={PUBG_BIO_LIMIT} testId="pubg-bio-counter" />
                  </span>
                  <input
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    data-testid="pubg-bio-input"
                    className="min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary/60"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Lobby preview + presets */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Live Lobby Preview</h2>
              <div
                data-testid="pubg-lobby-preview"
                className="mt-3 overflow-hidden rounded-2xl bg-gradient-to-br from-[#141a12] via-[#2e3b1f] to-[#800F3A] p-4 text-white"
              >
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0" aria-hidden="true">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-amber-300 bg-black/40 text-3xl">
                      🎮
                    </div>
                    <span className="absolute -right-1.5 -bottom-1.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold text-black">
                      Lv.75
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div data-testid="pubg-preview-name" className="truncate text-xl font-extrabold tracking-wide">
                      {builtNick}
                    </div>
                    <div data-testid="pubg-preview-clan" className="truncate text-sm text-amber-200">
                      {`『${clanTag || "OP"}』 ${clan}`}
                    </div>
                    <div data-testid="pubg-preview-bio" className="truncate text-xs text-white/70">
                      {bio}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold" aria-hidden="true">
                    ● Online
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center" aria-hidden="true">
                  {[
                    ["Conqueror", "Tier"],
                    ["6.8", "K/D"],
                    ["1,240", "Matches"],
                  ].map(([value, label]) => (
                    <div key={label} className="rounded-xl bg-black/30 px-2 py-2">
                      <div className="text-sm font-extrabold">{value}</div>
                      <div className="text-[11px] text-white/60">{label}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-xl bg-black/30 px-3 py-2 text-xs text-white/80" aria-hidden="true">
                  Kill feed: <strong className="text-white">{builtNick}</strong> knocked 『Noob』 with M416
                </div>
              </div>
              <p className="mt-2 text-xs text-text-secondary">
                Mock preview only — actual in-game rendering is unverified. If a symbol shows as □ here
                or in-game, pick a lower-risk style.
              </p>
            </div>

            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Preset Nicks</h2>
              <h3 className="mt-3 text-xs font-bold tracking-wide text-text-secondary uppercase">From your text</h3>
              <div className="mt-1.5 space-y-1.5">
                {presets.map((preset, index) => (
                  <div key={preset} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                    <span data-testid={`pubg-preset-generated-${index}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main">
                      {preset}
                    </span>
                    <span className="shrink-0 text-[11px] text-text-secondary tabular-nums">
                      {countUnicodeCharacters(preset)}/14
                    </span>
                    {copyBtn(`preset-generated-${index}`, preset, preset)}
                  </div>
                ))}
              </div>
              {PUBG_PRESET_NICKS.map((group) => (
                <div key={group.group}>
                  <h3 className="mt-4 text-xs font-bold tracking-wide text-text-secondary uppercase">{group.group}</h3>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {group.names.map((name) => (
                      <button
                        key={name}
                        type="button"
                        data-testid={`pubg-preset-${group.group.toLowerCase()}-${name}`}
                        title={`Copy ${name} (${countUnicodeCharacters(name)} visible / 14)`}
                        onClick={() => copy(`preset-${group.group}-${name}`, name)}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-main px-3 text-sm font-semibold text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
                      >
                        {name}
                        <span className="text-[10px] text-text-secondary tabular-nums">
                          {countUnicodeCharacters(name)}/14
                        </span>
                        {copiedId === `preset-${group.group}-${name}` ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-text-secondary" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
