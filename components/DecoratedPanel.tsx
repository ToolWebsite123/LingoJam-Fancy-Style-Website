"use client";

import { useMemo, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import {
  BETWEEN_SEPARATORS,
  betweenLetters,
  buildDecorated,
  DECOR_FRAMES,
  DECOR_FRAME_CATEGORIES,
  DECOR_SYMBOLS,
  decorCounts,
  fitVerdicts,
} from "@/lib/decorated/decorated";
import { getStyleById } from "@/lib/unicode/registry";
import {
  toBoldFraktur,
  toBoldSans,
  toBoldScript,
  toBubble,
  toFullwidth,
  toScript,
  toSmallCaps,
} from "@/lib/unicode/transforms";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface Props {
  inputText: string;
  selectedStyleId: string;
}

const INNER_STYLES = [
  { id: "plain", label: "Plain (any script)", fn: (s: string) => s },
  { id: "script", label: "Script", fn: toScript },
  { id: "bold-script", label: "Bold Script", fn: toBoldScript },
  { id: "bold-sans", label: "Bold Sans", fn: toBoldSans },
  { id: "fraktur", label: "Gothic", fn: toBoldFraktur },
  { id: "small-caps", label: "Small Caps", fn: toSmallCaps },
  { id: "fullwidth", label: "Fullwidth", fn: toFullwidth },
  { id: "bubble", label: "Bubble", fn: toBubble },
] as const;

/**
 * Custom prefix + suffix builder — the audit gap nobody filled.
 * Frame library, symbol palette insert, between-letters separators,
 * char cost + name/bio fit verdicts, no double-wrap.
 */
export function DecoratedPanel({ inputText, selectedStyleId }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [prefix, setPrefix] = useState("꧁༺ ");
  const [suffix, setSuffix] = useState(" ༻꧂");
  const [innerId, setInnerId] = useState<string>("plain");
  const [sepId, setSepId] = useState<string>("none");
  const [target, setTarget] = useState<"prefix" | "suffix">("prefix");
  const [frameCategory, setFrameCategory] = useState<string>("All");

  const base = inputText.trim() || "Decorated Text";
  const inner = INNER_STYLES.find((s) => s.id === innerId) ?? INNER_STYLES[0];
  const sep = BETWEEN_SEPARATORS.find((s) => s.id === sepId)?.sep ?? "";
  const output = useMemo(
    () => buildDecorated(betweenLetters(inner.fn(base), sep), prefix, suffix),
    [base, inner, sep, prefix, suffix],
  );
  const counts = decorCounts(output, base);
  const fits = fitVerdicts(output);
  const selectedOutput = useMemo(() => {
    const style = getStyleById(selectedStyleId);
    return style ? style.transform(base) : output;
  }, [base, selectedStyleId, output]);
  const selectedCounts = decorCounts(selectedOutput, base);
  const frames = DECOR_FRAMES.filter(
    (f) => frameCategory === "All" || f.category === frameCategory,
  );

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
      data-testid={`decorated-copy-${id}`}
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
  const fieldCls =
    "mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-base font-normal normal-case text-text-main outline-none focus:border-brand-primary/60";

  return (
    <section aria-label="Custom decoration builder" className="mx-auto max-w-[1200px] space-y-4 px-4 py-8 sm:px-6">
      <div className={card} data-testid="decorated-builder">
        <h2 className="text-lg font-bold text-text-main">Custom Prefix + Suffix Builder</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Type any prefix and suffix — or tap a frame / symbol — and wrap your
          styled text. The same frame is never wrapped twice.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
            Prefix
            <input
              data-testid="decorated-prefix"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              onFocus={() => setTarget("prefix")}
              className={fieldCls}
              aria-label="Custom prefix"
            />
          </label>
          <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
            Inner style
            <select
              data-testid="decorated-inner-style"
              value={innerId}
              onChange={(e) => setInnerId(e.target.value)}
              className={fieldCls}
              aria-label="Inner letter style"
            >
              {INNER_STYLES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
            Suffix
            <input
              data-testid="decorated-suffix"
              value={suffix}
              onChange={(e) => setSuffix(e.target.value)}
              onFocus={() => setTarget("suffix")}
              className={fieldCls}
              aria-label="Custom suffix"
            />
          </label>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-bg-main px-4 py-3">
          <p data-testid="decorated-builder-output" className="min-w-0 flex-1 text-center text-lg break-words text-text-main">
            {output}
          </p>
          {copyBtn("builder", output, "custom decorated text")}
        </div>
        <p data-testid="decorated-builder-counts" className="mt-2 text-center text-xs text-text-secondary">
          {counts.graphemes} visible chars · {counts.utf16} UTF-16 units · frame cost +{counts.frameCost}
        </p>

        <div className="mt-4">
          <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
            Between letters:
          </span>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Between letters separator">
            {BETWEEN_SEPARATORS.map((s) => (
              <button
                key={s.id}
                type="button"
                data-testid={`decorated-sep-${s.id}`}
                aria-pressed={sepId === s.id}
                onClick={() => setSepId(s.id)}
                className={chip(sepId === s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
            Frame library ({DECOR_FRAMES.length}):
          </span>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Frame category">
            {["All", ...DECOR_FRAME_CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                data-testid={`decorated-frame-cat-${c.toLowerCase()}`}
                aria-pressed={frameCategory === c}
                onClick={() => setFrameCategory(c)}
                className={chip(frameCategory === c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {frames.map((f) => (
              <button
                key={f.id}
                type="button"
                data-testid={`decorated-frame-${f.id}`}
                aria-pressed={prefix === f.prefix && suffix === f.suffix}
                onClick={() => {
                  setPrefix(f.prefix);
                  setSuffix(f.suffix);
                }}
                className={chip(prefix === f.prefix && suffix === f.suffix)}
              >
                {f.prefix.trim() || "—"} {f.label} {f.suffix.trim()}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
            Symbol palette — inserts into {target}:
          </span>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Insert symbol target">
            {(["prefix", "suffix"] as const).map((t) => (
              <button
                key={t}
                type="button"
                data-testid={`decorated-target-${t}`}
                aria-pressed={target === t}
                onClick={() => setTarget(t)}
                className={chip(target === t)}
              >
                Into {t}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {DECOR_SYMBOLS.map((sym, i) => (
              <button
                key={`${sym}-${i}`}
                type="button"
                data-testid={`decorated-symbol-${i}`}
                aria-label={`Insert ${sym} into ${target}`}
                onClick={() =>
                  target === "prefix"
                    ? setPrefix((p) => p + sym)
                    : setSuffix((s) => sym + s)
                }
                className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-bg-card px-1.5 text-base text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
              >
                {sym}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" data-testid="decorated-clear-frame" onClick={() => { setPrefix(""); setSuffix(""); }} className={chip(false)}>
              Clear frame
            </button>
            <button
              type="button"
              data-testid="decorated-mirror-frame"
              onClick={() => setSuffix([...prefix].reverse().join(""))}
              className={chip(false)}
            >
              Mirror prefix to suffix
            </button>
          </div>
        </div>
      </div>

      <div className={card} data-testid="decorated-fit">
        <h2 className="text-lg font-bold text-text-main">Name &amp; Bio Fit</h2>
        <p className="mt-1 flex items-center gap-2 text-sm break-words text-text-secondary">
          <span data-testid="decorated-selected-output" className="min-w-0 flex-1">{selectedOutput}</span>
          {copyBtn("selected", selectedOutput, "selected decorated style")}
        </p>
        <p className="mt-1 text-xs text-text-secondary">
          Selected card style: {selectedCounts.graphemes} visible chars · frame cost +{selectedCounts.frameCost}.
          Budgets are visible-character counts; some games count UTF-16 units instead — unverified in-game.
        </p>
        <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {fits.map((f) => (
            <li
              key={f.id}
              data-testid={`decorated-fit-${f.id}`}
              className="flex items-center justify-between rounded-xl bg-bg-main px-3 py-2 text-sm"
            >
              <span className="text-text-secondary">{f.label} /{f.limit}</span>
              <span className={f.fits ? "font-semibold text-emerald-600" : "font-semibold text-red-600"}>
                {f.fits ? `✓ Fits (${f.count})` : `✗ Too long (${f.count})`}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex items-start gap-1.5 text-xs text-text-secondary">
          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
          Ornate frames (꧁ ꧂, emoji) may show as boxes in some games and older
          fonts. Plain inner text is safest for Urdu/Arabic names.
        </p>
      </div>
    </section>
  );
}
