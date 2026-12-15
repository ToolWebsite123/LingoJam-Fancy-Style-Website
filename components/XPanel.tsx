"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Check, Copy, Heart, MessageCircle, Repeat2, Share, TriangleAlert } from "lucide-react";
import {
  checkXUsername,
  splitThread,
  xBreakWarnings,
  xPresets,
  xWeightedLength,
  X_BIO_LIMIT,
  X_NAME_LIMIT,
  X_POST_LIMIT,
} from "@/lib/x/x";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface XPanelProps {
  inputText: string;
  selectedStyleId: string;
}

function WeightedCounter({ text, limit, testId }: { text: string; limit: number; testId: string }) {
  const weighted = xWeightedLength(text);
  const over = weighted > limit;
  return (
    <span
      data-testid={testId}
      className={cn("text-[13px] font-semibold tabular-nums", over ? "text-[#DC2626]" : "text-text-secondary")}
    >
      {weighted} weighted / {limit}
      {over ? " · Too long" : ` · ${limit - weighted} left`}
    </span>
  );
}

const DEFAULT_THREAD =
  "I spent 30 days building in public and learned more than in a year of planning. " +
  "Day 1 nobody cared. Day 7 the first stranger replied. Day 14 a small account reposted the work and everything changed. " +
  "The lesson was simple: ship small, ship daily, and let people watch the process instead of waiting for a perfect launch. " +
  "Here is everything I would do differently next time, step by step, with the exact numbers.";

