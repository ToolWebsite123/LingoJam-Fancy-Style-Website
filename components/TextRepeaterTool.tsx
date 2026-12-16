"use client";
import { useCallback, useMemo, useState } from "react";
import { CursiveImageFonts, REPEATER_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  MAX_REPEATS, MODE_OPTIONS, NUMBERING_OPTIONS, PLATFORMS, PRESETS, SEPARATORS,
  buildRepeat, fitCount, formatBytes,
  type Numbering, type RepeatMode, type RepeaterOptions, type SeparatorId,
} from "@/lib/repeater/repeater";

const btn = "min-h-10 cursor-pointer rounded-xl border border-border-subtle bg-white px-3 text-sm font-semibold text-text-main hover:border-brand-primary hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-50";
const primary = "min-h-10 cursor-pointer rounded-xl bg-brand-primary px-4 text-sm font-bold text-white disabled:opacity-50";
const card = "rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4 sm:p-5";
const field = "min-h-10 rounded-xl border border-border-subtle bg-white px-2 text-sm text-text-main";
const COUNT_PRESETS = [10, 50, 100, 500, 1000, 10000, 50000];

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function hashParams() {
  if (typeof window === "undefined") return new URLSearchParams();
  return new URLSearchParams(window.location.hash.replace(/^#/, ""));
}

export function TextRepeaterTool() {
  const [tab, setTab] = useState<"repeater" | "image">("repeater");
  const [input, setInput] = useState(() => hashParams().get("text") ?? "Hello");
  const [count, setCount] = useState(() => Number(hashParams().get("count")) || 5);
  const [mode, setMode] = useState<RepeatMode>(() => {
    const m = hashParams().get("mode");
    return m === "line" || m === "word" || m === "char" ? m : "whole";
  });
  const [separator, setSeparator] = useState<SeparatorId>(() => {
    const s = hashParams().get("sep");
    return s === "space" || s === "comma" || s === "blank" || s === "none" || s === "custom" ? s : "newline";
  });
  const [customSeparator, setCustomSeparator] = useState(() => hashParams().get("custom") ?? " | ");
  const [numbering, setNumbering] = useState<Numbering>(() => {
    const n = hashParams().get("numbering");
    return n === "dot" || n === "paren" || n === "hash" || n === "suffix" ? n : "none";
  });
  const [prefix, setPrefix] = useState(() => hashParams().get("prefix") ?? "");
  const [suffix, setSuffix] = useState(() => hashParams().get("suffix") ?? "");
  const [trim, setTrim] = useState(true);
  const [fitMode, setFitMode] = useState(false);
  const [fitLimit, setFitLimit] = useState(280);
  const [toast, setToast] = useState("");

  const baseOpts: RepeaterOptions = useMemo(
    () => ({ count, mode, separator, customSeparator, numbering, prefix, suffix, trim }),
    [count, mode, separator, customSeparator, numbering, prefix, suffix, trim],
  );
  const fitted = useMemo(
    () => (fitMode ? fitCount(input, baseOpts, fitLimit) : null),
    [fitMode, input, baseOpts, fitLimit],
  );
  const result = useMemo(
    () => buildRepeat(input, fitted === null ? baseOpts : { ...baseOpts, count: fitted }),
    [input, baseOpts, fitted],
  );

  const copy = useCallback(async (text: string, label = "Copied ✓") => {
    try { await navigator.clipboard.writeText(text); setToast(label); }
    catch { setToast("Copy failed — output may be too large for the clipboard"); }
    setTimeout(() => setToast(""), 2500);
  }, []);

  const shareLink = async () => {
    const params = new URLSearchParams({
      text: input, count: String(count), mode, sep: separator,
      custom: customSeparator, numbering, prefix, suffix,
    });
    const url = `${window.location.origin}${window.location.pathname}#${params}`;
    window.history.replaceState(null, "", url);
    await copy(url, "Share link copied ✓");
  };

  const whatsappTooLong = result.stats.chars > 2000;
  const imageText = input.trim() ? `${input.trim()} ${input.trim()} ${input.trim()}` : "Hello Hello Hello";

  return (
    <div className="mx-auto max-w-[1000px] space-y-5 px-3 pt-5 pb-10 sm:px-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Text repeater tabs">
        {([["repeater", "Text Repeater"], ["image", "Image Fonts (PNG)"]] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} data-testid={`repeater-tab-${id}`}
            onClick={() => setTab(id)} className={tab === id ? primary : btn}>{label}</button>
        ))}
        {toast ? <span role="status" aria-live="polite" data-testid="repeater-toast" className="self-center text-sm font-semibold text-brand-primary">{toast}</span> : null}
      </div>

      {tab === "image" ? (
        <CursiveImageFonts text={imageText} filePrefix="lingojam-text-repeater"
          ariaLabel="Text repeater image fonts" fallbackText="Hello Hello Hello"
          fonts={REPEATER_IMAGE_FONTS} fontDir="repeater" genericFamily="sans-serif"
          initialColor="#8A1538" initialBackgroundId="cream"
          note="24 fun/display image fonts showing your repeated text — download PNG or SVG for posters, stickers and profile art." />
      ) : (
        <>
          <section className={card} aria-label="Text repeater">
            <div className="mb-2 flex flex-wrap gap-1.5" aria-label="Presets">
              <span className="self-center text-xs font-semibold text-text-secondary">Try:</span>
              {PRESETS.map((p) => (
                <button key={p.label} type="button" data-testid={`repeater-preset-${p.label.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase()}`}
                  className="min-h-9 cursor-pointer rounded-full border border-border-subtle bg-white px-2 text-xs font-bold hover:border-brand-primary"
                  onClick={() => { setInput(p.text); setCount(p.count); setFitMode(false); }}>{p.label}</button>
              ))}
            </div>

            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="converter-input" className="text-xs font-semibold tracking-[0.06em] text-text-secondary uppercase">Text to repeat</label>
              <button type="button" className={btn} data-testid="converter-clear-button" onClick={() => setInput("")}>Clear</button>
            </div>
            <textarea id="converter-input" data-testid="converter-input" rows={3} value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a word, emoji or phrase (e.g. Happy Birthday! 🎉)"
              className="w-full resize-y rounded-xl border border-border-subtle bg-[#FAFAF7] p-3.5 text-base text-text-main focus:bg-white focus:outline-none" />

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
                Repeat count (max {MAX_REPEATS.toLocaleString()})
                <input type="number" min={0} max={MAX_REPEATS} value={count} disabled={fitMode}
                  data-testid="repeater-count" onChange={(e) => setCount(Number(e.target.value))}
                  className={`${field} disabled:opacity-50`} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
                Separator
                <select data-testid="repeater-separator" value={separator}
                  onChange={(e) => setSeparator(e.target.value as SeparatorId)} className={field}>
                  {SEPARATORS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
                Custom separator (\n = new line, \t = tab)
                <input data-testid="repeater-custom-separator" value={customSeparator}
                  onFocus={() => setSeparator("custom")}
                  onChange={(e) => { setCustomSeparator(e.target.value); setSeparator("custom"); }}
                  placeholder=" | " className={field} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
                Repeat mode
                <select data-testid="repeater-mode" value={mode}
                  onChange={(e) => setMode(e.target.value as RepeatMode)} className={field}>
                  {MODE_OPTIONS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
                Numbering
                <select data-testid="repeater-numbering" value={numbering}
                  onChange={(e) => setNumbering(e.target.value as Numbering)} className={field}>
                  {NUMBERING_OPTIONS.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
                  Prefix
                  <input data-testid="repeater-prefix" value={prefix}
                    onChange={(e) => setPrefix(e.target.value)} placeholder="[" className={field} />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-text-secondary">
                  Suffix
                  <input data-testid="repeater-suffix" value={suffix}
                    onChange={(e) => setSuffix(e.target.value)} placeholder="]" className={field} />
                </label>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-text-secondary">Count:</span>
              {COUNT_PRESETS.map((n) => (
                <button key={n} type="button" data-testid={`repeater-count-${n}`}
                  className="min-h-9 cursor-pointer rounded-full border border-border-subtle bg-white px-2 text-xs font-bold hover:border-brand-primary"
                  onClick={() => { setCount(n); setFitMode(false); }}>{n.toLocaleString()}</button>
              ))}
              <label className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold">
                <input type="checkbox" data-testid="repeater-trim" checked={trim}
                  onChange={(e) => setTrim(e.target.checked)} />Trim spaces
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold">
                <input type="checkbox" data-testid="repeater-fit-mode" checked={fitMode}
                  onChange={(e) => setFitMode(e.target.checked)} />Fit to character limit
              </label>
              {fitMode ? (
                <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
                  Limit
                  <input type="number" min={0} value={fitLimit} data-testid="repeater-fit-limit"
                    onChange={(e) => setFitLimit(Number(e.target.value))} className={`${field} w-28`} />
                  <span data-testid="repeater-fit-result">
                    fits {fitted?.toLocaleString()} repeats
                  </span>
                </label>
              ) : null}
            </div>

            {result.clamped ? (
              <p data-testid="repeater-clamp-note" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
                Requested {result.requestedCount.toLocaleString()} repeats — generated{" "}
                {result.effectiveCount.toLocaleString()} (max {MAX_REPEATS.toLocaleString()} repeats /
                5,000,000 characters, so your browser stays fast).
              </p>
            ) : null}

            <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-[0.06em] text-text-secondary uppercase">
                Output{result.truncatedPreview ? " (preview truncated — Copy/Download gets everything)" : ""}
              </span>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={primary} data-testid="converter-copy-button"
                  onClick={() => copy(result.output)}>Copy All</button>
                <button type="button" className={btn} data-testid="repeater-download-txt"
                  onClick={() => download(new Blob([result.output], { type: "text/plain" }), "lingojam-repeated-text.txt")}>Download TXT</button>
                <button type="button" className={btn} data-testid="repeater-share" onClick={shareLink}>Copy Share Link</button>
                <button type="button" className={btn} data-testid="repeater-whatsapp" disabled={whatsappTooLong || !result.output}
                  title={whatsappTooLong ? "Too long for WhatsApp direct sharing — copy or download instead" : "Share to WhatsApp"}
                  onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(result.output)}`, "_blank", "noopener")}>
                  WhatsApp
                </button>
              </div>
            </div>
            {whatsappTooLong ? (
              <p data-testid="repeater-whatsapp-note" className="mb-2 text-xs text-text-secondary">
                Output is too long for WhatsApp direct sharing — Copy All or Download TXT instead.
              </p>
            ) : null}
            <pre data-testid="converter-output" className="max-h-72 min-h-[5rem] overflow-auto rounded-xl bg-[#FAFAF7] p-3.5 text-base break-words whitespace-pre-wrap text-text-main">
              {result.preview || "Your repeated text will appear here…"}
              {result.truncatedPreview ? `\n… [preview truncated at 5,000 of ${result.stats.chars.toLocaleString()} characters]` : ""}
            </pre>

            <div data-testid="repeater-stats" className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
              {[
                `${result.totalItems.toLocaleString()} items`,
                `${result.stats.chars.toLocaleString()} characters`,
                `${result.stats.words.toLocaleString()} words`,
                `${result.stats.lines.toLocaleString()} lines`,
                formatBytes(result.stats.bytes),
              ].map((s) => (
                <span key={s} className="rounded-full bg-bg-subtle px-2.5 py-1">{s}</span>
              ))}
            </div>

            <p className="mt-3 text-xs text-text-secondary">
              Please don’t spam: many apps limit or block accounts that flood chats with repeated
              messages. Use repeated text for celebrations, testing and design — with permission.
            </p>
          </section>

          <section className={card} aria-label="Platform fit checker">
            <h2 className="font-heading text-lg font-bold">Platform Fit Checker</h2>
            <p className="mt-1 mb-3 text-xs text-text-secondary">
              Does the full output fit each platform’s character limit?
            </p>
            <ul data-testid="repeater-platforms" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {PLATFORMS.map((p) => {
                const fits = result.stats.chars <= p.limit;
                return (
                  <li key={p.id} data-testid={`repeater-platform-${p.id}`}
                    className="flex items-center justify-between rounded-xl border border-border-subtle px-3 py-2 text-sm">
                    <span className="font-semibold">{p.label}</span>
                    <span className={fits ? "font-bold text-green-700" : "font-bold text-red-600"}>
                      {fits ? "✓ Fits" : "✗ Too long"} · {p.limit.toLocaleString()}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
