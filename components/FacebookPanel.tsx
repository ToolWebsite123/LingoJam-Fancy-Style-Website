"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Globe,
  MessageCircle,
  Share2,
  ThumbsUp,
} from "lucide-react";
import {
  dualCount,
  facebookNameWarning,
  facebookPresets,
  FACEBOOK_BACKGROUNDS,
  FACEBOOK_BIO_LIMIT,
  FACEBOOK_GROUP_NAME_LIMIT,
  FACEBOOK_NAME_LIMIT,
  FACEBOOK_PAGE_NAME_LIMIT,
  limitStatus,
  wrapBigText,
} from "@/lib/facebook/facebook";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";
import { BRAND_NAME } from "@/lib/site-config";

interface FacebookPanelProps {
  inputText: string;
  selectedStyleId: string;
}

function DualCounter({ text, limit, testId }: { text: string; limit: number; testId: string }) {
  const { visible, utf16 } = dualCount(text);
  const status = limitStatus(text, limit);
  return (
    <span
      data-testid={testId}
      className={cn(
        "text-[13px] font-semibold tabular-nums",
        status === "over" ? "text-[#DC2626]" : status === "uncertain" ? "text-[#B45309]" : "text-text-secondary",
      )}
    >
      {visible} visible · {utf16} UTF-16 / {limit}
      {status === "fits" ? " · ✓ Fits either way" : status === "uncertain" ? " · ⚠️ May be too long" : " · Too long"}
    </span>
  );
}

const BIG_SIZE = 1080;