export function XPanel({ inputText, selectedStyleId }: XPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [username, setUsername] = useState("lingojam");
  const [bio, setBio] = useState("Building free tools in public 🛠️ | Fancy text, fonts & generators");
  const [threadText, setThreadText] = useState(DEFAULT_THREAD);

  const styledText = useMemo(() => {
    const style = getStyleById(selectedStyleId);
    const base = inputText.trim() || "Building in Public";
    return style ? style.transform(base) : base;
  }, [inputText, selectedStyleId]);

  const warnings = useMemo(() => xBreakWarnings(inputText), [inputText]);
  const usernameCheck = useMemo(() => checkXUsername(username), [username]);
  const thread = useMemo(() => splitThread(threadText), [threadText]);
  const presets = useMemo(() => xPresets(inputText), [inputText]);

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
      data-testid={`x-copy-${id}`}
      aria-label={`Copy ${label}`}
      onClick={() => copy(id, text)}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
    >
      {copiedId === id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copiedId === id ? "Copied" : "Copy"}
    </button>
  );

  const displayUsername = usernameCheck.sanitized || "lingojam";

  return (
    <section aria-label="X weighted counter, thread splitter and preview" className="fancy-band-preview mt-2" data-testid="x-panel">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Break warnings */}
        {warnings.length > 0 ? (
          <div
            data-testid="x-break-warnings"
            className="rounded-3xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200 sm:p-5"
          >
            <h2 className="flex items-center gap-2 text-base font-bold">
              <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
              Styling breaks these on X
            </h2>
            <ul className="mt-2 space-y-1 text-sm">
              {warnings.map((warning) => (
                <li key={`${warning.kind}-${warning.token}`} data-testid={`x-warning-${warning.kind}`}>
                  {warning.message}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm">
              Style the words around them and paste hashtags, @mentions and links in plain text.
            </p>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Weighted counters + username */}
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <h2 className="text-base font-bold text-text-main">X Weighted Counters</h2>
            <p className="mt-1 text-sm text-text-secondary">
              X counts fancy math letters, CJK and emoji as 2, Latin as 1, and a plain URL as 23.
              A styled URL is no longer a link, so it counts letter by letter.
            </p>
            <div className="mt-3 space-y-4">
              <div>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-text-main uppercase">Post (styled)</span>
                  <WeightedCounter text={styledText} limit={X_POST_LIMIT} testId="x-post-counter" />
                </div>
                <div data-testid="x-styled-post" className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main">
                  <span className="truncate">{styledText}</span>
                  {copyBtn("styled-post", styledText, "styled post")}
                </div>
                <span className="mt-1 block text-xs text-text-secondary">
                  From the style card you clicked above · max {X_POST_LIMIT} weighted characters.
                </span>
              </div>

              <div>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-text-main uppercase">Display Name (styled)</span>
                  <WeightedCounter text={styledText} limit={X_NAME_LIMIT} testId="x-name-counter" />
                </div>
                <span className="block text-xs text-text-secondary">Same styled text against the {X_NAME_LIMIT}-character name limit.</span>
              </div>

              <label className="block">
                <span className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-text-main uppercase">Bio</span>
                  <WeightedCounter text={bio} limit={X_BIO_LIMIT} testId="x-bio-counter" />
                </span>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  data-testid="x-bio-counter-input"
                  className="w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-sm text-text-main outline-none focus:border-brand-primary/60"
                />
                <span className="mt-1 block text-xs text-text-secondary">Max {X_BIO_LIMIT} weighted characters.</span>
              </label>

              <label className="block">
                <span className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-text-main uppercase">Username</span>
                  <span
                    data-testid="x-username-status"
                    className={cn("text-[13px] font-semibold", usernameCheck.valid ? "text-emerald-600" : "text-[#B45309]")}
                  >
                    {usernameCheck.valid ? "✓ Valid username" : "⚠️ Not valid yet"}
                  </span>
                </span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  data-testid="x-username-input"
                  className="min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary/60"
                />
                <span className="mt-1 block text-xs text-text-secondary">
                  4–15 characters, letters, numbers and underscores only.
                </span>
                {usernameCheck.messages.map((message) => (
                  <span key={message} data-testid="x-username-message" className="mt-1 block text-xs text-[#B45309]">
                    {message}
                  </span>
                ))}
                <span className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-sm text-text-main">
                  <span data-testid="x-username-sanitized" className="truncate font-semibold">@{displayUsername}</span>
                  {copyBtn("username", `@${displayUsername}`, "username")}
                </span>
              </label>
            </div>

            <h3 className="mt-6 text-sm font-bold text-text-main">Made From Your Text</h3>
            <div className="mt-2 space-y-1.5">
              {presets.map((preset) => (
                <div key={preset.id} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold tracking-wide text-text-secondary uppercase">{preset.group} · {preset.label}</div>
                    <div data-testid={`x-preset-${preset.id}`} className="truncate text-sm text-text-main">{preset.output}</div>
                  </div>
                  {copyBtn(`preset-${preset.id}`, preset.output, preset.label)}
                </div>
              ))}
            </div>
          </div>

          {/* Live preview: post + profile */}
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <h2 className="text-base font-bold text-text-main">Live X Preview</h2>
            {/* Profile mock */}
            <div className="mt-3 overflow-hidden rounded-2xl border border-border-subtle bg-black text-white" data-testid="x-profile-preview">
              <div className="h-16 bg-gradient-to-r from-[#800F3A] to-[#D94678]" aria-hidden="true" />
              <div className="px-4 pb-4">
                <div className="-mt-8 flex h-16 w-16 items-center justify-center rounded-full border-4 border-black bg-[#1d9bf0] text-2xl font-bold" aria-hidden="true">
                  {(inputText.trim() || "X").slice(0, 1).toUpperCase()}
                </div>
                <div data-testid="x-preview-name" className="mt-2 flex items-center gap-1 truncate text-lg font-extrabold">
                  <span className="truncate">{styledText}</span>
                  <BadgeCheck className="h-5 w-5 shrink-0 text-[#1d9bf0]" aria-label="Verified" />
                </div>
                <div data-testid="x-preview-username" className="text-sm text-white/60">@{displayUsername}</div>
                <div data-testid="x-preview-bio" className="mt-2 text-sm break-words">{bio}</div>
                <div className="mt-3 flex gap-4 text-sm text-white/60">
                  <span><strong className="text-white">1,204</strong> Following</span>
                  <span><strong className="text-white">48.2K</strong> Followers</span>
                </div>
              </div>
            </div>
            {/* Post mock */}
            <div className="mt-3 rounded-2xl border border-border-subtle bg-black p-4 text-white" data-testid="x-post-preview">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1d9bf0] text-lg font-bold" aria-hidden="true">
                  {(inputText.trim() || "X").slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-1.5 text-sm">
                    <span data-testid="x-post-name" className="max-w-full truncate font-extrabold">{styledText}</span>
                    <BadgeCheck className="h-4 w-4 shrink-0 text-[#1d9bf0]" aria-label="Verified" />
                    <span className="truncate text-white/60">@{displayUsername} · 2h</span>
                  </div>
                  <p data-testid="x-post-text" className="mt-1 text-[15px] break-words">{styledText}</p>
                  <div className="mt-3 flex max-w-md items-center justify-between text-white/60" aria-hidden="true">
                    <span className="inline-flex items-center gap-1 text-xs"><MessageCircle className="h-4 w-4" /> 128</span>
                    <span className="inline-flex items-center gap-1 text-xs"><Repeat2 className="h-4 w-4" /> 842</span>
                    <span className="inline-flex items-center gap-1 text-xs"><Heart className="h-4 w-4" /> 4.2K</span>
                    <span className="inline-flex items-center gap-1 text-xs"><Share className="h-4 w-4" /></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Thread splitter */}
        <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-bold text-text-main">Thread Splitter</h2>
            <span data-testid="x-thread-summary" className="text-[13px] font-semibold text-text-secondary tabular-nums">
              {thread.length} post{thread.length === 1 ? "" : "s"} · each ≤ {X_POST_LIMIT} weighted
            </span>
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            Paste long text — it splits into numbered posts that fit X&apos;s weighted limit, URLs counting as 23.
          </p>
          <textarea
            value={threadText}
            onChange={(e) => setThreadText(e.target.value)}
            rows={5}
            data-testid="x-thread-input"
            aria-label="Thread text"
            className="mt-3 w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-sm text-text-main outline-none focus:border-brand-primary/60"
          />
          <div className="mt-3 space-y-2">
            {thread.map((post, index) => (
              <div key={index} className="flex items-start gap-2 rounded-2xl border border-border-subtle bg-bg-main px-3 py-2">
                <div className="min-w-0 flex-1">
                  <div data-testid={`x-thread-post-${index}`} className="text-sm break-words text-text-main">{post}</div>
                  <div data-testid={`x-thread-count-${index}`} className="mt-1 text-xs text-text-secondary tabular-nums">
                    {xWeightedLength(post)} / {X_POST_LIMIT} weighted
                  </div>
                </div>
                {copyBtn(`thread-${index}`, post, `thread post ${index + 1}`)}
              </div>
            ))}
          </div>
          {thread.length > 0 ? (
            <div className="mt-3 flex justify-end">
              {copyBtn("thread-all", thread.join("\n\n"), "whole thread")}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
