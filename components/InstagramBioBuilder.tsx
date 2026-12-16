"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Copy, Plus, Trash2 } from "lucide-react";
import {
  BIO_LIMIT,
  BIO_LINE_STYLE_IDS,
  BIO_SEPARATORS,
  BIO_TEMPLATES,
  NAME_LIMIT,
  bioLineWarning,
  bioUtf16Length,
  buildBioText,
  fixLineBreaks,
  styleBioLine,
  usernameProblem,
  type BioLine,
  type BioTemplate,
} from "@/lib/instagram/bio";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface InstagramBioBuilderProps {
  /** Shared page input — shown styled in the profile Name field. */
  inputText: string;
  /** Style chosen by clicking a card above. */
  selectedStyleId: string;
}

let lineCounter = 0;
function nextLineId(): string {
  lineCounter += 1;
  return `bio-line-${lineCounter}`;
}

const DEFAULT_LINES: BioLine[] = [
  { id: "bio-line-default-1", text: "Digital Creator", styleId: "bold-script" },
  { id: "bio-line-default-2", text: "daily reels & tutorials", styleId: "sans-italic" },
  { id: "bio-line-default-3", text: "dm for collabs", styleId: "small-text" },
];

/**
 * Instagram Bio Builder + live profile preview.
 *
 * Gaps this closes (deep audit 15 Dec 2026): editable username + name +
 * bio in one live preview, true styled UTF-16 counts (30/30/150),
 * per-line styles with ⚠️ warnings, templates that never silently
 * overwrite user text, separators, and a caption line-break fixer.
 */
