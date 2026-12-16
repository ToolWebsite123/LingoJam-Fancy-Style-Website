"use client";

import { useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  Copy,
  Heart,
  MessageCircle,
  Music2,
  Plus,
  Share2,
  Trash2,
} from "lucide-react";
import {
  applyCaptionTemplate,
  buildTikTokBioText,
  dualCount,
  limitStatus,
  sanitizeTikTokUsername,
  styleTikTokBioLine,
  tikTokBioLineWarning,
  tikTokUsernameProblem,
  TIKTOK_BIO_LIMIT,
  TIKTOK_BIO_LINE_STYLE_IDS,
  TIKTOK_BIO_SEPARATORS,
  TIKTOK_BIO_TEMPLATES,
  TIKTOK_CAPTION_LIMIT,
  TIKTOK_CAPTION_TEMPLATES,
  TIKTOK_COMMENT_LIMIT,
  TIKTOK_NAME_LIMIT,
  type TikTokBioLine,
  type TikTokBioTemplate,
} from "@/lib/tiktok/tiktok";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface TikTokPanelProps {
  /** Shared page input — shown styled in the profile Name field. */
  inputText: string;
  /** Style chosen by clicking a card above. */
  selectedStyleId: string;
}

let lineCounter = 0;
function nextLineId(): string {
  lineCounter += 1;
  return `tiktok-bio-line-${lineCounter}`;
}

const DEFAULT_LINES: TikTokBioLine[] = [
  { id: "tiktok-bio-default-1", text: "daily videos", styleId: "bold-script" },
  { id: "tiktok-bio-default-2", text: "dm for collabs", styleId: "small-text" },
];

function DualCounter({
  text,
  limit,
  testId,
  label,
}: {
  text: string;
  limit: number;
  testId: string;
  label: string;
}) {
  const { visible, utf16 } = dualCount(text);
  const status = limitStatus(text, limit);
  return (
    <span
      data-testid={testId}
      className={cn(
        "text-[13px] font-semibold tabular-nums",
        status === "over"
          ? "text-[#DC2626]"
          : status === "uncertain"
            ? "text-[#B45309]"
            : "text-text-secondary",
      )}
    >
      {label}: {visible} visible · {utf16} UTF-16 / {limit}
      {status === "fits"
        ? " · ✓ Fits either way"
        : status === "uncertain"
          ? " · ⚠️ May be too long — counting unverified"
          : " · Too long"}
    </span>
  );
}

/**
 * TikTok Bio Builder + username sanitizer + live profile/video previews.
 *
 * Gaps this closes (deep audit 15 Dec 2026): bio builder with honest dual
 * counting (visible + UTF-16, TikTok's method unverified), username
 * sanitizer, live profile AND video caption/comment mockups (nobody had
 * the video mock), caption templates, comment/LIVE helpers.
 */
