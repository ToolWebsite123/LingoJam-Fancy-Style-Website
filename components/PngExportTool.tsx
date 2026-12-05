"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { TEXT_STYLES } from "@/lib/unicode/registry";
import { cn } from "@/lib/utils/cn";

type BackgroundMode = "solid" | "gradient" | "transparent";
type TextAlignMode = "left" | "center" | "right";

const GRADIENT_PRESETS = [
  { id: "violet", label: "Violet Indigo", from: "#4338CA", to: "#6D4AFF" },
  { id: "midnight", label: "Midnight Ink", from: "#0F0F14", to: "#2E2563" },
  { id: "sunset", label: "Warm Sunset", from: "#7C3AED", to: "#EC4899" },
  { id: "emerald", label: "Teal Pulse", from: "#0F766E", to: "#2563EB" },
] as const;

const PNG_STYLE_IDS = [
  "bold-sans",
  "bold",
  "bold-script",
  "gothic",
  "bubble",
  "small-caps",
  "monospace",
  "plain",
] as const;

/**
 * PRD Section 9 — Client-Side HTML5 Canvas PNG Export Studio.
 * Supports text, font style, text color, solid/gradient/transparent background,
 * font size, alignment, padding, and instant PNG file download (zero server calls).
 */
export function PngExportTool() {
  const [rawText, setRawText] = useState<string>("LingoJam");
  const [styleId, setStyleId] = useState<string>("bold-sans");
  const [textColor, setTextColor] = useState<string>("#FFFFFF");
  const [bgMode, setBgMode] = useState<BackgroundMode>("gradient");
  const [bgColor, setBgColor] = useState<string>("#0F0F14");
  const [gradientId, setGradientId] = useState<string>("violet");
  const [fontSize, setFontSize] = useState<number>(56);
  const [align, setAlign] = useState<TextAlignMode>("center");
  const [padding, setPadding] = useState<number>(56);
  const [downloadedNotice, setDownloadedNotice] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);

  const renderedText = useMemo(() => {
    const clean = rawText.trim();
    if (!clean) return "";
    if (styleId === "plain") return clean;
    const found = TEXT_STYLES.find((s) => s.id === styleId);
    return found ? found.transform(clean) : clean;
  }, [rawText, styleId]);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = 960;
    const height = 360;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    ctx.clearRect(0, 0, width, height);

    if (bgMode === "solid") {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);
    } else if (bgMode === "gradient") {
      const preset =
        GRADIENT_PRESETS.find((g) => g.id === gradientId) ??
        GRADIENT_PRESETS[0];
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, preset.from);
      grad.addColorStop(1, preset.to);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.fillStyle = textColor;
    ctx.font = `600 ${fontSize}px "Cambria Math", "Segoe UI Symbol", "Segoe UI", sans-serif`;
    ctx.textBaseline = "middle";
    ctx.textAlign = align;

    const x =
      align === "left"
        ? padding
        : align === "right"
          ? width - padding
          : width / 2;
    const maxTextWidth = Math.max(120, width - padding * 2);

    ctx.fillText(renderedText || "LingoJam", x, height / 2, maxTextWidth);
  }, [
    renderedText,
    textColor,
    bgMode,
    bgColor,
    gradientId,
    fontSize,
    align,
    padding,
  ]);

  // Defer below-the-fold HTML5 canvas font rasterization until visible (eliminates initial hydration TBT)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || hasEnteredViewport) return;

    if (typeof IntersectionObserver === "undefined") {
      drawCanvas();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [hasEnteredViewport, drawCanvas]);

  useEffect(() => {
    if (!hasEnteredViewport) return;
    drawCanvas();
  }, [hasEnteredViewport, drawCanvas]);

  function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas || !renderedText) return;
    drawCanvas();
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = "lingojam-fancy-text.png";
    link.href = dataUrl;
    link.click();
    setDownloadedNotice(true);
    setTimeout(() => setDownloadedNotice(false), 2000);
  }

  return (
    <section
      aria-labelledby="png-export-heading"
      data-testid="png-export-tool"
      className="results-list-surface min-w-0 space-y-5 rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2
            id="png-export-heading"
            className="font-heading text-lg font-bold tracking-tight text-text-main sm:text-xl"
          >
            PNG Image Export
          </h2>
          <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
            Render styled text into a crisp PNG banner right in your browser
            with solid, gradient, or transparent backgrounds.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={!renderedText}
          data-testid="download-png-button"
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-primary-strong disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{downloadedNotice ? "Downloaded ✓" : "Download PNG"}</span>
        </button>
      </div>

      {/* Live Canvas Preview (checkerboard visible on transparent mode) */}
      <div
        className="overflow-hidden rounded-2xl border border-border-subtle"
        style={
          bgMode === "transparent"
            ? {
                backgroundImage:
                  "repeating-conic-gradient(#E8E6DF 0% 25%, #FFFFFF 0% 50%)",
                backgroundSize: "16px 16px",
              }
            : undefined
        }
      >
        <canvas
          ref={canvasRef}
          width={960}
          height={360}
          data-testid="png-export-canvas"
          aria-label="Live PNG export preview canvas"
          className="block h-auto w-full"
        />
      </div>

      {/* Controls Grid (2 comfortable columns even inside side-by-side Studio layout) */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="png-text-input"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Text
          </label>
          <input
            id="png-text-input"
            type="text"
            maxLength={80}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            data-testid="png-text-input"
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3 text-sm text-text-main"
          />
        </div>

        <div>
          <label
            htmlFor="png-style-select"
            className="mb-1 block text-xs font-semibold text-text-secondary"
          >
            Font style
          </label>
          <select
            id="png-style-select"
            value={styleId}
            onChange={(e) => setStyleId(e.target.value)}
            data-testid="png-style-select"
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3 text-sm text-text-main"
          >
            {PNG_STYLE_IDS.map((id) => {
              const found = TEXT_STYLES.find((s) => s.id === id);
              return (
                <option key={id} value={id}>
                  {id === "plain" ? "Plain" : found?.name}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <span className="mb-1 block text-xs font-semibold text-text-secondary">
            Background
          </span>
          <div className="inline-flex w-full rounded-xl bg-bg-subtle p-1">
            {(["gradient", "solid", "transparent"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setBgMode(mode);
                  if (mode === "transparent" && textColor === "#FFFFFF") {
                    setTextColor("#0F0F14");
                  }
                }}
                data-testid={`png-bg-${mode}`}
                className={cn(
                  "min-h-9 flex-1 cursor-pointer rounded-lg text-xs font-semibold capitalize transition-colors",
                  bgMode === mode
                    ? "bg-brand-primary text-white"
                    : "text-text-secondary hover:text-text-main",
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
            <span>Text color</span>
            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              data-testid="png-text-color"
              className="h-9 w-11 cursor-pointer rounded-lg border border-border-subtle bg-white p-0.5"
            />
          </label>

          {bgMode === "solid" ? (
            <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
              <span>BG</span>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                data-testid="png-bg-color"
                className="h-9 w-11 cursor-pointer rounded-lg border border-border-subtle bg-white p-0.5"
              />
            </label>
          ) : bgMode === "gradient" ? (
            <select
              aria-label="Gradient preset"
              value={gradientId}
              onChange={(e) => setGradientId(e.target.value)}
              className="min-h-10 flex-1 rounded-xl border border-border-subtle bg-[#FAFAF7] px-2.5 text-xs text-text-main"
            >
              {GRADIENT_PRESETS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="png-font-size"
            className="mb-1 flex justify-between text-xs font-semibold text-text-secondary"
          >
            <span>Font size</span>
            <span className="tabular-nums">{fontSize}px</span>
          </label>
          <input
            id="png-font-size"
            type="range"
            min={24}
            max={96}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            data-testid="png-font-size"
            className="w-full cursor-pointer accent-[#6D4AFF]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="png-padding"
              className="mb-1 flex justify-between text-xs font-semibold text-text-secondary"
            >
              <span>Padding</span>
              <span className="tabular-nums">{padding}px</span>
            </label>
            <input
              id="png-padding"
              type="range"
              min={24}
              max={120}
              value={padding}
              onChange={(e) => setPadding(Number(e.target.value))}
              className="w-full cursor-pointer accent-[#6D4AFF]"
            />
          </div>

          <div>
            <label
              htmlFor="png-align-select"
              className="mb-1 block text-xs font-semibold text-text-secondary"
            >
              Align
            </label>
            <select
              id="png-align-select"
              value={align}
              onChange={(e) => setAlign(e.target.value as TextAlignMode)}
              data-testid="png-align-select"
              className="min-h-9 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-2 text-xs text-text-main"
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}

