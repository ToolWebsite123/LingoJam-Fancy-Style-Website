"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Dices, ShieldAlert, TriangleAlert } from "lucide-react";
import {
  checkUsername,
  countRb,
  generateUsernames,
  generatedDisplayPresets,
  RB_BIO_LIMIT,
  RB_DISPLAY_LIMIT,
  RB_GROUP_LIMIT,
  RB_MODES,
  RB_SYMBOLS,
  RB_VIBES,
  sanitizeUsername,
  type RbLength,
  type RbMode,
  type RbVibe,
} from "@/lib/roblox/roblox";
import { countUnicodeCharacters } from "@/lib/unicode/limits";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface RobloxPanelProps {
  inputText: string;
  selectedStyleId: string;
}

function DualCounter({ text, limit, testId }: { text: string; limit: number; testId: string }) {
  const count = countRb(text, limit);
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

export function RobloxPanel({ inputText, selectedStyleId }: RobloxPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mode, setMode] = useState<RbMode>("display");
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [username, setUsername] = useState("ShadowBlox123");
  const [bio, setBio] = useState("welcome to my profile ✦ bloxburg + obby fan");
  const [group, setGroup] = useState("Shadow Blox Club");
  const [chat, setChat] = useState("gg! that obby was hard 😭");

  const [keyword, setKeyword] = useState("Shadow");
  const [vibe, setVibe] = useState<RbVibe>("cool");
  const [length, setLength] = useState<RbLength>("medium");
  const [withNumbers, setWithNumbers] = useState(true);
  const [withUnderscore, setWithUnderscore] = useState(false);
  const [seed, setSeed] = useState(1);

  const styledText = useMemo(() => {
    const style = getStyleById(selectedStyleId);
    const base = inputText.trim() || "Shadow Blox";
    return style ? style.transform(base) : base;
  }, [inputText, selectedStyleId]);

  const builtDisplay = `${prefix}${styledText}${suffix}`;
  const activeMode = RB_MODES.find((m) => m.id === mode) ?? RB_MODES[1]!;
  const modeText =
    mode === "username" ? username : mode === "display" ? builtDisplay : mode === "bio" ? bio : group;

  const usernameCheck = useMemo(() => checkUsername(username), [username]);
  const sanitized = useMemo(() => sanitizeUsername(username), [username]);
  const ideas = useMemo(
    () =>
      generateUsernames({
        keyword,
        vibe,
        length,
        numbers: withNumbers,
        underscore: withUnderscore,
        seed: seed * 7919,
      }),
    [keyword, vibe, length, withNumbers, withUnderscore, seed],
  );
  const presets = useMemo(() => generatedDisplayPresets(inputText), [inputText]);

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
      data-testid={`rb-copy-${id}`}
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
    <section aria-label="Roblox username generator, checker and live preview" className="fancy-band-preview mt-2" data-testid="rb-panel">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div
          data-testid="rb-honest-note"
          className="rounded-3xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200 sm:p-5"
        >
          <h2 className="flex items-center gap-2 text-base font-bold">
            <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
            @Username ≠ Display Name — and availability is not checked here
          </h2>
          <p className="mt-1 text-sm">
            Roblox @usernames are plain text only (3–20 letters, numbers, one underscore) — fancy
            Unicode belongs in your Display Name, Bio and Group text, and Roblox filters may still
            reject some symbols there. Username ideas below follow the rules, but whether a name is
            free is <strong>unchecked</strong> — only Roblox signup can tell you. Never enter your
            Roblox password on any generator site; this tool never asks for it.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Modes + counters + checker */}
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <h2 className="text-base font-bold text-text-main">Field Modes &amp; Counters</h2>
            <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Roblox field mode" data-testid="rb-modes">
              {RB_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === m.id}
                  data-testid={`rb-mode-${m.id}`}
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
                  <DualCounter text={modeText} limit={activeMode.limit} testId="rb-mode-counter" />
                </div>
                <div data-testid="rb-mode-output" className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 text-base text-text-main">
                  <span className="min-w-0 truncate font-semibold">{modeText}</span>
                  {copyBtn("mode-output", modeText, activeMode.label)}
                </div>
                <span className="mt-1 block text-xs text-text-secondary">
                  Display Name uses the style card you clicked above, plus prefix/suffix symbols below.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className={labelClass}>Display prefix</span>
                  <input value={prefix} onChange={(e) => setPrefix(e.target.value)} data-testid="rb-prefix-input" placeholder="『" className={inputClass} />
                </label>
                <label className="block">
                  <span className={labelClass}>Display suffix</span>
                  <input value={suffix} onChange={(e) => setSuffix(e.target.value)} data-testid="rb-suffix-input" placeholder="』★" className={inputClass} />
                </label>
              </div>

              <div>
                <span className={labelClass}>Symbol picker — cost = visible chars added</span>
                <div className="flex flex-wrap gap-1.5" data-testid="rb-symbol-picker">
                  {RB_SYMBOLS.map((item) => (
                    <span key={item.symbol + item.label} className="inline-flex overflow-hidden rounded-full border border-border-subtle">
                      <button
                        type="button"
                        data-testid={`rb-symbol-prefix-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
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
                        data-testid={`rb-symbol-suffix-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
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
                  Tap a symbol for prefix, +S for suffix. ⚠️ = higher □ box risk (unverified in Roblox).
                </span>
              </div>

              <div>
                <span className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-text-main uppercase">Username checker</span>
                  <DualCounter text={username} limit={20} testId="rb-username-counter" />
                </span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  data-testid="rb-username-input"
                  placeholder="Type a username to check the rules"
                  className={inputClass}
                />
                <div data-testid="rb-username-check" className="mt-1.5 text-sm">
                  {usernameCheck.valid ? (
                    <span className="font-semibold text-emerald-600">
                      ✓ Follows the username rules (availability unchecked — try it on Roblox).
                    </span>
                  ) : (
                    <ul className="list-disc space-y-0.5 pl-5 font-medium text-[#DC2626]">
                      {usernameCheck.errors.map((error) => (
                        <li key={error}>{error}</li>
                      ))}
                    </ul>
                  )}
                </div>
                {sanitized && sanitized !== username.replace(/^@/, "") ? (
                  <div data-testid="rb-username-sanitized" className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-dashed border-brand-primary/40 bg-[#FFF8FB] px-3 py-2 text-sm text-text-main dark:bg-white/5">
                    <span className="min-w-0 truncate">
                      Plain version: <strong>@{sanitized}</strong>
                    </span>
                    <span className="flex shrink-0 gap-1.5">
                      <button
                        type="button"
                        data-testid="rb-username-use-sanitized"
                        onClick={() => setUsername(sanitized)}
                        className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary"
                      >
                        Use it
                      </button>
                      {copyBtn("sanitized", sanitized, "plain username")}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-bold tracking-wide text-text-main uppercase">Bio / About</span>
                    <DualCounter text={bio} limit={RB_BIO_LIMIT} testId="rb-bio-counter" />
                  </span>
                  <textarea value={bio} onChange={(e) => setBio(e.target.value)} data-testid="rb-bio-input" rows={2} className={cn(inputClass, "py-2")} />
                </label>
                <label className="block">
                  <span className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-bold tracking-wide text-text-main uppercase">Group name</span>
                    <DualCounter text={group} limit={RB_GROUP_LIMIT} testId="rb-group-counter" />
                  </span>
                  <input value={group} onChange={(e) => setGroup(e.target.value)} data-testid="rb-group-input" className={inputClass} />
                </label>
              </div>
            </div>
          </div>

          {/* Preview + presets */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Live Roblox Preview</h2>
              <div data-testid="rb-profile-preview" className="mt-3 overflow-hidden rounded-2xl bg-[#191b1e] p-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0" aria-hidden="true">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/20 bg-gradient-to-br from-[#393b3d] to-[#232527] text-3xl">
                      🧱
                    </div>
                    <span className="absolute right-0 bottom-0 h-4 w-4 rounded-full border-2 border-[#191b1e] bg-emerald-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div data-testid="rb-preview-display" className="truncate text-xl font-extrabold tracking-wide">
                      {builtDisplay}
                    </div>
                    <div data-testid="rb-preview-username" className="truncate text-sm text-white/60">
                      @{sanitized || "username"}
                    </div>
                    <div className="mt-1 flex gap-3 text-xs text-white/70" aria-hidden="true">
                      <span><strong className="text-white">1,204</strong> Friends</span>
                      <span><strong className="text-white">8,431</strong> Followers</span>
                      <span><strong className="text-white">312</strong> Following</span>
                    </div>
                  </div>
                </div>
                <div data-testid="rb-preview-bio" className="mt-3 rounded-xl bg-white/5 px-3 py-2 text-sm whitespace-pre-wrap text-white/85">
                  {bio}
                </div>
                <div data-testid="rb-preview-group" className="mt-2 truncate text-xs text-white/60">
                  Group: <span className="font-semibold text-white/85">{group}</span>
                </div>
              </div>
              <div data-testid="rb-chat-preview" className="mt-3 rounded-2xl bg-[#232527] p-3 text-white">
                <div className="text-[11px] font-bold tracking-wide text-white/50 uppercase" aria-hidden="true">
                  In-game chat
                </div>
                <p className="mt-1 text-sm">
                  <span data-testid="rb-chat-name" className="font-bold text-sky-300">{builtDisplay}</span>
                  <span className="text-white/50">: </span>
                  <span data-testid="rb-chat-text">{chat}</span>
                </p>
                <p className="mt-1 text-sm text-white/70" aria-hidden="true">
                  <span className="font-bold text-amber-300">xX_Noob_Xx</span>: how did you get that name??
                </p>
              </div>
              <label className="mt-3 block">
                <span className={labelClass}>Chat message</span>
                <input value={chat} onChange={(e) => setChat(e.target.value)} data-testid="rb-chat-input" className={inputClass} />
              </label>
              <p className="mt-2 text-xs text-text-secondary">
                Mock preview only — it uses the exact styled text from the card you clicked. Actual
                Roblox rendering and filters are unverified; if a symbol shows as □, pick a lower-risk style.
              </p>
            </div>

            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Display Presets From Your Text</h2>
              <div className="mt-2 space-y-1.5">
                {presets.map((preset, index) => (
                  <div key={preset} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                    <span data-testid={`rb-preset-generated-${index}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main">
                      {preset}
                    </span>
                    <span className="shrink-0 text-[11px] text-text-secondary tabular-nums">
                      {countUnicodeCharacters(preset)}/{RB_DISPLAY_LIMIT}
                    </span>
                    {copyBtn(`preset-generated-${index}`, preset, preset)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Username generator */}
        <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
          <h2 className="flex flex-wrap items-center gap-2 text-base font-bold text-text-main">
            Username Idea Generator
            <span data-testid="rb-availability-note" className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
              Availability unchecked
            </span>
          </h2>
          <p data-testid="rb-password-warning" className="mt-1 flex items-start gap-1.5 text-sm font-medium text-[#DC2626]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Never type your Roblox password into any username generator — real tools never need it.
            Copy an idea and check it yourself on roblox.com.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className={labelClass}>Keyword</span>
              <input value={keyword} onChange={(e) => setKeyword(e.target.value)} data-testid="rb-gen-keyword" placeholder="Shadow" className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>Vibe</span>
              <select value={vibe} onChange={(e) => setVibe(e.target.value as RbVibe)} data-testid="rb-gen-vibe" className={inputClass}>
                {RB_VIBES.map((v) => (
                  <option key={v.id} value={v.id}>{v.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>Length</span>
              <select value={length} onChange={(e) => setLength(e.target.value as RbLength)} data-testid="rb-gen-length" className={inputClass}>
                <option value="short">Short (3–8)</option>
                <option value="medium">Medium (9–14)</option>
                <option value="long">Long (15–20)</option>
              </select>
            </label>
            <div className="flex items-end gap-2 pb-0.5">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-main px-3 text-sm font-semibold text-text-main">
                <input type="checkbox" checked={withNumbers} onChange={(e) => setWithNumbers(e.target.checked)} data-testid="rb-gen-numbers" className="h-4 w-4 accent-[#800F3A]" />
                Numbers
              </label>
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-main px-3 text-sm font-semibold text-text-main">
                <input type="checkbox" checked={withUnderscore} onChange={(e) => setWithUnderscore(e.target.checked)} data-testid="rb-gen-underscore" className="h-4 w-4 accent-[#800F3A]" />
                Underscore
              </label>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="rb-gen-shuffle"
              onClick={() => setSeed((s) => s + 1)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#800F3A] to-[#D94678] px-4 text-sm font-bold text-white shadow transition-transform hover:scale-[1.03]"
            >
              <Dices className="h-4 w-4" aria-hidden="true" />
              Generate 30 more
            </button>
            {copyBtn("ideas-all", ideas.join("\n"), "all 30 username ideas")}
            <span className="text-xs text-text-secondary">
              Every idea follows the username rules — free/taken status is unchecked.
            </span>
          </div>

          <ul data-testid="rb-ideas" className="mt-3 grid grid-cols-1 gap-1.5 min-[480px]:grid-cols-2 lg:grid-cols-3">
            {ideas.map((idea, index) => (
              <li key={idea} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                <span data-testid={`rb-idea-${index}`} className="min-w-0 flex-1 truncate text-sm font-semibold text-text-main">
                  @{idea}
                </span>
                <span className="shrink-0 text-[11px] text-text-secondary tabular-nums">{idea.length}/20</span>
                <button
                  type="button"
                  data-testid={`rb-idea-use-${index}`}
                  title="Check this idea in the checker + preview"
                  onClick={() => setUsername(idea)}
                  className="inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-full border border-border-subtle bg-bg-card px-2.5 text-xs font-semibold text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary"
                >
                  Check
                </button>
                {copyBtn(`idea-${index}`, idea, idea)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
