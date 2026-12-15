"use client";

import { useCallback, useMemo, useState} from "react";
import { Check, Copy, TriangleAlert} from "lucide-react";
import {
KATAKANA_WORDS,
VAPOR_CASES,
VAPOR_FRAMES,
VAPOR_PLATFORMS,
platformVerdict,
vaporCounts,
vaporwaveText,
type VaporCase,
} from "@/lib/vaporwave/vaporwave";
import { getStyleById} from "@/lib/unicode/registry";
import { copyTextToClipboard} from "@/lib/utils/clipboard";
import { cn} from "@/lib/utils/cn";

interface Props {
inputText: string;
selectedStyleId: string;
}

/**
* Vaporwave builder panel (audit gaps): adjustable letter spacing
* that preserves word gaps, case control, katakana picker with
* meanings, ░▒▓ frames, and live username/bio fit verdicts —
* the combination nobody in the audit offered.
*/
export function VaporwavePanel({ inputText, selectedStyleId}: Props) {
const [spacing, setSpacing] = useState(1);
const [caseMode, setCaseMode] = useState<VaporCase>("original");
const [katakanaId, setKatakanaId] = useState<string>("neon");
const [katakanaOn, setKatakanaOn] = useState(true);
const [frameId, setFrameId] = useState<string>("shade");
const [copiedId, setCopiedId] = useState<string | null>(null);

const base = inputText.trim() || "Aesthetic Dream 123";
const katakana = KATAKANA_WORDS.find((w) => w.id === katakanaId)?? KATAKANA_WORDS[0]!;
const frame = VAPOR_FRAMES.find((f) => f.id === frameId)?? VAPOR_FRAMES[0]!;

const custom = useMemo(() => {
const body = vaporwaveText(base, { spacing, caseMode});
const withKatakana = katakanaOn ? body + "\u3000\u3010" + katakana.katakana + "\u3011" : body;
return `${frame.wrap[0]}${withKatakana}${frame.wrap[1]}`;
}, [base, spacing, caseMode, katakanaOn, katakana, frame]);

const selectedText = useMemo(() => {
const style = getStyleById(selectedStyleId);
return style? style.transform(base): custom;
}, [base, selectedStyleId, custom]);

const counts = useMemo(() => vaporCounts(custom), [custom]);

const copy = useCallback(async (id: string, text: string) => {
const result = await copyTextToClipboard(text);
if (result.ok) {
setCopiedId(id);
window.setTimeout(() => setCopiedId(null), 1600);
}
}, []);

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
data-testid={`vapor-copy-${id}`}
aria-label={`Copy ${label}`}
onClick={() => copy(id, text)}
className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
>
{copiedId === id? (
<Check className="h-3.5 w-3.5 text-emerald-600" />
): (
<Copy className="h-3.5 w-3.5" />
)}
{copiedId === id? "Copied": "Copy"}
</button>
);