export function TikTokPanel({ inputText, selectedStyleId }: TikTokPanelProps) {
  const [lines, setLines] = useState<TikTokBioLine[]>(DEFAULT_LINES);
  const [usernameRaw, setUsernameRaw] = useState("your.username");
  const [pendingTemplate, setPendingTemplate] =
    useState<TikTokBioTemplate | null>(null);
  const [caption, setCaption] = useState(
    "POV: new video live 👀✨ #fyp #foryou #viral",
  );
  const [comment, setComment] = useState("this deserves more views 🔥");
  const [liveTitle, setLiveTitle] = useState("chill stream, come say hi");
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const bioText = useMemo(() => buildTikTokBioText(lines), [lines]);
  const sanitizedUsername = useMemo(
    () => sanitizeTikTokUsername(usernameRaw),
    [usernameRaw],
  );
  const usernameProblem = tikTokUsernameProblem(usernameRaw.replace(/^@+/, ""));
  const usernameChanged =
    sanitizedUsername !== usernameRaw.trim().replace(/^@+/, "");

  const nameStyle = getStyleById(selectedStyleId);
  const styledName = nameStyle
    ? nameStyle.transform(inputText || "Your Name")
    : inputText;

  const showFeedback = (message: string) => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setFeedback(message);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 2200);
  };

  const copy = async (text: string, message: string) => {
    const result = await copyTextToClipboard(text);
    showFeedback(result.ok ? message : "Copy blocked in this browser");
  };

  const userEdited = useMemo(
    () =>
      JSON.stringify(lines.map((l) => [l.text, l.styleId])) !==
      JSON.stringify(DEFAULT_LINES.map((l) => [l.text, l.styleId])),
    [lines],
  );

  const applyTemplate = (template: TikTokBioTemplate, keepText: boolean) => {
    setLines((prev) =>
      template.lines.map((tpl, index) => ({
        id: nextLineId(),
        text: keepText && prev[index] ? prev[index].text : tpl.text,
        styleId: tpl.styleId,
      })),
    );
    setPendingTemplate(null);
    showFeedback(`${template.label} template applied ✓`);
  };

  const handleTemplateClick = (template: TikTokBioTemplate) => {
    if (userEdited) {
      setPendingTemplate(template);
    } else {
      applyTemplate(template, false);
    }
  };

  const updateLine = (id: string, patch: Partial<TikTokBioLine>) => {
    setLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    );
  };

  const addSeparator = (separator: string) => {
    setLines((prev) => [
      ...prev,
      { id: nextLineId(), text: separator, styleId: "clean-sans" },
    ]);
  };

  return (
    <section
      aria-labelledby="tiktok-bio-builder-heading"
      data-testid="tiktok-bio-builder"
      className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10"
    >
      <h2
        id="tiktok-bio-builder-heading"
        className="text-center font-display text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
      >
        TikTok Bio Builder
      </h2>
      <p className="mx-auto mt-1.5 max-w-xl text-center text-[13px] text-text-secondary">
        Build your {TIKTOK_BIO_LIMIT}-character bio line by line. Counters
        show both visible characters and UTF-16 units, labelled — fancy
        letters can count double, and TikTok&apos;s exact counting method is
        not verified, so “fits either way” is the safe target.
      </p>

      {/* Templates */}
      <div
        className="mt-5 flex flex-wrap items-center justify-center gap-1.5"
        aria-label="Bio templates"
        data-testid="tiktok-bio-templates"
      >
        <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
          Templates:
        </span>
        {TIKTOK_BIO_TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            data-testid={`tiktok-template-${template.id}`}
            onClick={() => handleTemplateClick(template)}
            className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-dashed border-brand-primary/40 bg-[#FFF8FB] px-3 text-xs font-semibold text-brand-primary transition-all hover:border-brand-primary sm:min-h-8"
          >
            {template.label}
          </button>
        ))}
      </div>

      {pendingTemplate ? (
        <div
          role="alertdialog"
          aria-label="Template overwrite choice"
          data-testid="tiktok-template-confirm"
          className="mx-auto mt-3 flex max-w-xl flex-wrap items-center justify-center gap-2 rounded-2xl border border-brand-primary/40 bg-[#FFF8FB] px-4 py-3 text-center text-[13px] text-text-main"
        >
          <span>
            Apply the {pendingTemplate.label} template? Your current bio text
            will not be lost unless you choose replace.
          </span>
          <button
            type="button"
            data-testid="tiktok-template-keep"
            onClick={() => applyTemplate(pendingTemplate, true)}
            className="min-h-9 cursor-pointer rounded-full bg-[#800F3A] hover:bg-[#52001F] px-3 text-xs font-bold text-white"
          >
            Keep my text, use styles
          </button>
          <button
            type="button"
            data-testid="tiktok-template-replace"
            onClick={() => applyTemplate(pendingTemplate, false)}
            className="min-h-9 cursor-pointer rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main"
          >
            Replace text
          </button>
          <button
            type="button"
            data-testid="tiktok-template-cancel"
            onClick={() => setPendingTemplate(null)}
            className="min-h-9 cursor-pointer rounded-full px-3 text-xs font-semibold text-text-secondary"
          >
            Cancel
          </button>
        </div>
      ) : null}

      <div className="mt-6 grid min-w-0 gap-5 lg:grid-cols-2">
        {/* Builder column */}
        <div className="min-w-0 rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
          <div className="space-y-3">
            {lines.map((line, index) => {
              const warning = tikTokBioLineWarning(line.styleId);
              return (
                <div key={line.id} data-testid={`tiktok-bio-line-${index}`}>
                  <div className="flex min-w-0 items-center gap-2">
                    <label
                      htmlFor={`tiktok-bio-text-${index}`}
                      className="sr-only"
                    >
                      Bio line {index + 1}
                    </label>
                    <input
                      id={`tiktok-bio-text-${index}`}
                      data-testid={`tiktok-bio-text-${index}`}
                      type="text"
                      value={line.text}
                      onChange={(event) =>
                        updateLine(line.id, { text: event.target.value })
                      }
                      placeholder={`Bio line ${index + 1}`}
                      className="min-h-11 min-w-0 flex-1 rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary"
                    />
                    <label
                      htmlFor={`tiktok-bio-style-${index}`}
                      className="sr-only"
                    >
                      Style for bio line {index + 1}
                    </label>
                    <select
                      id={`tiktok-bio-style-${index}`}
                      data-testid={`tiktok-bio-style-${index}`}
                      value={line.styleId}
                      onChange={(event) =>
                        updateLine(line.id, { styleId: event.target.value })
                      }
                      className="min-h-11 w-[38%] min-w-0 shrink cursor-pointer rounded-xl border border-border-subtle bg-bg-main px-2 text-[13px] text-text-main outline-none focus:border-brand-primary"
                    >
                      {TIKTOK_BIO_LINE_STYLE_IDS.map((styleId) => {
                        const style = getStyleById(styleId);
                        return (
                          <option key={styleId} value={styleId}>
                            {style ? style.name : styleId}
                          </option>
                        );
                      })}
                    </select>
                    <button
                      type="button"
                      aria-label={`Delete bio line ${index + 1}`}
                      data-testid={`tiktok-bio-delete-${index}`}
                      disabled={lines.length <= 1}
                      onClick={() =>
                        setLines((prev) =>
                          prev.filter((item) => item.id !== line.id),
                        )
                      }
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-1 truncate px-1 text-[13px] text-text-secondary">
                    {styleTikTokBioLine(line) || " "}
                    {warning ? (
                      <span className="ml-2 font-medium text-[#B45309]">
                        {warning}
                      </span>
                    ) : null}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="tiktok-bio-add-line"
              onClick={() =>
                setLines((prev) => [
                  ...prev,
                  { id: nextLineId(), text: "", styleId: "small-text" },
                ])
              }
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add line
            </button>
            <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Separators:
            </span>
            {TIKTOK_BIO_SEPARATORS.map((separator) => (
              <button
                key={separator}
                type="button"
                data-testid={`tiktok-separator-${separator}`}
                aria-label={`Add separator line ${separator}`}
                onClick={() => addSeparator(separator)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-bg-card text-sm text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
              >
                {separator}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-testid="tiktok-copy-bio"
              onClick={() => void copy(bioText, "Bio copied ✓")}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[#800F3A] hover:bg-[#52001F] px-4 text-sm font-bold text-white shadow transition-transform hover:scale-[1.03]"
            >
              <Copy className="h-4 w-4" aria-hidden="true" /> Copy Full Bio
            </button>
            <DualCounter
              text={bioText}
              limit={TIKTOK_BIO_LIMIT}
              testId="tiktok-bio-counter"
              label="Bio"
            />
          </div>

          {/* Username sanitizer */}
          <div className="mt-6 border-t border-border-subtle pt-4">
            <label
              htmlFor="tiktok-username-input"
              className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase"
            >
              Username sanitizer — 2–24 letters, numbers, . and _
            </label>
            <input
              id="tiktok-username-input"
              data-testid="tiktok-username-input"
              type="text"
              value={usernameRaw}
              onChange={(event) => setUsernameRaw(event.target.value)}
              placeholder="Type a name, get a valid @username"
              className="mt-2 min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary"
            />
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span
                data-testid="tiktok-username-sanitized"
                className="text-sm font-bold text-text-main"
              >
                @{sanitizedUsername || "…"}
              </span>
              <button
                type="button"
                data-testid="tiktok-copy-username"
                disabled={sanitizedUsername.length < 2}
                onClick={() =>
                  void copy(sanitizedUsername, "Username copied ✓")
                }
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy
                username
              </button>
              {usernameChanged ? (
                <span className="text-xs text-text-secondary">
                  cleaned to TikTok&apos;s rules
                </span>
              ) : null}
            </div>
            {usernameProblem ? (
              <p
                role="alert"
                data-testid="tiktok-username-warning"
                className="mt-1 text-[13px] font-medium text-[#B45309]"
              >
                {usernameProblem}
              </p>
            ) : null}
            <p className="mt-1 text-xs text-text-secondary">
              @usernames cannot end with a period and cannot use styled
              letters — fancy text belongs in your Name and Bio.
            </p>
          </div>

          {/* Caption templates + helpers */}
          <div className="mt-6 border-t border-border-subtle pt-4">
            <p className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Caption templates — tap to use your text above
            </p>
            <div
              className="mt-2 flex flex-wrap gap-1.5"
              data-testid="tiktok-caption-templates"
            >
              {TIKTOK_CAPTION_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  data-testid={`tiktok-caption-template-${template.id}`}
                  onClick={() =>
                    setCaption(applyCaptionTemplate(template, inputText))
                  }
                  className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-dashed border-brand-primary/40 bg-[#FFF8FB] px-3 text-xs font-semibold text-brand-primary transition-all hover:border-brand-primary sm:min-h-8"
                >
                  {template.label}
                </button>
              ))}
            </div>
            <label htmlFor="tiktok-caption-input" className="sr-only">
              Video caption
            </label>
            <textarea
              id="tiktok-caption-input"
              data-testid="tiktok-caption-input"
              rows={3}
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              className="mt-2 w-full resize-y rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-sm text-text-main outline-none focus:border-brand-primary"
            />
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="tiktok-copy-caption"
                onClick={() => void copy(caption, "Caption copied ✓")}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy
                caption
              </button>
              <DualCounter
                text={caption}
                limit={TIKTOK_CAPTION_LIMIT}
                testId="tiktok-caption-counter"
                label="Caption"
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tiktok-comment-input"
                  className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase"
                >
                  Comment helper
                </label>
                <input
                  id="tiktok-comment-input"
                  data-testid="tiktok-comment-input"
                  type="text"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary"
                />
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <DualCounter
                    text={comment}
                    limit={TIKTOK_COMMENT_LIMIT}
                    testId="tiktok-comment-counter"
                    label="Comment"
                  />
                  <button
                    type="button"
                    data-testid="tiktok-copy-comment"
                    onClick={() => void copy(comment, "Comment copied ✓")}
                    className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-2.5 text-xs font-semibold text-text-main hover:border-brand-primary/50 hover:text-brand-primary"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" /> Copy
                  </button>
                </div>
              </div>
              <div>
                <label
                  htmlFor="tiktok-live-input"
                  className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase"
                >
                  LIVE title helper
                </label>
                <input
                  id="tiktok-live-input"
                  data-testid="tiktok-live-input"
                  type="text"
                  value={liveTitle}
                  onChange={(event) => setLiveTitle(event.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary"
                />
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span
                    data-testid="tiktok-live-counter"
                    className="text-[13px] font-semibold text-text-secondary tabular-nums"
                  >
                    LIVE title: {dualCount(liveTitle).visible} visible ·{" "}
                    {dualCount(liveTitle).utf16} UTF-16 — keep it short
                  </span>
                  <button
                    type="button"
                    data-testid="tiktok-copy-live"
                    onClick={() => void copy(liveTitle, "LIVE title copied ✓")}
                    className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-2.5 text-xs font-semibold text-text-main hover:border-brand-primary/50 hover:text-brand-primary"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" /> Copy
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live previews column */}
        <div className="min-w-0 space-y-5">
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <p className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Live profile preview
            </p>
            <div
              data-testid="tiktok-profile-preview"
              className="mx-auto mt-3 max-w-[380px] rounded-[28px] border border-border-subtle bg-bg-main p-4 text-center"
            >
              <span
                aria-hidden="true"
                className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#25F4EE] via-[#D94678] to-[#FE2C55] p-[3px]"
              >
                <span className="flex h-full w-full items-center justify-center rounded-full bg-bg-card text-xl font-bold text-brand-primary">
                  {(sanitizedUsername || "y").charAt(0).toUpperCase()}
                </span>
              </span>
              <p
                data-testid="tiktok-preview-name"
                className="mt-2 truncate text-[17px] font-bold text-text-main"
              >
                {styledName}
              </p>
              <p
                data-testid="tiktok-preview-username"
                className="truncate text-sm text-text-secondary"
              >
                @{sanitizedUsername || "your.username"}
              </p>
              <div className="mt-3 flex justify-center gap-8 text-center">
                {[
                  ["312", "Following"],
                  ["128.4K", "Followers"],
                  ["2.1M", "Likes"],
                ].map(([count, label]) => (
                  <span key={label} className="block">
                    <span className="block text-[15px] font-bold text-text-main">
                      {count}
                    </span>
                    <span className="block text-xs text-text-secondary">
                      {label}
                    </span>
                  </span>
                ))}
              </div>
              <p
                data-testid="tiktok-preview-bio"
                className="mt-3 text-sm whitespace-pre-line text-text-main"
              >
                {bioText}
              </p>
            </div>
            <p className="mt-3 text-center">
              <DualCounter
                text={styledName}
                limit={TIKTOK_NAME_LIMIT}
                testId="tiktok-name-counter"
                label="Name"
              />
            </p>
            <p className="mt-1 text-center text-xs text-text-secondary">
              Click any style card above to change the Name style. Username =
              plain only · Name ({TIKTOK_NAME_LIMIT}) and Bio (
              {TIKTOK_BIO_LIMIT}) can be styled.
            </p>
          </div>

          {/* Video caption mock */}
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <p className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Live video caption preview
            </p>
            <div
              data-testid="tiktok-video-preview"
              className="relative mx-auto mt-3 aspect-[9/16] max-h-[520px] w-full max-w-[300px] overflow-hidden rounded-[28px] bg-gradient-to-b from-[#1a1a2e] via-[#3b1032] to-black text-white"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center text-6xl opacity-30"
              >
                ▶
              </div>
              {/* Right rail */}
              <div
                aria-hidden="true"
                className="absolute right-3 bottom-24 flex flex-col items-center gap-4 text-center text-[11px] font-semibold"
              >
                <span className="block">
                  <Heart className="mx-auto h-8 w-8 fill-[#FE2C55] text-[#FE2C55]" />
                  84.2K
                </span>
                <span className="block">
                  <MessageCircle className="mx-auto h-8 w-8 fill-white" />
                  1,204
                </span>
                <span className="block">
                  <Bookmark className="mx-auto h-8 w-8 fill-white" />
                  9,876
                </span>
                <span className="block">
                  <Share2 className="mx-auto h-8 w-8" />
                  Share
                </span>
              </div>
              {/* Comment bubble */}
              <div
                data-testid="tiktok-preview-comment"
                className="absolute right-16 bottom-44 left-4 max-w-[210px] rounded-2xl rounded-bl-sm bg-white/15 px-3 py-2 text-[13px] backdrop-blur-sm"
              >
                <span className="font-bold">@fan.account</span>{" "}
                <span className="break-words">{comment}</span>
              </div>
              {/* Caption block */}
              <div className="absolute right-16 bottom-4 left-4">
                <p
                  data-testid="tiktok-video-username"
                  className="truncate text-[15px] font-bold"
                >
                  @{sanitizedUsername || "your.username"}
                </p>
                <p
                  data-testid="tiktok-preview-caption"
                  className="mt-1 text-sm break-words whitespace-pre-line"
                >
                  {caption}
                </p>
                <p className="mt-1.5 flex items-center gap-1.5 truncate text-[13px] text-white/85">
                  <Music2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  original sound — {sanitizedUsername || "your.username"}
                </p>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-text-secondary">
              Caption, comment and username update live as you type.
            </p>
          </div>
        </div>
      </div>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="tiktok-bio-toast"
          data-floating-toast="true"
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#52001F] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#F294B4]" aria-hidden="true" />
          {feedback}
        </div>
      ) : null}
    </section>
  );
}
