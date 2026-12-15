"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Check, Copy, Hash } from "lucide-react";
import {
  ANSI_COLORS,
  buildAnsiText,
  buildDiscordMarkdown,
  buildDiscordTimestamps,
  DISCORD_FIELDS,
  discordUtf16Length,
  discordUsernameProblem,
  sanitizeChannelName,
  type AnsiColor,
  type DiscordFieldId,
} from "@/lib/discord/discord";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

/**
 * Discord field tools from the 15 Dec 2026 deep audit — everything in
 * one panel synced with the shared input and the clicked style card:
 * field tabs with UTF-16-aware limits, username validator, exact
 * channel sanitizer, live chat/profile/channel preview, Markdown and
 * ANSI generators, and the timestamp generator nobody else offers.
 */
let cachedDefaultTimestamp = "";

export function DiscordPanel({
  inputText,
  selectedStyleId,
}: {
  inputText: string;
  selectedStyleId: string;
}) {
  const [fieldId, setFieldId] = useState<DiscordFieldId>("display");
  const [username, setUsername] = useState("your.username");
  const [about, setAbout] = useState("gg only · dm open");
  const [ansiColor, setAnsiColor] = useState<AnsiColor>(ANSI_COLORS[2]!);
  const [ansiBold, setAnsiBold] = useState(false);
  // Default = one hour from now, client-only: a server/client
  // Date.now() initial value causes a hydration mismatch, so the
  // server snapshot is empty and the client snapshot is cached.
  const defaultTimestamp = useSyncExternalStore(
    () => () => {},
    () => {
      if (!cachedDefaultTimestamp) {
        const d = new Date(Date.now() + 3600000);
        d.setSeconds(0, 0);
        const pad = (n: number) => String(n).padStart(2, "0");
        cachedDefaultTimestamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      }
      return cachedDefaultTimestamp;
    },
    () => "",
  );
  const [timestampOverride, setTimestampOverride] = useState<string | null>(
    null,
  );
  const timestampValue = timestampOverride ?? defaultTimestamp;
  const setTimestampValue = setTimestampOverride;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const style = getStyleById(selectedStyleId);
  const styled = useMemo(
    () => (style ? style.transform(inputText || "Discord Name") : inputText),
    [style, inputText],
  );
  const field = DISCORD_FIELDS.find((f) => f.id === fieldId)!;
  const fieldText = fieldId === "bio" ? about : styled;
  const fieldLength = discordUtf16Length(fieldText);
  const overLimit = fieldLength > field.limit;
  const usernameProblem = discordUsernameProblem(username);
  const channelResult = sanitizeChannelName(inputText || "general chat");
  const markdown = buildDiscordMarkdown(inputText);
  const ansiText = buildAnsiText(inputText, ansiColor, ansiBold);
  const timestampDate = useMemo(() => {
    const parsed = new Date(timestampValue);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [timestampValue]);
  const timestamps = timestampValue
    ? buildDiscordTimestamps(timestampDate)
    : [];

  const handleCopy = useCallback(async (id: string, value: string) => {
    const result = await copyTextToClipboard(value);
    if (result.ok) {
      setCopiedId(id);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopiedId(null), 1600);
    }
  }, []);

  const copyButton = (id: string, value: string, label: string) => (
    <button
      type="button"
      data-testid={`discord-${id}-copy`}
      aria-label={`Copy ${label}`}
      onClick={() => void handleCopy(id, value)}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary sm:min-h-8"
    >
      {copiedId === id ? (
        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {copiedId === id ? "Copied ✓" : "Copy"}
    </button>
  );

  return (
    <section
      aria-labelledby="discord-panel-heading"
      data-testid="discord-panel"
      className="mx-auto max-w-[1200px] px-4 pt-2 pb-2 sm:px-6"
    >
      <div className="rounded-3xl border border-border-subtle bg-bg-card p-5 sm:p-7">
        <h2
          id="discord-panel-heading"
          className="font-heading text-xl font-bold tracking-[-0.02em] text-text-main sm:text-2xl"
        >
          Discord Fields, Markdown, ANSI &amp; Timestamps
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Decoration frames replace each other — they never stack or
          double-wrap a style. Pick a field, check the true limit, then
          copy.
        </p>

        {/* Field tabs */}
        <div
          className="mt-4 flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Discord field"
          data-testid="discord-field-tabs"
        >
          {DISCORD_FIELDS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={fieldId === f.id}
              data-testid={`discord-field-${f.id}`}
              onClick={() => setFieldId(f.id)}
              className={cn(
                "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-colors",
                fieldId === f.id
                  ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
                  : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
              )}
            >
              {f.label} · {f.limit}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-text-secondary" data-testid="discord-field-hint">
          {field.hint}{" "}
          <span
            className={cn(
              "font-bold tabular-nums",
              overLimit ? "text-red-600" : "text-emerald-600",
            )}
            data-testid="discord-field-counter"
          >
            {fieldLength}/{field.limit} {overLimit ? "· Too long" : "· ✓ Fits"}
          </span>
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Live Discord preview: chat + profile + channel */}
          <div
            className="overflow-hidden rounded-2xl bg-[#313338] text-[#dbdee1]"
            data-testid="discord-preview"
          >
            <div className="flex items-center gap-1.5 border-b border-black/30 px-4 py-2.5 text-sm font-bold text-white">
              <Hash className="h-4 w-4 text-[#80848e]" aria-hidden="true" />
              <span className="truncate" data-testid="discord-preview-channel">
                {channelResult || "general"}
              </span>
            </div>
            <div className="flex gap-3 px-4 py-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#5865f2] text-base font-bold text-white"
              >
                {(inputText.trim()[0] ?? "D").toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span
                    className="font-semibold break-all text-white"
                    data-testid="discord-preview-name"
                  >
                    {styled}
                  </span>
                  <span className="text-[11px] text-[#949ba4]">
                    Today at 12:00 PM
                  </span>
                </p>
                <p className="text-sm break-words">
                  gg! this is how your name looks in chat
                </p>
              </div>
            </div>
            <div className="mx-4 mb-4 overflow-hidden rounded-xl bg-[#232428]">
              <div className="h-12 bg-[#5865f2]" aria-hidden="true" />
              <div className="px-4 pb-4">
                <div
                  aria-hidden="true"
                  className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full border-4 border-[#232428] bg-[#5865f2] text-xl font-bold text-white"
                >
                  {(inputText.trim()[0] ?? "D").toUpperCase()}
                </div>
                <p
                  className="mt-1 text-lg font-bold break-all text-white"
                  data-testid="discord-preview-profile-name"
                >
                  {styled}
                </p>
                <p className="text-sm text-[#b5bac1]">{username || "username"}</p>
                <p className="mt-3 text-[11px] font-bold tracking-wide text-[#b5bac1] uppercase">
                  About Me
                </p>
                <p
                  className="text-sm break-words whitespace-pre-line"
                  data-testid="discord-preview-about"
                >
                  {about}
                </p>
                <p className="mt-1 text-[11px] tabular-nums text-[#949ba4]">
                  {discordUtf16Length(about)}/190
                </p>
              </div>
            </div>
          </div>

          {/* Username validator + channel sanitizer + about editor */}
          <div className="space-y-4">
            <div>
              <label
                htmlFor="discord-username"
                className="text-xs font-bold tracking-wide text-text-secondary uppercase"
              >
                Username check (fancy text is rejected here)
              </label>
              <input
                id="discord-username"
                data-testid="discord-username-input"
                type="text"
                value={username}
                maxLength={64}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary"
                placeholder="lowercase.name_07"
              />
              <p
                data-testid="discord-username-result"
                className={cn(
                  "mt-1 text-xs font-semibold",
                  usernameProblem ? "text-red-600" : "text-emerald-600",
                )}
              >
                {usernameProblem ?? "✓ Valid username format"}
              </p>
            </div>
            <div>
              <label
                htmlFor="discord-about"
                className="text-xs font-bold tracking-wide text-text-secondary uppercase"
              >
                About Me bio (190)
              </label>
              <textarea
                id="discord-about"
                data-testid="discord-about-input"
                value={about}
                rows={2}
                maxLength={400}
                onChange={(e) => setAbout(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-sm text-text-main outline-none focus:border-brand-primary"
              />
              <div className="mt-1 flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-xs font-bold tabular-nums",
                    discordUtf16Length(about) > 190
                      ? "text-red-600"
                      : "text-text-secondary",
                  )}
                >
                  {discordUtf16Length(about)}/190
                </span>
                {copyButton("about", about, "About bio")}
              </div>
            </div>
            <div className="rounded-2xl border border-border-subtle bg-bg-main p-3">
              <p className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Channel name — exactly what Discord saves
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <code
                  className="min-w-0 truncate text-sm font-semibold text-text-main"
                  data-testid="discord-channel-result"
                >
                  #{channelResult || "(empty — add letters or numbers)"}
                </code>
                {copyButton("channel", channelResult, "channel name")}
              </div>
            </div>
          </div>
        </div>

        {/* Markdown generator */}
        <h3 className="font-heading mt-7 text-base font-bold text-text-main">
          Markdown Generator
        </h3>
        <p className="text-xs text-text-secondary">
          Works in messages and bios — not in display names or channels.
        </p>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {markdown.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-bg-main px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-text-main">{item.label}</p>
                <code
                  className="block truncate text-xs text-text-secondary"
                  data-testid={`discord-markdown-${item.id}`}
                >
                  {item.value.replace(/\n/g, " ⏎ ")}
                </code>
              </div>
              {copyButton(`markdown-${item.id}`, item.value, item.label)}
            </li>
          ))}
        </ul>

        {/* ANSI colored text */}
        <h3 className="font-heading mt-7 text-base font-bold text-text-main">
          ANSI Colored Text
        </h3>
        <p className="text-xs text-text-secondary">
          Colored code-block text for Discord messages. Pick a color,
          copy, paste in chat.
        </p>
        <div
          className="mt-3 flex flex-wrap items-center gap-1.5"
          data-testid="discord-ansi-colors"
        >
          {ANSI_COLORS.map((color) => (
            <button
              key={color.id}
              type="button"
              data-testid={`discord-ansi-${color.id}`}
              aria-pressed={ansiColor.id === color.id}
              onClick={() => setAnsiColor(color)}
              className={cn(
                "inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition-colors",
                ansiColor.id === color.id
                  ? "border-brand-primary bg-[#FFF8FB] text-brand-primary"
                  : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50",
              )}
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full border border-black/20"
                style={{
                  backgroundColor: color.css,
                }}
              />
              {color.label}
            </button>
          ))}
          <button
            type="button"
            data-testid="discord-ansi-bold"
            aria-pressed={ansiBold}
            onClick={() => setAnsiBold((v) => !v)}
            className={cn(
              "inline-flex min-h-8 cursor-pointer items-center rounded-full border px-2.5 text-xs font-bold transition-colors",
              ansiBold
                ? "border-brand-primary bg-[#FFF8FB] text-brand-primary"
                : "border-border-subtle bg-bg-card text-text-secondary",
            )}
          >
            Bold
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-[#2b2d31] px-4 py-3">
          <code
            className="min-w-0 truncate font-mono text-sm"
            style={
              ansiColor.background
                ? { backgroundColor: ansiColor.css, color: "#fff" }
                : { color: ansiColor.css }
            }
            data-testid="discord-ansi-preview"
          >
            {inputText.trim() || "Discord Name"}
          </code>
          {copyButton("ansi", ansiText, "ANSI colored text")}
        </div>

        {/* Timestamp generator */}
        <h3 className="font-heading mt-7 text-base font-bold text-text-main">
          Timestamp Generator
        </h3>
        <p className="text-xs text-text-secondary">
          Dynamic times that render in every viewer&apos;s own timezone —
          perfect for events, giveaways and streams.
        </p>
        <label className="mt-3 block max-w-xs">
          <span className="text-xs font-bold tracking-wide text-text-secondary uppercase">
            Date &amp; time (your timezone)
          </span>
          <input
            type="datetime-local"
            data-testid="discord-timestamp-input"
            value={timestampValue}
            onChange={(e) => setTimestampValue(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary"
          />
        </label>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {timestamps.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-bg-main px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-text-main">
                  {item.label}{" "}
                  <code className="font-normal text-text-secondary">
                    {item.value}
                  </code>
                </p>
                <p
                  className="truncate text-xs text-text-secondary"
                  data-testid={`discord-timestamp-${item.id}-preview`}
                >
                  {item.preview}
                </p>
              </div>
              {copyButton(`timestamp-${item.id}`, item.value, item.label)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
