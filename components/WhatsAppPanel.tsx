"use client";

import { useMemo, useState } from "react";
import { Check, CheckCheck, Copy } from "lucide-react";
import {
  dualCount,
  limitStatus,
  whatsAppMarkup,
  whatsAppPresets,
  WHATSAPP_ABOUT_LIMIT,
  WHATSAPP_GROUP_DESC_LIMIT,
  WHATSAPP_GROUP_NAME_LIMIT,
  WHATSAPP_NAME_LIMIT,
  WHATSAPP_STATUS_CAPTION_LIMIT,
} from "@/lib/whatsapp/whatsapp";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface WhatsAppPanelProps {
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

const MARKUP_CLASS: Record<string, string> = {
  bold: "font-bold",
  italic: "italic",
  strike: "line-through",
  mono: "font-mono",
  "bold-italic": "font-bold italic",
  "bold-strike": "font-bold line-through",
  "italic-strike": "italic line-through",
  all: "font-bold italic line-through",
};

export function WhatsAppPanel({ inputText, selectedStyleId }: WhatsAppPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [about, setAbout] = useState("Hey there! I am using WhatsApp.");
  const [groupName, setGroupName] = useState("Family Group");
  const [groupDesc, setGroupDesc] = useState("Welcome to our group 💚");
  const [statusCaption, setStatusCaption] = useState("Good vibes only ✨");

  const styledName = useMemo(() => {
    const style = getStyleById(selectedStyleId);
    const base = inputText.trim() || "Good Morning";
    return style ? style.transform(base) : base;
  }, [inputText, selectedStyleId]);

  const markup = useMemo(() => whatsAppMarkup(inputText), [inputText]);
  const presets = useMemo(() => whatsAppPresets(inputText), [inputText]);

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
      data-testid={`whatsapp-copy-${id}`}
      aria-label={`Copy ${label}`}
      onClick={() => copy(id, text)}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
    >
      {copiedId === id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copiedId === id ? "Copied" : "Copy"}
    </button>
  );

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

  return (
    <section aria-label="WhatsApp markup, counters and preview" className="fancy-band-preview mt-2" data-testid="whatsapp-panel">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Native markup generator */}
        <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
          <h2 className="text-base font-bold text-text-main">WhatsApp Native Formatting</h2>
          <p className="mt-1 text-sm text-text-secondary">
            WhatsApp&apos;s own markup — paste into any chat and WhatsApp renders it. Works in messages and captions, not in profile names.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {markup.map((item) => (
              <div key={item.id} className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-bg-main px-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold tracking-wide text-text-secondary uppercase">{item.label}</div>
                  <div data-testid={`whatsapp-markup-${item.id}`} className="truncate font-mono text-sm text-text-main">{item.output}</div>
                  <div className={cn("truncate text-sm text-text-secondary", MARKUP_CLASS[item.style])}>{item.rendered}</div>
                </div>
                {copyBtn(`markup-${item.id}`, item.output, item.label)}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Field counters */}
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <h2 className="text-base font-bold text-text-main">Field Limits</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Fancy letters can count double (UTF-16) — both counts shown, labelled.
            </p>
            <div className="mt-3 space-y-4">
              <div>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold tracking-wide text-text-main uppercase">Profile Name (styled)</span>
                  <DualCounter text={styledName} limit={WHATSAPP_NAME_LIMIT} testId="whatsapp-name-counter" />
                </div>
                <div data-testid="whatsapp-styled-name" className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 text-sm text-text-main">
                  <span className="truncate">{styledName}</span>
                  {copyBtn("styled-name", styledName, "styled profile name")}
                </div>
                <span className="mt-1 block text-xs text-text-secondary">From the style card you clicked above · max {WHATSAPP_NAME_LIMIT} characters.</span>
              </div>
              {field("About", about, setAbout, WHATSAPP_ABOUT_LIMIT, "whatsapp-about-counter", `Shown under your name · max ${WHATSAPP_ABOUT_LIMIT} characters.`)}
              {field("Status caption", statusCaption, setStatusCaption, WHATSAPP_STATUS_CAPTION_LIMIT, "whatsapp-status-counter", "Caption under a status photo/video.")}
              {field("Group name", groupName, setGroupName, WHATSAPP_GROUP_NAME_LIMIT, "whatsapp-group-name-counter", `Max ${WHATSAPP_GROUP_NAME_LIMIT} characters.`)}
              {field("Group description", groupDesc, setGroupDesc, WHATSAPP_GROUP_DESC_LIMIT, "whatsapp-group-desc-counter", "Group info description.")}
            </div>

            <h3 className="mt-6 text-sm font-bold text-text-main">Made From Your Text</h3>
            <div className="mt-2 space-y-1.5">
              {presets.map((preset) => (
                <div key={preset.id} className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-main px-3 py-1.5">
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold tracking-wide text-text-secondary uppercase">{preset.group} · {preset.label}</div>
                    <div data-testid={`whatsapp-preset-${preset.id}`} className="truncate text-sm text-text-main">{preset.output}</div>
                  </div>
                  {copyBtn(`preset-${preset.id}`, preset.output, preset.label)}
                </div>
              ))}
            </div>
          </div>

          {/* Live preview */}
          <div className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5">
            <h2 className="text-base font-bold text-text-main">Live WhatsApp Preview</h2>
            {/* Profile header */}
            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#075E54] px-4 py-3 text-white" data-testid="whatsapp-profile-preview">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-lg font-bold text-[#075E54]" aria-hidden="true">
                {(inputText.trim() || "W").slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div data-testid="whatsapp-preview-name" className="truncate font-semibold">{styledName}</div>
                <div data-testid="whatsapp-preview-about" className="truncate text-xs text-white/85">{about}</div>
              </div>
            </div>
            {/* Chat */}
            <div className="mt-3 space-y-2 rounded-2xl bg-[#ECE5DD] p-4" data-testid="whatsapp-chat-preview">
              <div className="max-w-[80%] rounded-xl rounded-tl-none bg-white px-3 py-2 text-sm text-[#111B21] shadow-sm">
                Assalamualaikum! Style kaisa laga? 👀
                <span className="mt-1 block text-right text-[10px] text-[#667781]">9:41 AM</span>
              </div>
              <div className="ml-auto max-w-[80%] rounded-xl rounded-tr-none bg-[#DCF8C6] px-3 py-2 text-sm text-[#111B21] shadow-sm">
                <span data-testid="whatsapp-preview-message" className="break-words">{styledName}</span>
                <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
                  9:42 AM <CheckCheck className="h-3.5 w-3.5 text-[#34B7F1]" aria-label="Read" />
                </span>
              </div>
              <div className="ml-auto max-w-[80%] rounded-xl rounded-tr-none bg-[#DCF8C6] px-3 py-2 text-sm text-[#111B21] shadow-sm">
                <span className="font-bold">{inputText.trim() || "Good Morning"}</span>
                <span className="text-[#667781]"> — native *bold* preview</span>
                <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
                  9:42 AM <CheckCheck className="h-3.5 w-3.5 text-[#34B7F1]" aria-label="Read" />
                </span>
              </div>
            </div>
            {/* Status */}
            <div className="mt-3 overflow-hidden rounded-2xl bg-[#111B21] text-white" data-testid="whatsapp-status-preview">
              <div className="flex gap-1 px-3 pt-3" aria-hidden="true">
                <span className="h-0.5 flex-1 rounded bg-white" />
                <span className="h-0.5 flex-1 rounded bg-white/40" />
                <span className="h-0.5 flex-1 rounded bg-white/40" />
              </div>
              <div className="flex min-h-40 flex-col items-center justify-center px-4 py-6 text-center">
                <div data-testid="whatsapp-preview-status-text" className="text-xl font-bold break-words">{styledName}</div>
                <div data-testid="whatsapp-preview-status-caption" className="mt-2 text-sm text-white/85">{statusCaption}</div>
              </div>
              <div className="px-4 pb-3 text-center text-xs text-white/60">{groupName} · {groupDesc}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