return (
<section
aria-label="Vaporwave builder, katakana picker and platform fit"
className="mx-auto max-w-[1200px] space-y-4 px-4 pt-4 pb-10 sm:px-6"
>
<div className={card}>
<div className="flex flex-wrap items-start justify-between gap-3">
<div>
<h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-text-main">
Vaporwave Builder
</h2>
<p className="mt-1 text-sm text-text-secondary">
Letter spacing, case, katakana and frames — word gaps always
stay wider than letter gaps, so words never run together.
</p>
</div>
{copyBtn("custom", custom, "custom vaporwave text")}
</div>

<div
data-testid="vapor-custom-output"
className="mt-4 overflow-x-auto rounded-2xl bg-gradient-to-r from-[#2b1055] via-[#7597de] to-[#ff9a9e] px-4 py-6 text-center text-lg font-semibold break-words whitespace-pre-wrap text-white sm:text-xl"
>
{custom}
</div>

<div className="mt-4 grid gap-4 sm:grid-cols-2">
<label className="block">
<span className="flex items-center justify-between text-xs font-bold tracking-wide text-text-main uppercase">
Letter spacing
<span data-testid="vapor-spacing-value" className="text-sm text-brand-primary">
{spacing}
</span>
</span>
<input
type="range"
data-testid="vapor-spacing-slider"
min={0}
max={4}
step={1}
value={spacing}
onChange={(e) => setSpacing(Number(e.target.value))}
className="mt-2 w-full accent-[#800F3A]"
/>
<span className="mt-1 block text-[11px] text-text-secondary">
0 = compact fullwidth · 4 = ultra wide. Word gap grows with it.
</span>
</label>
<div>
<span className="text-xs font-bold tracking-wide text-text-main uppercase">
Case
</span>
<div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Case control">
{VAPOR_CASES.map((c) => (
<button
key={c.id}
type="button"
data-testid={`vapor-case-${c.id}`}
aria-pressed={caseMode === c.id}
onClick={() => setCaseMode(c.id)}
className={chip(caseMode === c.id)}
>
{c.label}
</button>
))}
</div>
</div>
</div>

<div className="mt-4">
<span className="text-xs font-bold tracking-wide text-text-main uppercase">
Katakana decoration (with meanings)
</span>
<div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Katakana word picker">
<button
type="button"
data-testid="vapor-katakana-none"
aria-pressed={!katakanaOn}
onClick={() => setKatakanaOn(false)}
className={chip(!katakanaOn)}
>
None
</button>
{KATAKANA_WORDS.map((word) => (
<button
key={word.id}
type="button"
data-testid={`vapor-katakana-${word.id}`}
aria-pressed={katakanaOn && katakanaId === word.id}
title={`${word.romaji} — ${word.meaning}`}
onClick={() => {
setKatakanaId(word.id);
setKatakanaOn(true);
}}
className={chip(katakanaOn && katakanaId === word.id)}
>
{word.katakana}
<span className="ml-1 opacity-75">{word.meaning}</span>
</button>
))}
</div>
<p data-testid="vapor-katakana-meaning" className="mt-1.5 text-[11px] text-text-secondary">
{katakanaOn
? `${katakana.katakana} (${katakana.romaji}) means “${katakana.meaning}” — real katakana, not lookalike gibberish.`
: "Katakana decoration is off."}
</p>
</div>

<div className="mt-4">
<span className="text-xs font-bold tracking-wide text-text-main uppercase">
Frame
</span>
<div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Frame picker">
{VAPOR_FRAMES.map((f) => (
<button
key={f.id}
type="button"
data-testid={`vapor-frame-${f.id}`}
aria-pressed={frameId === f.id}
onClick={() => setFrameId(f.id)}
className={chip(frameId === f.id)}
>
{f.label}
</button>
))}
</div>
</div>

<p
data-testid="vapor-counts"
className="mt-4 text-xs font-semibold text-text-secondary"
>
{counts.visible} visible · {counts.codePoints} code points ·{" "}
{counts.utf16} UTF-16 · {counts.xWeighted} X-weighted (fullwidth
counts double on X)
</p>
</div>

<div className={card}>
<div className="flex flex-wrap items-start justify-between gap-3">
<div>
<h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-text-main">
Username &amp; Bio Fit
</h2>
<p className="mt-1 text-sm text-text-secondary">
Live verdicts for the builder output above — nobody in the
audit checked this per platform.
</p>
</div>
{copyBtn("selected", selectedText, "selected style text")}
</div>
<p
data-testid="vapor-selected-output"
className="mt-3 overflow-x-auto rounded-2xl bg-bg-subtle px-4 py-3 text-center text-base font-semibold break-words whitespace-pre-wrap text-text-main"
>
{selectedText}
</p>
<ul className="mt-4 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
{VAPOR_PLATFORMS.map((platform) => {
const verdict = platformVerdict(counts, platform);
return (
<li
key={platform.id}
data-testid={`vapor-platform-${platform.id}`}
className={cn(
"flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold",
verdict.fits
? "border-emerald-200 bg-emerald-50 text-emerald-800"
: "border-rose-200 bg-rose-50 text-rose-800",
)}
>
<span>
{platform.label}
<span className="block text-[10px] font-medium opacity-75">
{platform.note}
</span>
</span>
<span className="shrink-0 tabular-nums">
{verdict.fits? "✓ Fits": "✗ Too long"} {verdict.used} /{" "}
{platform.limit}
</span>
</li>
);
})}
</ul>
<p
data-testid="vapor-honest-note"
className="mt-3 flex items-start gap-1.5 text-xs text-text-secondary"
>
<TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
Fullwidth letters are safe almost everywhere, but they are twice as
wide and count double on X. Username fields that only allow
A–Z, 0–9 and _ will reject vaporwave text — use it in display
names, bios and playlist titles.
</p>
</div>
</section>
);
}
