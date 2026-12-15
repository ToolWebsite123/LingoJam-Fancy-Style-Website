"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Dices,
  Download,
  Link2,
  Pause,
  Play,
  TriangleAlert,
} from "lucide-react";
import {
  decodeZalgoShare,
  encodeZalgoShare,
  unzalgo,
  zalgoCounts,
  zalgoText,
  ZALGO_MAX_ABOVE,
  ZALGO_MAX_BELOW,
  ZALGO_MAX_MID,
  ZALGO_PLATFORMS,
  ZALGO_PRESETS,
  type ZalgoPresetId,
} from "@/lib/zalgo/zalgo";
import { encodeGif, type GifFrame } from "@/lib/zalgo/gif";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface Props {
  inputText: string;
  selectedStyleId: string;
  onUseText: (text: string) => void;
}

const GIF_WIDTH = 720;
const GIF_HEIGHT = 360;
const GIF_FRAMES = 12;

function drawGlitchFrame(
  canvas: HTMLCanvasElement,
  baseText: string,
  above: number,
  mid: number,
  below: number,
  seed: string,
  frame: number,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const text = zalgoText(baseText, {
    above,
    mid,
    below,
    seed: `${seed}-${frame}`,
  });
  ctx.fillStyle = "#12060d";
  ctx.fillRect(0, 0, GIF_WIDTH, GIF_HEIGHT);
  let fontSize = 64;
  ctx.font = `700 ${fontSize}px Arial, sans-serif`;
  while (ctx.measureText(text).width > GIF_WIDTH - 60 && fontSize > 18) {
    fontSize -= 4;
    ctx.font = `700 ${fontSize}px Arial, sans-serif`;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const jitterX = ((frame * 37) % 13) - 6;
  const jitterY = ((frame * 53) % 9) - 4;
  // RGB split glitch layers
  ctx.fillStyle = "rgba(255,0,80,0.75)";
  ctx.fillText(text, GIF_WIDTH / 2 + jitterX - 4, GIF_HEIGHT / 2 + jitterY);
  ctx.fillStyle = "rgba(0,229,255,0.75)";
  ctx.fillText(text, GIF_WIDTH / 2 + jitterX + 4, GIF_HEIGHT / 2 + jitterY);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text, GIF_WIDTH / 2 + jitterX, GIF_HEIGHT / 2 + jitterY);
  // Scanlines + slice bars
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  for (let y = 0; y < GIF_HEIGHT; y += 4) ctx.fillRect(0, y, GIF_WIDTH, 1);
  ctx.fillStyle = "rgba(217,70,120,0.5)";
  ctx.fillRect(0, (frame * 61) % GIF_HEIGHT, GIF_WIDTH, 3);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const escapeXml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function sharedInitial() {
  if (typeof window === "undefined") return null;
  return decodeZalgoShare(window.location.hash);
}

export function ZalgoPanel({ inputText, selectedStyleId, onUseText }: Props) {
  const [above, setAbove] = useState(() => sharedInitial()?.above ?? 3);
  const [mid, setMid] = useState(() => sharedInitial()?.mid ?? 1);
  const [below, setBelow] = useState(() => sharedInitial()?.below ?? 3);
  const [seed, setSeed] = useState(() => sharedInitial()?.seed ?? "42");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);
  const [keepAccents, setKeepAccents] = useState(true);
  const [unzalgoInput, setUnzalgoInput] = useState(
    () => zalgoText("Glitch Text 123", { above: 4, mid: 1, below: 4, seed: 7 }),
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef(0);

  const base = inputText.trim() || "Glitch Text 123";

  // Restore shared text into the shared input once on mount
  // (sliders/seed lazy-init from the hash above).
  useEffect(() => {
    const shared = sharedInitial();
    if (shared?.text) onUseText(shared.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const custom = useMemo(
    () => zalgoText(base, { above, mid, below, seed }),
    [base, above, mid, below, seed],
  );
  const counts = useMemo(() => zalgoCounts(custom), [custom]);
  const selectedText = useMemo(() => {
    const style = getStyleById(selectedStyleId);
    return style ? style.transform(base) : custom;
  }, [base, selectedStyleId, custom]);
  const cleaned = useMemo(
    () => unzalgo(unzalgoInput, { keepAccents }),
    [unzalgoInput, keepAccents],
  );

  const activePreset: ZalgoPresetId =
    ZALGO_PRESETS.find(
      (p) => p.above === above && p.mid === mid && p.below === below,
    )?.id ?? "custom";

  // Animated glitch preview (paused for prefers-reduced-motion).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawGlitchFrame(canvas, base, above, mid, below, seed, frameRef.current);
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      frameRef.current = (frameRef.current + 1) % GIF_FRAMES;
      drawGlitchFrame(canvas, base, above, mid, below, seed, frameRef.current);
    }, 130);
    return () => window.clearInterval(timer);
  }, [base, above, mid, below, seed, playing]);

  const copy = useCallback(async (id: string, text: string) => {
    const result = await copyTextToClipboard(text);
    if (result.ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    }
  }, []);

  const copyShareLink = useCallback(async () => {
    const hash = encodeZalgoShare({ text: base, above, mid, below, seed });
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
    window.history.replaceState(null, "", hash);
    await copy("share", url);
  }, [base, above, mid, below, seed, copy]);

  const downloadGif = useCallback(() => {
    const canvas = document.createElement("canvas");
    canvas.width = GIF_WIDTH;
    canvas.height = GIF_HEIGHT;
    const frames: GifFrame[] = [];
    for (let frame = 0; frame < GIF_FRAMES; frame += 1) {
      drawGlitchFrame(canvas, base, above, mid, below, seed, frame);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      frames.push({
        rgba: ctx.getImageData(0, 0, GIF_WIDTH, GIF_HEIGHT).data,
        delayCs: 13,
      });
    }
    const gif = encodeGif(GIF_WIDTH, GIF_HEIGHT, frames);
    downloadBlob(
      new Blob([gif.buffer as ArrayBuffer], { type: "image/gif" }),
      "lingojam-zalgo-glitch.gif",
    );
  }, [base, above, mid, below, seed]);

  const downloadPng = useCallback(() => {
    const canvas = document.createElement("canvas");
    canvas.width = GIF_WIDTH;
    canvas.height = GIF_HEIGHT;
    drawGlitchFrame(canvas, base, above, mid, below, seed, 0);
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, "lingojam-zalgo-glitch.png");
    }, "image/png");
  }, [base, above, mid, below, seed]);

  const downloadSvg = useCallback(() => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${GIF_WIDTH}" height="${GIF_HEIGHT}" viewBox="0 0 ${GIF_WIDTH} ${GIF_HEIGHT}"><rect width="100%" height="100%" fill="#12060d"/><text x="50%" y="54%" text-anchor="middle" font-family="Arial, sans-serif" font-size="56" font-weight="700" fill="#ffffff">${escapeXml(custom)}</text></svg>`;
    downloadBlob(
      new Blob([svg], { type: "image/svg+xml" }),
      "lingojam-zalgo-glitch.svg",
    );
  }, [custom]);

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all",
      active
        ? "border-transparent bg-gradient-to-r from-[#800F3A] to-[#D94678] text-white shadow"
        : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
    );
  const card =
    "rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5";
  const copyBtn = (id: string, text: string, label: string) => (
    <button
      type="button"
      data-testid={`zalgo-copy-${id}`}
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

  const slider = (
    id: "above" | "mid" | "below",
    label: string,
    value: number,
    max: number,
    setter: (value: number) => void,
  ) => (
    <label className="block">
      <span className="flex items-center justify-between text-xs font-bold tracking-wide text-text-main uppercase">
        {label}
        <span data-testid={`zalgo-${id}-value`} className="text-sm text-brand-primary">
          {value}
        </span>
      </span>
      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        data-testid={`zalgo-slider-${id}`}
        aria-label={`${label} marks per letter`}
        onChange={(event) => setter(Number(event.target.value))}
        className="mt-1 w-full accent-[#800F3A]"
      />
    </label>
  );

  return (
    <section
      aria-label="Custom zalgo builder, unzalgo and animated glitch export"
      className="fancy-band-preview mt-2"
      data-testid="zalgo-panel"
    >
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div
          data-testid="zalgo-honest-note"
          className="rounded-3xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200 sm:p-5"
        >
          <h2 className="flex items-center gap-2 text-base font-bold">
            <TriangleAlert className="h-5 w-5 shrink-0" />
            Honest note — no zalgo is truly “safe”
          </h2>
          <p className="mt-1 text-sm leading-relaxed">
            Every mark is a real Unicode combining character, so apps count
            each one toward character limits, some strip them, and
            single-line fields clip the tall stacks. The{" "}
            <strong>Safe only</strong> toggle therefore shows the{" "}
            <strong>lightest 12 styles</strong>, not a guarantee. Digits get
            marks too; spaces, punctuation, emoji and Urdu stay untouched.
            Screen readers cannot read zalgo as words — never use it for
            important information.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Custom builder */}
          <div className={card}>
            <h2 className="text-base font-bold text-text-main">
              Custom zalgo builder
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Three direction sliders, named presets and a seed — the same
              text, sliders and seed always produce the exact same output.
            </p>
            <div
              className="mt-3 flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="Intensity preset"
            >
              {ZALGO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={activePreset === preset.id}
                  data-testid={`zalgo-preset-${preset.id}`}
                  onClick={() => {
                    setAbove(preset.above);
                    setMid(preset.mid ?? 0);
                    setBelow(preset.below);
                  }}
                  className={chip(activePreset === preset.id)}
                >
                  {preset.label}
                </button>
              ))}
              <span
                data-testid="zalgo-active-preset"
                className="inline-flex min-h-9 items-center px-1 text-xs font-semibold text-text-secondary capitalize"
              >
                {activePreset}
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {slider("above", "Marks above", above, ZALGO_MAX_ABOVE, setAbove)}
              {slider("mid", "Through the middle", mid, ZALGO_MAX_MID, setMid)}
              {slider("below", "Marks below", below, ZALGO_MAX_BELOW, setBelow)}
            </div>
            <div className="mt-4 flex flex-wrap items-end gap-2">
              <label className="block">
                <span className="text-xs font-bold tracking-wide text-text-main uppercase">
                  Seed
                </span>
                <input
                  type="text"
                  value={seed}
                  maxLength={64}
                  data-testid="zalgo-seed-input"
                  aria-label="Seed — same seed repeats the same output"
                  onChange={(event) => setSeed(event.target.value)}
                  className="mt-1 min-h-11 w-36 rounded-xl border border-border-subtle bg-bg-main px-3 text-base text-text-main outline-none focus:border-brand-primary/60"
                />
              </label>
              <button
                type="button"
                data-testid="zalgo-regenerate"
                onClick={() =>
                  setSeed(String(Math.floor(Math.random() * 1_000_000)))
                }
                className={chip(false)}
              >
                <Dices className="mr-1 h-3.5 w-3.5" />
                Regenerate
              </button>
              <button
                type="button"
                data-testid="zalgo-share-link"
                onClick={copyShareLink}
                className={chip(false)}
              >
                {copiedId === "share" ? (
                  <Check className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Link2 className="mr-1 h-3.5 w-3.5" />
                )}
                {copiedId === "share" ? "Link copied" : "Copy share link"}
              </button>
            </div>
            {/* Padded output so tall stacks stay contained, not clipped */}
            <div className="mt-4 overflow-hidden rounded-2xl bg-[#12060d] px-4 py-10">
              <p
                data-testid="zalgo-custom-output"
                className="text-center text-2xl leading-[2.2] font-bold break-words text-white"
              >
                {custom}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p data-testid="zalgo-custom-counts" className="text-xs text-text-secondary">
                {counts.visible} visible · {counts.codePoints} characters ·{" "}
                {counts.marks} marks · X weighted {counts.xWeighted}
              </p>
              {copyBtn("custom", custom, "custom zalgo")}
            </div>
            <ul className="mt-3 space-y-1" aria-label="Platform limit check">
              {ZALGO_PLATFORMS.map((platform) => {
                const value =
                  platform.measure === "xWeighted"
                    ? counts.xWeighted
                    : counts.codePoints;
                const fits = value <= platform.limit;
                return (
                  <li
                    key={platform.id}
                    data-testid={`zalgo-platform-${platform.id}`}
                    className="flex items-center justify-between rounded-xl bg-bg-main px-3 py-1.5 text-xs font-semibold"
                  >
                    <span className="text-text-secondary">{platform.label}</span>
                    <span className={fits ? "text-emerald-600" : "text-red-600"}>
                      {value} / {platform.limit} {fits ? "✓ fits" : "✗ too long"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Animated glitch + unzalgo */}
          <div className="space-y-6">
            <div className={card}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-text-main">
                  Animated glitch GIF
                </h2>
                <button
                  type="button"
                  data-testid="zalgo-gif-play-toggle"
                  aria-pressed={playing}
                  onClick={() => setPlaying((value) => !value)}
                  className={chip(playing)}
                >
                  {playing ? (
                    <Pause className="mr-1 h-3.5 w-3.5" />
                  ) : (
                    <Play className="mr-1 h-3.5 w-3.5" />
                  )}
                  {playing ? "Pause" : "Play"}
                </button>
              </div>
              <p className="mt-1 text-sm text-text-secondary">
                Live animated preview of your custom settings — export it as a
                looping GIF, or a still PNG/SVG.
              </p>
              <canvas
                ref={canvasRef}
                width={GIF_WIDTH}
                height={GIF_HEIGHT}
                data-testid="zalgo-gif-canvas"
                aria-label={`Animated glitch preview of ${base}`}
                className="mt-3 aspect-[2/1] w-full rounded-2xl bg-[#12060d]"
              />
              <div className="mt-3 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  data-testid="zalgo-download-gif"
                  onClick={downloadGif}
                  className={chip(true)}
                >
                  <Download className="mr-1 h-3.5 w-3.5" />
                  Download GIF
                </button>
                <button
                  type="button"
                  data-testid="zalgo-download-png"
                  onClick={downloadPng}
                  className={chip(false)}
                >
                  <Download className="mr-1 h-3.5 w-3.5" />
                  PNG
                </button>
                <button
                  type="button"
                  data-testid="zalgo-download-svg"
                  onClick={downloadSvg}
                  className={chip(false)}
                >
                  <Download className="mr-1 h-3.5 w-3.5" />
                  SVG
                </button>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-bg-main px-3 py-2.5">
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold tracking-wide text-text-secondary uppercase">
                    Selected style card
                  </span>
                  <span
                    data-testid="zalgo-selected-output"
                    className="block truncate py-1 text-base leading-[1.9] font-semibold text-text-main"
                  >
                    {selectedText}
                  </span>
                </span>
                {copyBtn("selected", selectedText, "selected style")}
              </div>
            </div>

            <div className={card}>
              <h2 className="text-base font-bold text-text-main">
                Unzalgo — remove glitch marks
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Paste zalgo text to clean it back to plain letters. Keep
                accents preserves café-style letters and still removes light
                1-mark zalgo.
              </p>
              <label className="mt-3 block text-xs font-bold tracking-wide text-text-main uppercase">
                Zalgo text
                <textarea
                  data-testid="zalgo-unzalgo-input"
                  value={unzalgoInput}
                  onChange={(event) =>
                    setUnzalgoInput(event.target.value.slice(0, 2000))
                  }
                  rows={2}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-base leading-[1.9] font-normal normal-case text-text-main outline-none focus:border-brand-primary/60"
                />
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  data-testid="zalgo-unzalgo-use-custom"
                  onClick={() => setUnzalgoInput(custom)}
                  className={chip(false)}
                >
                  Use my custom zalgo
                </button>
                <button
                  type="button"
                  data-testid="zalgo-unzalgo-keep-accents"
                  aria-pressed={keepAccents}
                  onClick={() => setKeepAccents((value) => !value)}
                  className={chip(keepAccents)}
                >
                  Keep accents {keepAccents ? "On" : "Off"}
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-bg-main px-3 py-2.5">
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold tracking-wide text-text-secondary uppercase">
                    Cleaned ·{" "}
                    <span data-testid="zalgo-unzalgo-removed">
                      {cleaned.removed} marks removed
                    </span>
                  </span>
                  <span
                    data-testid="zalgo-unzalgo-output"
                    className="block truncate text-base font-semibold text-text-main"
                  >
                    {cleaned.text || "—"}
                  </span>
                </span>
                <span className="flex shrink-0 gap-1.5">
                  {copyBtn("cleaned", cleaned.text, "cleaned text")}
                  <button
                    type="button"
                    data-testid="zalgo-unzalgo-use-as-input"
                    onClick={() => cleaned.text && onUseText(cleaned.text)}
                    className={chip(false)}
                  >
                    Use as input
                  </button>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