export function FacebookPanel({ inputText, selectedStyleId }: FacebookPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bio, setBio] = useState("Digital creator ✨ | Karachi 🇵🇰");
  const [pageName, setPageName] = useState(`${BRAND_NAME} Studio`);
  const [groupName, setGroupName] = useState("Fancy Text Lovers");
  const [bgId, setBgId] = useState("fb-blue");
  const [fontSize, setFontSize] = useState(96);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const styledText = useMemo(() => {
    const style = getStyleById(selectedStyleId);
    const base = inputText.trim() || "Big Announcement";
    return style ? style.transform(base) : base;
  }, [inputText, selectedStyleId]);

  const presets = useMemo(() => facebookPresets(inputText), [inputText]);
  const bg = FACEBOOK_BACKGROUNDS.find((b) => b.id === bgId) ?? FACEBOOK_BACKGROUNDS[0]!;
  const nameWarning = facebookNameWarning(styledText);

  // Big-text colored background post: draw text centered on canvas.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (bg.colors.length === 2) {
      const grad = ctx.createLinearGradient(0, 0, BIG_SIZE, BIG_SIZE);
      grad.addColorStop(0, bg.colors[0]);
      grad.addColorStop(1, bg.colors[1]);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = bg.colors[0];
    }
    ctx.fillRect(0, 0, BIG_SIZE, BIG_SIZE);
    ctx.fillStyle = bg.textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    const lines = wrapBigText(inputText, (line) => ctx.measureText(line).width, BIG_SIZE - 160);
    const lineHeight = fontSize * 1.25;
    const startY = BIG_SIZE / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, i) => ctx.fillText(line, BIG_SIZE / 2, startY + i * lineHeight));
  }, [inputText, bg, fontSize]);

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
      data-testid={`facebook-copy-${id}`}
      aria-label={`Copy ${label}`}
      onClick={() => copy(id, text)}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
    >
      {copiedId === id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copiedId === id ? "Copied" : "Copy"}
    </button>
  );

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "lingojam-facebook-big-text.png";
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  const field = (
    label: string,
    value: string,
    setValue: (v: string) => void,
    limit: number,
    testId: string,
    hint: string,
  ) => (
    <label className="block">
      <span className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-xs font-bold tracking-wide text-text-main uppercase">{label}</span>
        <DualCounter text={value} limit={limit} testId={testId} />
      </span>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        data-testid={`${testId}-input`}
        className="min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main outline-none focus:border-brand-primary/60"
      />
      <span className="mt-1 block text-xs text-text-secondary">{hint}</span>
    </label>
  );

  const avatar = (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1877F2] text-base font-bold text-white" aria-hidden="true">
      {(inputText.trim() || "F").slice(0, 1).toUpperCase()}
    </div>
  );

  return (
    <section aria-label="Facebook post maker, counters and preview" className="fancy-band-preview mt-2" data-testid="facebook-panel">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Big-text colored background post maker */}
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <h2 className="text-base font-bold text-text-main">Big-Text Background Post Maker</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Facebook&apos;s colored-background look as a downloadable image — pick a background, set the size, download the PNG and post it.
            </p>
            <canvas
              ref={canvasRef}
              width={BIG_SIZE}
              height={BIG_SIZE}
              data-testid="facebook-bigtext-canvas"
              className="mt-3 aspect-square w-full rounded-2xl border border-border-subtle"
              aria-label="Big text post preview"
            />
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Background colors">
              {FACEBOOK_BACKGROUNDS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`facebook-bg-${preset.id}`}
                  aria-pressed={bgId === preset.id}
                  onClick={() => setBgId(preset.id)}
                  className={cn(
                    "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors",
                    bgId === preset.id
                      ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white"
                      : "border-border-subtle bg-bg-main text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 rounded-full border border-black/10"
                    style={{ background: preset.colors.length === 2 ? `linear-gradient(135deg, ${preset.colors[0]}, ${preset.colors[1]})` : preset.colors[0] }}
                  />
                  {preset.label}
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-3 text-sm text-text-secondary">
              <span className="shrink-0 font-semibold">Text size</span>
              <input
                type="range"
                min={48}
                max={160}
                step={4}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                data-testid="facebook-bigtext-size"
                className="min-w-0 flex-1 accent-[#800F3A]"
                aria-label="Big text font size"
              />
              <span className="shrink-0 tabular-nums">{fontSize}px</span>
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="facebook-bigtext-download"
                onClick={downloadPng}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#800F3A] to-[#D94678] px-4 text-sm font-bold text-white shadow transition-transform hover:scale-[1.03]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PNG
              </button>
              {copyBtn("bigtext-text", inputText.trim() || "Big Announcement", "post text")}
            </div>

            <h3 className="mt-6 text-sm font-bold text-text-main">Post Presets From Your Text</h3>
            <div className="mt-2 space-y-1.5">
              {presets.map((preset) => (
                <div key={preset.id} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold tracking-wide text-text-secondary uppercase">{preset.group} · {preset.label}</div>
                    <div data-testid={`facebook-preset-${preset.id}`} className="truncate text-sm text-text-main">{preset.output}</div>
                  </div>
                  {copyBtn(`preset-${preset.id}`, preset.output, preset.label)}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {/* Field counters */}
            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Field Limits</h2>
              <p className="mt-1 text-sm text-text-secondary">
                Fancy letters can count double (UTF-16) — both counts shown, labelled.
              </p>
              <div className="mt-3 space-y-4">
                <div>
                  <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-bold tracking-wide text-text-main uppercase">Styled Text (clicked card)</span>
                    <DualCounter text={styledText} limit={FACEBOOK_NAME_LIMIT} testId="facebook-name-counter" />
                  </div>
                  <div data-testid="facebook-styled-text" className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main">
                    <span className="truncate">{styledText}</span>
                    {copyBtn("styled-text", styledText, "styled text")}
                  </div>
                  {nameWarning ? (
                    <span data-testid="facebook-name-warning" className="mt-1 block text-xs font-medium text-[#B45309]">{nameWarning}</span>
                  ) : (
                    <span className="mt-1 block text-xs text-text-secondary">Profile names max {FACEBOOK_NAME_LIMIT} characters and usually must be your real name.</span>
                  )}
                </div>
                {field("Profile bio / intro", bio, setBio, FACEBOOK_BIO_LIMIT, "facebook-bio-counter", `Intro bio under your name · max ${FACEBOOK_BIO_LIMIT} characters.`)}
                {field("Page name", pageName, setPageName, FACEBOOK_PAGE_NAME_LIMIT, "facebook-page-counter", "Page names accept styled text more often than profile names.")}
                {field("Group name", groupName, setGroupName, FACEBOOK_GROUP_NAME_LIMIT, "facebook-group-counter", "Group names accept styled text and symbols.")}
              </div>
            </div>

            {/* Live preview */}
            <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
              <h2 className="text-base font-bold text-text-main">Live Facebook Preview</h2>
              {/* Profile header */}
              <div className="mt-3 overflow-hidden rounded-2xl border border-border-subtle" data-testid="facebook-profile-preview">
                <div className="h-16 bg-gradient-to-r from-[#1877F2] to-[#42B883]" aria-hidden="true" />
                <div className="bg-white px-4 pb-3 dark:bg-[#242526]">
                  <div className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-[#1877F2] text-xl font-bold text-white dark:border-[#242526]" aria-hidden="true">
                    {(inputText.trim() || "F").slice(0, 1).toUpperCase()}
                  </div>
                  <div data-testid="facebook-preview-name" className="mt-1 truncate text-base font-bold text-[#050505] dark:text-[#E4E6EB]">{styledText}</div>
                  <div data-testid="facebook-preview-bio" className="truncate text-sm text-[#65676B] dark:text-[#B0B3B8]">{bio}</div>
                  <div className="truncate text-xs text-[#65676B] dark:text-[#B0B3B8]">{pageName} · {groupName}</div>
                </div>
              </div>
              {/* Post mock */}
              <div className="mt-3 rounded-2xl border border-border-subtle bg-white p-4 dark:bg-[#242526]" data-testid="facebook-post-preview">
                <div className="flex items-center gap-2.5">
                  {avatar}
                  <div className="min-w-0">
                    <div data-testid="facebook-post-name" className="truncate text-sm font-bold text-[#050505] dark:text-[#E4E6EB]">{styledText}</div>
                    <div className="flex items-center gap-1 text-xs text-[#65676B] dark:text-[#B0B3B8]">
                      2 hrs · <Globe className="h-3 w-3" aria-label="Public" />
                    </div>
                  </div>
                </div>
                <p data-testid="facebook-post-text" className="mt-2.5 text-[15px] break-words whitespace-pre-wrap text-[#050505] dark:text-[#E4E6EB]">
                  {styledText}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-[#CED0D4] pt-2 text-xs text-[#65676B] dark:border-[#3E4042] dark:text-[#B0B3B8]">
                  <span>👍❤️ 128</span>
                  <span>24 comments · 6 shares</span>
                </div>
                <div className="mt-2 grid grid-cols-3 border-t border-[#CED0D4] pt-1 dark:border-[#3E4042]" aria-hidden="true">
                  {[
                    { icon: ThumbsUp, label: "Like" },
                    { icon: MessageCircle, label: "Comment" },
                    { icon: Share2, label: "Share" },
                  ].map(({ icon: Icon, label }) => (
                    <span key={label} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-[#65676B] dark:text-[#B0B3B8]">
                      <Icon className="h-4 w-4" /> {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
