"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CursiveImageFonts, PIGLATIN_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { BRAND_NAME } from "@/lib/site-config";
import {
  ALPHABET_EXAMPLES, DIALECTS, EXAMPLES, PRACTICE_WORDS,
  breakdownPigLatin, decodePigLatin, encodePigLatin, encodeWord,
  type PigDialect,
} from "@/lib/piglatin/piglatin";

const btn = "min-h-10 cursor-pointer rounded-xl border border-border-subtle bg-white px-3 text-sm font-semibold text-text-main hover:border-brand-primary hover:text-brand-primary disabled:opacity-50";
const primary = "min-h-10 cursor-pointer rounded-xl bg-brand-primary px-4 text-sm font-bold text-white disabled:opacity-50";
const card = "rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4 sm:p-5";
const DEFAULT_TEXT = "Hello world, string theory! Apple QUICK brown fox";

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function PigLatinTool() {
  const [tab, setTab] = useState<"converter" | "image">("converter");
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  // Share link: restore #text=…&dialect=… on first render.
  const [input, setInput] = useState(() => {
    if (typeof window === "undefined") return DEFAULT_TEXT;
    return new URLSearchParams(window.location.hash.replace(/^#/, "")).get("text") ?? DEFAULT_TEXT;
  });
  const [dialect, setDialect] = useState<PigDialect>(() => {
    if (typeof window === "undefined") return "way";
    const d = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("dialect");
    return d === "yay" || d === "hay" || d === "ay" ? d : "way";
  });
  const [mode, setMode] = useState<"cluster" | "first-letter">("cluster");
  const [hyphens, setHyphens] = useState(false);
  const [rate, setRate] = useState(1);
  const [speaking, setSpeaking] = useState("");
  const [toast, setToast] = useState("");
  const [practiceWord, setPracticeWord] = useState("string");
  const [practiceAnswer, setPracticeAnswer] = useState("");
  const [practiceResult, setPracticeResult] = useState("");
  const [score, setScore] = useState({ right: 0, total: 0 });

  useEffect(() => () => { window.speechSynthesis?.cancel(); }, []);

  const opts = useMemo(() => ({ dialect, mode, hyphens }), [dialect, mode, hyphens]);
  const encoded = useMemo(() => encodePigLatin(input, opts), [input, opts]);
  const decoded = useMemo(() => decodePigLatin(input), [input]);
  const output = direction === "encode" ? encoded : decoded.output;
  const english = direction === "encode" ? input : decoded.output;
  const pigLatin = direction === "encode" ? encoded : input;
  const breakdown = useMemo(() => breakdownPigLatin(english, opts), [english, opts]);
  const ambiguous = decoded.words.filter((w) => w.ambiguous);

  const copy = useCallback(async (text: string, label = "Copied ✓") => {
    try { await navigator.clipboard.writeText(text); setToast(label); }
    catch { setToast("Copy failed"); }
    setTimeout(() => setToast(""), 2000);
  }, []);

  const speak = useCallback((text: string, which: string) => {
    if (!("speechSynthesis" in window)) { setToast("Speech not supported in this browser"); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate; u.lang = "en-US";
    u.onend = () => setSpeaking("");
    u.onerror = () => setSpeaking("");
    setSpeaking(which);
    window.speechSynthesis.speak(u);
  }, [rate]);

  const shareLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#text=${encodeURIComponent(input)}&dialect=${dialect}`;
    window.history.replaceState(null, "", url);
    await copy(url, "Share link copied ✓");
  };

  const downloadPng = () => {
    const canvas = document.createElement("canvas"); canvas.width = 1200; canvas.height = 630;
    const c = canvas.getContext("2d"); if (!c) return;
    c.fillStyle = "#FFF3F7"; c.fillRect(0, 0, 1200, 630);
    c.fillStyle = "#8A1538"; c.textAlign = "center";
    c.font = "700 34px sans-serif"; c.fillText(english.slice(0, 64), 600, 150);
    c.font = "800 52px sans-serif";
    const words = pigLatin.split(/\s+/); const lines: string[] = []; let line = "";
    for (const w of words) {
      if ((line + " " + w).length > 30) { lines.push(line); line = w; }
      else line = line ? line + " " + w : w;
    }
    if (line) lines.push(line);
    lines.slice(0, 5).forEach((l, i) => c.fillText(l, 600, 280 + i * 72));
    c.fillStyle = "#666"; c.font = "600 26px sans-serif";
    c.fillText(`Pig Latin Translator · ${BRAND_NAME}`, 600, 580);
    canvas.toBlob((b) => { if (b) download(b, "lingojam-pig-latin.png"); }, "image/png");
  };

  const newPractice = () => {
    const w = PRACTICE_WORDS[Math.floor(Math.random() * PRACTICE_WORDS.length)] ?? "string";
    setPracticeWord(w); setPracticeAnswer(""); setPracticeResult("");
  };
  const checkPractice = () => {
    const expected = encodeWord(practiceWord, opts).result.toLowerCase();
    const ok = practiceAnswer.trim().toLowerCase().replace(/-/g, "") === expected.replace(/-/g, "");
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }));
    setPracticeResult(ok ? `Correct ✓ ${practiceWord} → ${expected}` : `Not quite — ${practiceWord} → ${expected}`);
  };

  return (
    <div className="mx-auto max-w-[1000px] space-y-5 px-3 pt-5 pb-10 sm:px-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pig Latin tool tabs">
        {([["converter", "Translator"], ["image", "Image Fonts (PNG)"]] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} data-testid={`piglatin-tab-${id}`}
            onClick={() => setTab(id)} className={tab === id ? primary : btn}>{label}</button>
        ))}
        {toast ? <span role="status" aria-live="polite" data-testid="piglatin-toast" className="self-center text-sm font-semibold text-brand-primary">{toast}</span> : null}
      </div>

      {tab === "image" ? (
        <CursiveImageFonts text={pigLatin || "Ellohay orldway"} filePrefix="lingojam-pig-latin"
          ariaLabel="Pig Latin image fonts" fallbackText="Ellohay orldway"
          fonts={PIGLATIN_IMAGE_FONTS} fontDir="piglatin" genericFamily="sans-serif"
          initialColor="#8A1538" initialBackgroundId="cream"
          note="24 fun/display image fonts showing your Pig Latin — download PNG or SVG for posters, stickers and profile art." />
      ) : (
        <>
          <section className={card} aria-label="Pig Latin translator">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-bg-subtle p-1">
                <button type="button" data-testid="converter-dir-encode" onClick={() => setDirection("encode")}
                  className={direction === "encode" ? primary : btn}>English → Pig Latin</button>
                <button type="button" data-testid="converter-dir-decode" onClick={() => setDirection("decode")}
                  className={direction === "decode" ? primary : btn}>Pig Latin → English</button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">Dialect
                  <select data-testid="piglatin-dialect" value={dialect}
                    onChange={(e) => setDialect(e.target.value as PigDialect)}
                    className="min-h-10 rounded-xl border border-border-subtle bg-white px-2 text-sm text-text-main">
                    {DIALECTS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">Move
                  <select data-testid="piglatin-mode" value={mode}
                    onChange={(e) => setMode(e.target.value as "cluster" | "first-letter")}
                    className="min-h-10 rounded-xl border border-border-subtle bg-white px-2 text-sm text-text-main">
                    <option value="cluster">Whole cluster (string → ingstray)</option>
                    <option value="first-letter">First letter (string → tringsay)</option>
                  </select>
                </label>
                <label className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold">
                  <input type="checkbox" data-testid="piglatin-hyphens" checked={hyphens}
                    onChange={(e) => setHyphens(e.target.checked)} />Hyphens
                </label>
                {output ? (
                  <button type="button" className={btn} data-testid="piglatin-swap"
                    onClick={() => { setInput(output); setDirection((d) => d === "encode" ? "decode" : "encode"); }}>Swap</button>
                ) : null}
              </div>
            </div>

            <div className="mb-2 flex flex-wrap gap-1.5" aria-label="Examples">
              <span className="self-center text-xs font-semibold text-text-secondary">Try:</span>
              {EXAMPLES.map((ex) => (
                <button key={ex.label} type="button" data-testid={`piglatin-example-${ex.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className="min-h-9 cursor-pointer rounded-full border border-border-subtle bg-white px-2 text-xs font-bold hover:border-brand-primary"
                  onClick={() => { setDirection("encode"); setInput(ex.text); }}>{ex.label}</button>
              ))}
            </div>

            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="converter-input" className="text-xs font-semibold tracking-[0.06em] text-text-secondary uppercase">Input</label>
              <div className="flex gap-2">
                <button type="button" className={btn} data-testid="piglatin-listen-input"
                  onClick={() => speak(input, "input")}>{speaking === "input" ? "🔊 Speaking…" : "🔊 Listen"}</button>
                <button type="button" className={btn} data-testid="converter-clear-button" onClick={() => setInput("")}>Clear</button>
              </div>
            </div>
            <textarea id="converter-input" data-testid="converter-input" rows={3} value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={direction === "encode" ? "Type English (e.g. Hello world!)" : "Paste Pig Latin (e.g. Ellohay orldway!)"}
              className="w-full resize-y rounded-xl border border-border-subtle bg-[#FAFAF7] p-3.5 text-base text-text-main focus:bg-white focus:outline-none" />

            <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-[0.06em] text-text-secondary uppercase">Output</span>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btn} data-testid="piglatin-listen-output"
                  onClick={() => speak(output, "output")}>{speaking === "output" ? "🔊 Speaking…" : "🔊 Listen"}</button>
                <button type="button" className={btn} data-testid="converter-copy-button" onClick={() => copy(output)}>Copy Output</button>
                <button type="button" className={btn} data-testid="piglatin-download-txt"
                  onClick={() => download(new Blob([`${english}\n${pigLatin}\n`], { type: "text/plain" }), "lingojam-pig-latin.txt")}>Download TXT</button>
                <button type="button" className={btn} data-testid="piglatin-download-png" onClick={downloadPng}>Download PNG</button>
                <button type="button" className={btn} data-testid="piglatin-share" onClick={shareLink}>Copy Share Link</button>
              </div>
            </div>
            <pre data-testid="converter-output" className="min-h-[5rem] overflow-x-auto rounded-xl bg-[#FAFAF7] p-3.5 text-base break-words whitespace-pre-wrap text-text-main">
              {output || "Your converted output will appear here…"}
            </pre>
            <label className="mt-3 flex max-w-xs items-center gap-2 text-xs font-semibold text-text-secondary">
              Speech rate {rate.toFixed(1)}×
              <input type="range" min={0.5} max={1.5} step={0.1} value={rate} data-testid="piglatin-rate"
                onChange={(e) => setRate(Number(e.target.value))} className="flex-1" />
            </label>

            {direction === "decode" && ambiguous.length > 0 ? (
              <div data-testid="piglatin-ambiguity" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
                <p className="font-bold">Pig Latin decode is ambiguous — best guess shown above. Alternatives:</p>
                <ul className="mt-1 space-y-0.5">
                  {ambiguous.map((w, i) => (
                    <li key={i}><span className="font-mono">{w.word}</span> → <strong>{w.primary}</strong>
                      {" "}(also: {w.alternatives.join(", ")})</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {breakdown.length > 0 ? (
              <div data-testid="piglatin-breakdown" className="mt-4 flex flex-wrap gap-1.5" aria-label="Word by word breakdown">
                {breakdown.slice(0, 60).map((b, i) => (
                  <span key={i} className="rounded-lg bg-bg-subtle px-2 py-1 text-center">
                    <span className="block text-xs font-bold">{b.word} → {b.result}</span>
                    <span className="block text-[11px] text-text-secondary">
                      {b.rule === "vowel" ? `vowel +${dialect}` : b.rule === "unchanged" ? "unchanged" : `moved “${b.moved}” +ay`}
                    </span>
                  </span>
                ))}
              </div>
            ) : null}
          </section>

          <section className={card} aria-label="Pig Latin alphabet">
            <h2 className="font-heading text-lg font-bold">Pig Latin Alphabet A–Z</h2>
            <p className="mt-1 mb-3 text-xs text-text-secondary">Tap a tile to copy the example conversion.</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {Object.entries(ALPHABET_EXAMPLES).map(([letter, example]) => {
                const converted = encodeWord(example, opts).result;
                return (
                  <button key={letter} type="button" data-testid={`piglatin-alpha-${letter}`}
                    className="cursor-pointer rounded-xl border border-border-subtle p-2 text-center hover:border-brand-primary"
                    onClick={() => copy(converted)}>
                    <span className="block text-base font-extrabold">{letter}</span>
                    <span className="block text-xs text-text-secondary">{example} → {converted}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className={card} aria-label="Pig Latin practice quiz">
            <h2 className="font-heading text-lg font-bold">Practice Quiz</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Type the Pig Latin for <strong data-testid="piglatin-practice-word">{practiceWord}</strong>.
              Score: <span data-testid="piglatin-practice-score">{score.right}/{score.total}</span>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input data-testid="piglatin-practice-answer" value={practiceAnswer}
                onChange={(e) => setPracticeAnswer(e.target.value)}
                placeholder="Your Pig Latin" className="min-h-10 rounded-xl border border-border-subtle px-3 text-sm" />
              <button type="button" className={primary} data-testid="piglatin-practice-check" onClick={checkPractice}>Check</button>
              <button type="button" className={btn} data-testid="piglatin-practice-new" onClick={newPractice}>New word</button>
              <button type="button" className={btn} data-testid="piglatin-practice-listen"
                onClick={() => speak(encodeWord(practiceWord, opts).result, "practice")}>🔊 Hear answer</button>
              {practiceResult ? <span data-testid="piglatin-practice-result" className="text-sm font-semibold">{practiceResult}</span> : null}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
