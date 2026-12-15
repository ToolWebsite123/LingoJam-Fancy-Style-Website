"use client";
import { useMemo, useState } from "react";
import { Check, Copy, FlipHorizontal2, TriangleAlert } from "lucide-react";
import {
  checkPalindrome,
  decodeByMode,
  MIRROR_DIGIT_NOTE,
  mirrorText,
  REVERSE_MODES,
  reverseByMode,
  type MirrorDecodeMode,
} from "@/lib/mirror/mirror";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface Props {
  inputText: string;
  selectedStyleId: string;
  onUseText: (text: string) => void;
}

const DECODE_MODES: { id: MirrorDecodeMode; label: string }[] = [
  { id: "mirror", label: "Mirror back" },
  { id: "reverse", label: "Reverse back" },
  { id: "word-order", label: "Word order" },
  { id: "line-order", label: "Line order" },
  { id: "sentence-order", label: "Sentence order" },
];

export function MirrorPanel({ inputText, selectedStyleId, onUseText }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mode, setMode] = useState<MirrorDecodeMode>("mirror");
  const [decodeInput, setDecodeInput] = useState("ƐƧƖ ƚxɘT ɿoɿɿiM");
  const [modesText, setModesText] = useState(
    "Mirror magic works.\nSecond line here!\nThird sentence wins?",
  );
  const [palText, setPalText] = useState("A man, a plan, a canal: Panama");
  const [virtualMirror, setVirtualMirror] = useState(true);

  const base = inputText.trim() || "Mirror Text 123";
  const styledText = useMemo(() => {
    const style = getStyleById(selectedStyleId);
    return style ? style.transform(base) : mirrorText(base);
  }, [base, selectedStyleId]);
  const decoded = useMemo(() => decodeByMode(decodeInput, mode), [decodeInput, mode]);
  const palindrome = useMemo(() => checkPalindrome(palText), [palText]);

  const copy = async (id: string, text: string) => {
    const r = await copyTextToClipboard(text);
    if (r.ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    }
  };
  const copyBtn = (id: string, text: string, label: string) => (
    <button
      type="button"
      data-testid={`mirror-copy-${id}`}
      aria-label={`Copy ${label}`}
      onClick={() => copy(id, text)}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
    >
      {copiedId === id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copiedId === id ? "Copied" : "Copy"}
    </button>
  );
  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all",
      active
        ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
        : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
    );
  const card =
    "rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5";
  const textareaCls =
    "mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-base font-normal normal-case text-text-main outline-none focus:border-brand-primary/60";

  return (
    <section aria-label="Mirror decoder, reverse modes and virtual mirror" className="fancy-band-preview mt-2" data-testid="mirror-panel">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div
          data-testid="mirror-honest-note"
          className="rounded-3xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200 sm:p-5"
        >
          <h2 className="flex items-center gap-2 text-base font-bold">
            <TriangleAlert className="h-5 w-5 shrink-0" />
            Honest mirror note — digits and glyphs
          </h2>
          <p className="mt-1 text-sm leading-relaxed">
            Unicode has no true mirror alphabet, so mirror styles use lookalike
            glyphs. {MIRROR_DIGIT_NOTE} For an <strong>exact</strong> flip of the
            real letters, use the virtual mirror below or the Image Fonts tab
            (Flip toggle) — that mirrors the actual shapes, digits included.
            Emoji, flags and family emoji are never split: reversal is
            grapheme-safe, so 🇵🇰 never becomes 🇰🇵.
          </p>
          <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-white/60 px-3 py-2 dark:bg-white/5">
            <span className="min-w-0">
              <span className="block text-[11px] font-bold tracking-wide uppercase opacity-70">Your mirror text</span>
              <span data-testid="mirror-output" className="block truncate text-base font-semibold">{mirrorText(base)}</span>
            </span>
            {copyBtn("mirror", mirrorText(base), "mirror text")}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Decoder */}
          <div className={card}>
            <h2 className="text-base font-bold text-text-main">Read it back — decoder</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Paste mirrored or reversed text and decode it. Round-trips this
              page&apos;s mirror output exactly (ꟻ decodes as F — f and F share
              the glyph).
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Decode mode">
              {DECODE_MODES.map((m) => (
                <button key={m.id} type="button" role="tab" aria-selected={mode === m.id}
                  data-testid={`mirror-decode-mode-${m.id}`} onClick={() => setMode(m.id)} className={chip(mode === m.id)}>
                  {m.label}
                </button>
              ))}
            </div>
            <label className="mt-3 block text-xs font-bold tracking-wide text-text-main uppercase">
              Mirrored text
              <textarea data-testid="mirror-decode-input" value={decodeInput}
                onChange={(e) => setDecodeInput(e.target.value.slice(0, 1000))} rows={2} className={textareaCls} />
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button type="button" data-testid="mirror-decode-use-mirror" className={chip(false)}
                onClick={() => { setMode("mirror"); setDecodeInput(mirrorText(base)); }}>
                Use my mirror text
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-bg-main px-3 py-2.5">
              <span className="min-w-0">
                <span className="block text-[11px] font-bold tracking-wide text-text-secondary uppercase">Decoded</span>
                <span data-testid="mirror-decode-output" className="block truncate text-base font-semibold text-text-main">
                  {decoded || "—"}
                </span>
              </span>
              <span className="flex shrink-0 gap-1.5">
                {copyBtn("decoded", decoded, "decoded text")}
                <button type="button" data-testid="mirror-decode-use-as-input" className={chip(false)}
                  onClick={() => decoded && onUseText(decoded)}>
                  Use as input
                </button>
              </span>
            </div>

            {/* Palindrome */}
            <h3 className="mt-5 text-sm font-bold text-text-main">Palindrome checker</h3>
            <label className="mt-2 block text-xs font-bold tracking-wide text-text-main uppercase">
              Phrase
              <input data-testid="mirror-palindrome-input" value={palText}
                onChange={(e) => setPalText(e.target.value.slice(0, 500))} className={textareaCls} />
            </label>
            <p data-testid="mirror-palindrome-result" className="mt-2 text-sm font-semibold text-text-main">
              {palindrome.isPalindrome ? "Yes ✓ — it reads the same backwards" : "No — not a palindrome"}
              <span className="block text-xs font-normal break-all text-text-secondary">
                Normalized: {palindrome.normalized || "—"} · Reversed: {palindrome.reversed || "—"}
              </span>
            </p>
          </div>

          {/* Virtual mirror + selected preview */}
          <div className={card}>
            <h2 className="flex items-center gap-2 text-base font-bold text-text-main">
              <FlipHorizontal2 className="h-5 w-5 text-brand-primary" />
              Virtual mirror — exact flip
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              The real letters flipped horizontally, like holding your phone to a
              mirror. Toggle it off to compare.
            </p>
            <button type="button" data-testid="mirror-virtual-toggle" aria-pressed={virtualMirror}
              onClick={() => setVirtualMirror((v) => !v)} className={cn(chip(virtualMirror), "mt-3")}>
              Virtual mirror {virtualMirror ? "On" : "Off"}
            </button>
            <div className="mt-3 overflow-hidden rounded-2xl bg-[#1f1220] px-4 py-6 text-center">
              <span
                data-testid="mirror-virtual-preview"
                className="inline-block max-w-full truncate text-2xl font-bold text-white"
                style={{ transform: virtualMirror ? "scaleX(-1)" : undefined }}
              >
                {base}
              </span>
              <span className="mt-2 block text-[11px] tracking-wide text-white/60 uppercase">
                {virtualMirror ? "Exact mirror image" : "Normal reading"}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-bg-main px-3 py-2.5">
              <span className="min-w-0">
                <span className="block text-[11px] font-bold tracking-wide text-text-secondary uppercase">Selected style</span>
                <span data-testid="mirror-selected-output" className="block truncate text-base font-semibold text-text-main">
                  {styledText}
                </span>
              </span>
              {copyBtn("selected", styledText, "selected style")}
            </div>
          </div>
        </div>

        {/* Reverse modes */}
        <div className={card}>
          <h2 className="text-base font-bold text-text-main">Reverse modes — characters, words, lines, sentences</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Type or paste multi-line text. Sentence-order reverse is the mode
            competitors do not have. Every mode is grapheme-safe.
          </p>
          <label className="mt-3 block text-xs font-bold tracking-wide text-text-main uppercase">
            Your text
            <textarea data-testid="mirror-modes-input" value={modesText}
              onChange={(e) => setModesText(e.target.value.slice(0, 1000))} rows={3} className={textareaCls} />
          </label>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {REVERSE_MODES.map((m) => {
              const out = reverseByMode(modesText, m.id);
              return (
                <div key={m.id} className="flex items-start justify-between gap-2 rounded-2xl bg-bg-main px-3 py-2.5">
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold tracking-wide text-text-secondary uppercase">
                      {m.label} · {m.hint}
                    </span>
                    <span data-testid={`mirror-mode-${m.id}`} className="block text-sm font-semibold break-words whitespace-pre-wrap text-text-main">
                      {out || "—"}
                    </span>
                  </span>
                  {copyBtn(`mode-${m.id}`, out, m.label)}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
