"use client";
import { useMemo, useState } from "react";
import { Check, Copy, RotateCcw, TriangleAlert } from "lucide-react";
import {
  decodeTransformed,
  flipText,
  mirrorText,
  backwardsText,
  type DecodeMode,
} from "@/lib/upsidedown/upsidedown";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface Props {
  inputText: string;
  selectedStyleId: string;
  onUseText: (text: string) => void;
}

const MODES: { id: DecodeMode; label: string }[] = [
  { id: "flip", label: "Flip back" },
  { id: "mirror", label: "Mirror back" },
  { id: "reverse", label: "Reverse back" },
];

export function UpsideDownPanel({ inputText, selectedStyleId, onUseText }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mode, setMode] = useState<DecodeMode>("flip");
  const [decodeInput, setDecodeInput] = useState("ƐᄅƖ plɹoM ollǝH");
  const [rotated, setRotated] = useState(true);

  const base = inputText.trim() || "Hello World 123";
  const styledText = useMemo(() => {
    const style = getStyleById(selectedStyleId);
    return style ? style.transform(base) : flipText(base, "safe");
  }, [base, selectedStyleId]);
  const decoded = useMemo(
    () => decodeTransformed(decodeInput, mode),
    [decodeInput, mode],
  );
  const safeFlip = flipText(base, "safe");
  const closestFlip = flipText(base, "closest");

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
      data-testid={`upside-copy-${id}`}
      aria-label={`Copy ${label}`}
      onClick={() => copy(id, text)}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
    >
      {copiedId === id ? (
        <Check className="h-3.5 w-3.5 text-emerald-600" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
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

  return (
    <section
      aria-label="Flip back decoder and live preview"
      className="fancy-band-preview mt-2"
      data-testid="upside-panel"
    >
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div
          data-testid="upside-honest-note"
          className="rounded-3xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200 sm:p-5"
        >
          <h2 className="flex items-center gap-2 text-base font-bold">
            <TriangleAlert className="h-5 w-5 shrink-0" />
            Safe vs Closest character sets — honest note
          </h2>
          <p className="mt-1 text-sm leading-relaxed">
            Unicode has no true upside-down alphabet, so every flip tool uses
            lookalike glyphs. <strong>Safe</strong> styles use widely-supported
            glyphs (l stays l, digits ƖᄅƐㄣϛ9ㄥ86). <strong>Closest</strong>{" "}
            styles look more exact (ꞁ ↊ ↋ ᵷ) but may show □ boxes on some
            phones — those cards carry a ⚠️. H I N O S X Z and l o s x z stay
            unchanged in the safe set because they already look flipped.
            Screen readers cannot read flipped text as normal words.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/60 px-3 py-2 dark:bg-white/5">
              <span className="min-w-0">
                <span className="block text-[11px] font-bold tracking-wide uppercase opacity-70">
                  Safe set
                </span>
                <span data-testid="upside-safe-flip" className="block truncate text-base font-semibold">
                  {safeFlip}
                </span>
              </span>
              {copyBtn("safe", safeFlip, "safe flip")}
            </div>
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/60 px-3 py-2 dark:bg-white/5">
              <span className="min-w-0">
                <span className="block text-[11px] font-bold tracking-wide uppercase opacity-70">
                  Closest set ⚠️
                </span>
                <span data-testid="upside-closest-flip" className="block truncate text-base font-semibold">
                  {closestFlip}
                </span>
              </span>
              {copyBtn("closest", closestFlip, "closest flip")}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Decoder */}
          <div className={card}>
            <h2 className="text-base font-bold text-text-main">
              Flip back to normal
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Paste upside-down, mirrored or backwards text and decode it.
              Round-trips this page&apos;s safe and closest output exactly —
              digits and punctuation included.
            </p>
            <div
              className="mt-3 flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="Decode mode"
            >
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === m.id}
                  data-testid={`upside-decode-mode-${m.id}`}
                  onClick={() => setMode(m.id)}
                  className={chip(mode === m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <label className="mt-3 block text-xs font-bold tracking-wide text-text-main uppercase">
              Flipped text
              <textarea
                data-testid="upside-decode-input"
                value={decodeInput}
                onChange={(e) => setDecodeInput(e.target.value.slice(0, 1000))}
                rows={2}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-base font-normal normal-case text-text-main outline-none focus:border-brand-primary/60"
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                data-testid="upside-decode-use-flipped"
                onClick={() => {
                  setMode("flip");
                  setDecodeInput(safeFlip);
                }}
                className={chip(false)}
              >
                Use my flipped text
              </button>
              <button
                type="button"
                data-testid="upside-decode-use-mirror"
                onClick={() => {
                  setMode("mirror");
                  setDecodeInput(mirrorText(base));
                }}
                className={chip(false)}
              >
                Use my mirror text
              </button>
              <button
                type="button"
                data-testid="upside-decode-use-backwards"
                onClick={() => {
                  setMode("reverse");
                  setDecodeInput(backwardsText(base));
                }}
                className={chip(false)}
              >
                Use my backwards text
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-bg-main px-3 py-2.5">
              <span className="min-w-0">
                <span className="block text-[11px] font-bold tracking-wide text-text-secondary uppercase">
                  Decoded
                </span>
                <span
                  data-testid="upside-decode-output"
                  className="block truncate text-base font-semibold text-text-main"
                >
                  {decoded || "—"}
                </span>
              </span>
              <span className="flex shrink-0 gap-1.5">
                {copyBtn("decoded", decoded, "decoded text")}
                <button
                  type="button"
                  data-testid="upside-decode-use-as-input"
                  onClick={() => decoded && onUseText(decoded)}
                  className={chip(false)}
                >
                  Use as input
                </button>
              </span>
            </div>
            <p className="mt-2 text-xs text-text-secondary">
              One documented ambiguity: ʞ decodes as lowercase k (Unicode has
              one glyph for flipped k and K).
            </p>
          </div>

          {/* Live preview */}
          <div className={card}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-text-main">
                Live preview
              </h2>
              <button
                type="button"
                data-testid="upside-preview-rotate"
                aria-pressed={rotated}
                onClick={() => setRotated((v) => !v)}
                className={chip(rotated)}
              >
                <RotateCcw className="mr-1 h-3.5 w-3.5" />
                Turn phone 180° {rotated ? "On" : "Off"}
              </button>
            </div>
            <p className="mt-1 text-sm text-text-secondary">
              Click any style card above and it previews here. Turn the
              preview 180° to check it reads correctly upside down.
            </p>
            <div className="mt-3 flex min-h-[140px] items-center justify-center overflow-hidden rounded-2xl bg-[#1f1220] px-4 py-6">
              <span
                data-testid="upside-preview-text"
                className="max-w-full truncate text-center text-2xl font-bold text-white"
                style={{
                  transform: rotated ? "rotate(180deg)" : undefined,
                  display: "inline-block",
                }}
              >
                {styledText}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-bg-main px-3 py-2.5">
              <span
                data-testid="upside-preview-plain"
                className="min-w-0 truncate text-sm font-semibold text-text-main"
              >
                {styledText}
              </span>
              {copyBtn("preview", styledText, "preview style")}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
