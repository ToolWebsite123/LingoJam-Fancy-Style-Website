"use client";
import { useCallback, useMemo, useRef, useState } from "react";
import { BINARY_IMAGE_FONTS, CursiveImageFonts } from "@/components/CursiveImageFonts";
import {
  ASCII_CHART, BINARY_SEPARATORS, FORMAT_DEFS, byteBreakdown, decodeBinary,
  formatBytes, textToBytes, type BinarySeparatorId,
} from "@/lib/binary/binary";
import { BRAND_NAME } from "@/lib/site-config";

const btn = "min-h-10 cursor-pointer rounded-xl border border-border-subtle bg-white px-3 text-sm font-semibold text-text-main hover:border-brand-primary hover:text-brand-primary disabled:opacity-50";
const primary = "min-h-10 cursor-pointer rounded-xl bg-brand-primary px-4 text-sm font-bold text-white disabled:opacity-50";
const card = "rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4 sm:p-5";

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const PRESETS = ["Hello 123", "Hi!", "😀سلام", `${BRAND_NAME} 2026`] as const;

export function BinaryTool() {
  const [tab, setTab] = useState<"converter" | "image">("converter");
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("Hello 123");
  const [separator, setSeparator] = useState<BinarySeparatorId>("space");
  const [toast, setToast] = useState("");
  const [chartSearch, setChartSearch] = useState("");
  const [fileName, setFileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const decoded = useMemo(() => decodeBinary(input), [input]);
  const bytes = direction === "encode" ? textToBytes(input) : decoded.bytes;
  const plainText = direction === "encode" ? input : decoded.text;
  const errors = direction === "decode" ? decoded.errors : [];
  const formats = useMemo(
    () => formatBytes(bytes, plainText, separator),
    [bytes, plainText, separator],
  );
  const output = direction === "encode" ? formats.binary : decoded.text;
  const rows = useMemo(() => byteBreakdown(plainText), [plainText]);
  const valid = errors.length === 0;

  const copy = useCallback(async (text: string, label = "Copied ✓") => {
    try { await navigator.clipboard.writeText(text); setToast(label); }
    catch { setToast("Copy failed"); }
    setTimeout(() => setToast(""), 2000);
  }, []);

  const copyAll = () =>
    copy(
      FORMAT_DEFS.map((f) => `${f.name}: ${formats[f.id]}`).join("\n"),
      "All formats copied ✓",
    );

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    if (/\.bin$/i.test(file.name)) {
      const buf = new Uint8Array(await file.arrayBuffer());
      setInput([...buf].map((b) => b.toString(2).padStart(8, "0")).join(" "));
      setDirection("decode");
      setToast(`Loaded ${file.name} (${buf.length} bytes)`);
    } else {
      setInput(await file.text());
      setDirection("encode");
      setToast(`Loaded ${file.name}`);
    }
    setTimeout(() => setToast(""), 2500);
  };

  const downloadPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200; canvas.height = 630;
    const c = canvas.getContext("2d");
    if (!c) return;
    c.fillStyle = "#1f1220"; c.fillRect(0, 0, 1200, 630);
    c.fillStyle = "#ffffff"; c.font = "600 34px sans-serif"; c.textAlign = "center";
    c.fillText(plainText.slice(0, 50) || "Binary", 600, 110);
    c.fillStyle = "#4ADE80"; c.font = "700 36px monospace";
    const words = formats.binary.split(/\s+/).filter(Boolean);
    const lines: string[] = []; let line = "";
    for (const w of words) {
      if ((line + " " + w).length > 40) { lines.push(line); line = w; }
      else line = line ? line + " " + w : w;
    }
    if (line) lines.push(line);
    lines.slice(0, 7).forEach((l, i) => c.fillText(l, 600, 200 + i * 56));
    canvas.toBlob((b) => { if (b) download(b, "lingojam-binary.png"); }, "image/png");
  };

  const chart = ASCII_CHART.filter((e) => {
    const q = chartSearch.trim().toLowerCase();
    return !q || e.displayChar.toLowerCase().includes(q) || String(e.decimal) === q ||
      e.hex.toLowerCase() === q || e.binary.includes(q);
  });

  return (
    <div className="mx-auto max-w-[1000px] space-y-5 px-3 pt-5 pb-10 sm:px-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Binary tool tabs">
        {([["converter", "Converter"], ["image", "Image Fonts (PNG)"]] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id}
            data-testid={`binary-tab-${id}`} onClick={() => setTab(id)}
            className={tab === id ? primary : btn}>{label}</button>
        ))}
        {toast ? <span role="status" aria-live="polite" data-testid="binary-toast" className="self-center text-sm font-semibold text-brand-primary">{toast}</span> : null}
      </div>

      {tab === "image" ? (
        <CursiveImageFonts text={formats.binary.slice(0, 72) || "01001000 01101001"}
          filePrefix="lingojam-binary" ariaLabel="Binary image fonts"
          fallbackText="01001000 01101001" fonts={BINARY_IMAGE_FONTS} fontDir="binary"
          genericFamily="monospace" initialColor="#4ADE80" initialBackgroundId="dark" defaultSize={36}
          note="24 mono/tech image fonts showing your binary code — download PNG or SVG for posters, stickers and profile art." />
      ) : (
        <>
          <section className={card} aria-label="Binary converter">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-bg-subtle p-1">
                <button type="button" data-testid="converter-dir-encode"
                  onClick={() => setDirection("encode")}
                  className={direction === "encode" ? primary : btn}>Text → Binary</button>
                <button type="button" data-testid="converter-dir-decode"
                  onClick={() => setDirection("decode")}
                  className={direction === "decode" ? primary : btn}>Binary → Text</button>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">Separator
                  <select data-testid="binary-separator" value={separator}
                    onChange={(e) => setSeparator(e.target.value as BinarySeparatorId)}
                    className="min-h-10 rounded-xl border border-border-subtle bg-white px-2 text-sm text-text-main">
                    {BINARY_SEPARATORS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </label>
                {output ? (
                  <button type="button" className={btn} data-testid="binary-swap"
                    onClick={() => {
                      setInput(direction === "encode" ? formats.binary : decoded.text);
                      setDirection((d) => (d === "encode" ? "decode" : "encode"));
                    }}>Swap</button>
                ) : null}
              </div>
            </div>

            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="converter-input" className="text-xs font-semibold tracking-[0.06em] text-text-secondary uppercase">Input</label>
              <div className="flex flex-wrap gap-2">
                <input ref={fileRef} type="file" accept=".txt,.bin,text/plain" className="hidden"
                  data-testid="binary-upload-input"
                  onChange={(e) => void onFile(e.target.files?.[0])} />
                <button type="button" className={btn} data-testid="binary-upload"
                  onClick={() => fileRef.current?.click()}>Upload .txt / .bin</button>
                <button type="button" className={btn} data-testid="converter-clear-button"
                  onClick={() => { setInput(""); setFileName(""); }}>Clear</button>
              </div>
            </div>
            {fileName ? <p data-testid="binary-file-name" className="mb-2 text-xs text-text-secondary">File: {fileName} — read locally, never uploaded.</p> : null}
            <textarea id="converter-input" data-testid="converter-input" rows={3} value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={direction === "encode" ? "Type text — emoji and Urdu work too (UTF-8)" : "Paste binary, e.g. 01001000 01101001"}
              className="w-full resize-y rounded-xl border border-border-subtle bg-[#FAFAF7] p-3.5 font-mono text-base text-text-main focus:bg-white focus:outline-none" />

            <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Examples">
              <span className="self-center text-xs font-semibold text-text-secondary">Try:</span>
              {PRESETS.map((p) => (
                <button key={p} type="button" data-testid={`binary-preset-${p}`}
                  className="min-h-9 cursor-pointer rounded-full border border-border-subtle bg-white px-2 text-xs font-bold hover:border-brand-primary"
                  onClick={() => { setDirection("encode"); setInput(p); }}>{p}</button>
              ))}
            </div>

            {errors.length > 0 ? (
              <div role="alert" data-testid="binary-error"
                className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-900">
                {errors.map((e) => <p key={e}>{e}</p>)}
              </div>
            ) : null}

            <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-[0.06em] text-text-secondary uppercase">Output</span>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btn} data-testid="converter-copy-button"
                  disabled={!output || !valid} onClick={() => copy(output)}>Copy Output</button>
                <button type="button" className={btn} data-testid="binary-download-txt" disabled={!valid}
                  onClick={() => download(new Blob([
                    `${plainText}\n\n${FORMAT_DEFS.map((f) => `${f.name}: ${formats[f.id]}`).join("\n")}\n`,
                  ], { type: "text/plain" }), "lingojam-binary.txt")}>Download TXT</button>
                <button type="button" className={btn} data-testid="binary-download-bin" disabled={!valid}
                  onClick={() => download(new Blob([bytes as BlobPart], { type: "application/octet-stream" }), "lingojam-binary.bin")}>Download .bin</button>
                <button type="button" className={btn} data-testid="binary-download-png" disabled={!valid}
                  onClick={downloadPng}>Download PNG</button>
              </div>
            </div>
            <pre data-testid="converter-output"
              className="min-h-[5rem] overflow-x-auto rounded-xl bg-[#FAFAF7] p-3.5 font-mono text-base break-words whitespace-pre-wrap text-text-main">
              {valid && output ? output : errors.length ? "Fix the highlighted group above to see the decoded text." : "Your converted output will appear here…"}
            </pre>
            <p data-testid="binary-stats" className="mt-2 text-xs text-text-secondary">
              {[...plainText].length} characters · {bytes.length} UTF-8 bytes · {bytes.length * 8} bits
              {direction === "encode" ? " — emoji/Urdu use multiple bytes each, exactly as UTF-8 defines." : ""}
            </p>
          </section>

          <section className={card} aria-label="All formats">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold">All Formats</h2>
              <button type="button" className={btn} data-testid="binary-copy-all" disabled={!valid} onClick={copyAll}>
                Copy All Formats
              </button>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {FORMAT_DEFS.map((f) => (
                <li key={f.id} data-testid={`binary-format-${f.id}`}
                  className="flex min-w-0 items-start justify-between gap-2 overflow-hidden rounded-xl border border-border-subtle p-3">
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-text-secondary">
                      {f.name} <span className="font-normal">· {f.hint}</span>
                    </span>
                    <span className="block font-mono text-sm break-all">{valid ? formats[f.id] || "—" : "—"}</span>
                  </span>
                  <button type="button" className={btn} data-testid={`binary-copy-format-${f.id}`}
                    disabled={!valid || !formats[f.id]} onClick={() => copy(formats[f.id])}>Copy</button>
                </li>
              ))}
            </ul>
          </section>

          {rows.length > 0 && valid ? (
            <section className={card} aria-label="Byte breakdown">
              <h2 className="font-heading text-lg font-bold">Byte Breakdown</h2>
              <p className="mt-1 text-xs text-text-secondary">
                One row per character — multi-byte rows are how UTF-8 stores emoji and Urdu.
              </p>
              <div className="content-table-wrap mt-3 overflow-x-auto">
                <table data-testid="binary-breakdown" className="content-table w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-subtle text-xs text-text-secondary uppercase">
                      <th className="py-2 pr-3">Char</th><th className="py-2 pr-3">Code Point</th>
                      <th className="py-2 pr-3">UTF-8 Bytes</th><th className="py-2 pr-3">Binary</th>
                      <th className="py-2 pr-3">Hex</th><th className="py-2 pr-3">Octal</th><th className="py-2">Decimal</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {rows.slice(0, 200).map((r, i) => (
                      <tr key={i} className="border-b border-border-subtle/60">
                        <td data-label="Char" className="py-1.5 pr-3 font-sans font-bold">{r.displayChar}</td>
                        <td data-label="Code Point" className="py-1.5 pr-3">{r.codepoint}</td>
                        <td data-label="UTF-8 Bytes" className="py-1.5 pr-3">{r.bytes.length}</td>
                        <td data-label="Binary" className="py-1.5 pr-3">{r.binary}</td>
                        <td data-label="Hex" className="py-1.5 pr-3">{r.hex}</td>
                        <td data-label="Octal" className="py-1.5 pr-3">{r.octal}</td>
                        <td data-label="Decimal" className="py-1.5">{r.decimal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rows.length > 200 ? <p className="mt-2 text-xs text-text-secondary">Showing first 200 of {rows.length} characters.</p> : null}
            </section>
          ) : null}

          <section className={card} aria-label="ASCII chart">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold">ASCII Chart (32–126)</h2>
              <input data-testid="binary-chart-search" value={chartSearch}
                onChange={(e) => setChartSearch(e.target.value)}
                placeholder="Search char, decimal, hex…"
                className="min-h-10 rounded-xl border border-border-subtle px-3 text-sm" />
            </div>
            <p className="mb-3 text-xs text-text-secondary">Tap a tile to copy its binary. Decimal · hex · octal shown under each character.</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
              {chart.map((e) => (
                <button key={e.decimal} type="button" data-testid={`binary-chart-${e.decimal}`}
                  aria-label={`Copy binary for ${e.displayChar}`}
                  className="cursor-pointer rounded-xl border border-border-subtle p-2 text-center hover:border-brand-primary"
                  onClick={() => copy(e.binary, `${e.displayChar} binary copied ✓`)}>
                  <span className="block text-base font-extrabold">{e.displayChar}</span>
                  <span className="block font-mono text-[11px] text-text-secondary">{e.binary}</span>
                  <span className="block font-mono text-[11px] text-text-secondary">
                    {e.decimal} · {e.hex} · {e.octal}
                  </span>
                </button>
              ))}
            </div>
            {chart.length === 0 ? <p className="text-sm text-text-secondary">No matches.</p> : null}
          </section>
        </>
      )}
    </div>
  );
}