export function InstagramBioBuilder({
  inputText,
  selectedStyleId,
}: InstagramBioBuilderProps) {
  const [lines, setLines] = useState<BioLine[]>(DEFAULT_LINES);
  const [username, setUsername] = useState("your.username");
  const [pendingTemplate, setPendingTemplate] = useState<BioTemplate | null>(
    null,
  );
  const [caption, setCaption] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const bioText = useMemo(() => buildBioText(lines), [lines]);
  const bioLength = useMemo(() => bioUtf16Length(lines), [lines]);
  const overBioLimit = bioLength > BIO_LIMIT;
  const userProblem = usernameProblem(username);

  const nameStyle = getStyleById(selectedStyleId);
  const styledName = nameStyle
    ? nameStyle.transform(inputText || "Your Name")
    : inputText;
  const nameLength = styledName.length;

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

  const applyTemplate = (template: BioTemplate, keepText: boolean) => {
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

  const handleTemplateClick = (template: BioTemplate) => {
    if (userEdited) {
      // Never silently overwrite the user's own bio text.
      setPendingTemplate(template);
    } else {
      applyTemplate(template, false);
    }
  };

  const updateLine = (id: string, patch: Partial<BioLine>) => {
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
      aria-labelledby="instagram-bio-builder-heading"
      data-testid="instagram-bio-builder"
      className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10"
    >
      <h2
        id="instagram-bio-builder-heading"
        className="text-center font-display text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
      >
        Instagram Bio Builder
      </h2>
      <p className="mx-auto mt-1.5 max-w-xl text-center text-[13px] text-text-secondary">
        Build your bio line by line — the counter uses the true styled
        length, because fancy letters count double toward Instagram&apos;s{" "}
        {BIO_LIMIT}-character limit.
      </p>

      {/* Templates */}
      <div
        className="mt-5 flex flex-wrap items-center justify-center gap-1.5"
        aria-label="Bio templates"
        data-testid="instagram-bio-templates"
      >
        <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
          Templates:
        </span>
        {BIO_TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            data-testid={`instagram-template-${template.id}`}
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
          data-testid="instagram-template-confirm"
          className="mx-auto mt-3 flex max-w-xl flex-wrap items-center justify-center gap-2 rounded-2xl border border-brand-primary/40 bg-[#FFF8FB] px-4 py-3 text-center text-[13px] text-text-main"
        >
          <span>
            Apply the {pendingTemplate.label} template? Your current bio text
            will not be lost unless you choose replace.
          </span>
          <button
            type="button"
            data-testid="instagram-template-keep"
            onClick={() => applyTemplate(pendingTemplate, true)}
            className="min-h-9 cursor-pointer rounded-full bg-[#800F3A] hover:bg-[#52001F] px-3 text-xs font-bold text-white"
          >
            Keep my text, use styles
          </button>
          <button
            type="button"
            data-testid="instagram-template-replace"
            onClick={() => applyTemplate(pendingTemplate, false)}
            className="min-h-9 cursor-pointer rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main"
          >
            Replace text
          </button>
          <button
            type="button"
            data-testid="instagram-template-cancel"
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
              const warning = bioLineWarning(line.styleId);
              return (
                <div key={line.id} data-testid={`instagram-bio-line-${index}`}>
                  <div className="flex min-w-0 items-center gap-2">
                    <label
                      htmlFor={`instagram-bio-text-${index}`}
                      className="sr-only"
                    >
                      Bio line {index + 1}
                    </label>
                    <input
                      id={`instagram-bio-text-${index}`}
                      data-testid={`instagram-bio-text-${index}`}
                      type="text"
                      value={line.text}
                      onChange={(event) =>
                        updateLine(line.id, { text: event.target.value })
                      }
                      placeholder={`Bio line ${index + 1}`}
                      className="min-h-11 min-w-0 flex-1 rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary"
                    />
                    <label
                      htmlFor={`instagram-bio-style-${index}`}
                      className="sr-only"
                    >
                      Style for bio line {index + 1}
                    </label>
                    <select
                      id={`instagram-bio-style-${index}`}
                      data-testid={`instagram-bio-style-${index}`}
                      value={line.styleId}
                      onChange={(event) =>
                        updateLine(line.id, { styleId: event.target.value })
                      }
                      className="min-h-11 w-[38%] min-w-0 shrink cursor-pointer rounded-xl border border-border-subtle bg-bg-main px-2 text-[13px] text-text-main outline-none focus:border-brand-primary"
                    >
                      {BIO_LINE_STYLE_IDS.map((styleId) => {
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
                      data-testid={`instagram-bio-delete-${index}`}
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
                    {styleBioLine(line) || " "}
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
              data-testid="instagram-bio-add-line"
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
            {BIO_SEPARATORS.map((separator) => (
              <button
                key={separator}
                type="button"
                data-testid={`instagram-separator-${separator}`}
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
              data-testid="instagram-copy-bio"
              onClick={() => void copy(bioText, "Bio copied ✓")}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[#800F3A] hover:bg-[#52001F] px-4 text-sm font-bold text-white shadow transition-transform hover:scale-[1.03]"
            >
              <Copy className="h-4 w-4" aria-hidden="true" /> Copy Full Bio
            </button>
            <span
              data-testid="instagram-bio-counter"
              className={cn(
                "text-[13px] font-semibold tabular-nums",
                overBioLimit ? "text-[#DC2626]" : "text-text-secondary",
              )}
            >
              {bioLength} / {BIO_LIMIT} characters · {lines.length}{" "}
              {lines.length === 1 ? "line" : "lines"}
              {overBioLimit ? " · Too long for Instagram" : " · ✓ Fits"}
            </span>
          </div>

          {/* Line-break fixer */}
          <div className="mt-6 border-t border-border-subtle pt-4">
            <label
              htmlFor="instagram-caption-input"
              className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase"
            >
              Caption line-break fixer
            </label>
            <textarea
              id="instagram-caption-input"
              data-testid="instagram-caption-input"
              rows={3}
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder={"Type a caption with blank lines…\n\nInstagram collapses them — this fixes it."}
              className="mt-2 w-full resize-y rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-sm text-text-main outline-none focus:border-brand-primary"
            />
            <button
              type="button"
              data-testid="instagram-copy-caption"
              onClick={() =>
                void copy(
                  fixLineBreaks(caption),
                  "Caption copied with line breaks ✓",
                )
              }
              className="mt-2 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy with
              line breaks fixed
            </button>
          </div>
        </div>

        {/* Live profile preview column */}
        <div className="min-w-0 rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
          <p className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
            Live profile preview
          </p>

          <div className="mt-3">
            <label
              htmlFor="instagram-username-input"
              className="text-[13px] font-medium text-text-secondary"
            >
              @Username — plain text only, max 30
            </label>
            <input
              id="instagram-username-input"
              data-testid="instagram-username-input"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary"
            />
            {userProblem ? (
              <p
                role="alert"
                data-testid="instagram-username-warning"
                className="mt-1 text-[13px] font-medium text-[#B45309]"
              >
                {userProblem}
              </p>
            ) : null}
          </div>

          {/* Phone-style profile mock */}
          <div
            data-testid="instagram-profile-preview"
            className="mx-auto mt-4 max-w-[380px] rounded-[28px] border border-border-subtle bg-bg-main p-4"
          >
            <p
              data-testid="instagram-preview-username"
              className="truncate text-[15px] font-bold text-text-main"
            >
              {username || "your.username"}
            </p>
            <div className="mt-3 flex items-center gap-5">
              <span
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] via-[#D94678] to-[#7C3AED] p-[3px]"
              >
                <span className="flex h-full w-full items-center justify-center rounded-full bg-bg-card text-lg font-bold text-brand-primary">
                  {(username || "y").charAt(0).toUpperCase()}
                </span>
              </span>
              <div className="flex flex-1 justify-around text-center">
                {[
                  ["128", "posts"],
                  ["12.4K", "followers"],
                  ["312", "following"],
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
            </div>
            <p
              data-testid="instagram-preview-name"
              className="mt-3 truncate text-sm font-semibold text-text-main"
            >
              {styledName}
            </p>
            <p className="text-xs text-text-secondary">
              Name field ·{" "}
              <span
                data-testid="instagram-name-counter"
                className={cn(
                  "font-semibold tabular-nums",
                  nameLength > NAME_LIMIT
                    ? "text-[#DC2626]"
                    : "text-text-secondary",
                )}
              >
                {nameLength} / {NAME_LIMIT}
                {nameLength > NAME_LIMIT ? " · Too long" : ""}
              </span>{" "}
              — click any style card above to change it
            </p>
            <p
              data-testid="instagram-preview-bio"
              className="mt-1 text-sm whitespace-pre-line text-text-main"
            >
              {bioText}
            </p>
            <div
              aria-hidden="true"
              className="mt-4 flex gap-4 overflow-hidden"
            >
              {["New", "Travel", "Food", "Me"].map((label) => (
                <span key={label} className="block text-center">
                  <span className="mx-auto block h-12 w-12 rounded-full border-2 border-border-subtle bg-bg-subtle" />
                  <span className="mt-1 block text-[11px] text-text-secondary">
                    {label}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <p className="mt-3 text-center text-xs text-text-secondary">
            Username = plain only · Name (30) and Bio (150) can be styled ·
            keep searchable keywords plain so people can find you.
          </p>
        </div>
      </div>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="instagram-bio-toast"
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
