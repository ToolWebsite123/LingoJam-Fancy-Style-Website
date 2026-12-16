"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy } from "lucide-react";
import {
  toBoldSans,
  toBoldScript,
  toBubble,
  toFraktur,
  toItalic,
  toScript,
} from "@/lib/unicode/transforms";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { publishCurrentText } from "@/lib/utils/currentText";
import { cn } from "@/lib/utils/cn";

const MINI_STYLES = [
  { id: "bold-sans", name: "Bold Sans", transform: toBoldSans },
  { id: "script", name: "Cursive Script", transform: toScript },
  { id: "bold-script", name: "Bold Cursive", transform: toBoldScript },
  { id: "gothic", name: "Gothic", transform: toFraktur },
  { id: "bubble", name: "Bubble", transform: toBubble },
  { id: "italic", name: "Italic", transform: toItalic },
] as const;

/**
 * Mini live generator in the home hero (Part A item 5): type a name, see
 * popular styles instantly, copy any of them, or jump to the full fancy
 * generator with the text prefilled via the existing ?text= share param.
 */
export function HomeHeroMiniGenerator() {
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (input.trim().length > 0) {
      publishCurrentText(input);
    }
  }, [input]);

  const displayText = input.trim() || "Your Name";
  const seeAllHref = input.trim()
    ? `/fancy-text-generator?text=${encodeURIComponent(input.trim())}`
    : "/fancy-text-generator";

  async function handleCopy(styleId: string, output: string) {
    const result = await copyTextToClipboard(output);
    if (!result.ok) return;
    setCopiedId(styleId);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopiedId(null), 1600);
  }

  return (
    <div
      data-testid="hero-mini-generator"
      className="w-full rounded-3xl lg:max-w-[520px] border border-[#F1DCE5] bg-white p-3.5 shadow-[0_16px_36px_-20px_rgba(128,15,58,0.35)] sm:p-4 dark:border-[#4a2b3a] dark:bg-[#21121a]"
    >
      <label htmlFor="hero-mini-input" className="sr-only">
        Type your name to preview fancy styles
      </label>
      <input
        id="hero-mini-input"
        type="text"
        data-testid="hero-mini-input"
        value={input}
        maxLength={60}
        autoComplete="off"
        placeholder="Type your name…"
        onChange={(event) => setInput(event.target.value)}
        className="min-h-11 w-full rounded-full border-2 border-[#DFC0CE] bg-white px-4 text-[15px] text-[#24121D] transition-colors outline-none placeholder:text-[#9a8791] focus:border-[#800F3A] dark:border-[#4a2b3a] dark:bg-[#2b1621] dark:text-[#f6e9ef] dark:placeholder:text-[#b99aa8] dark:focus:border-[#e8628f]"
      />

      <ul className="mt-2.5 grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2">
        {MINI_STYLES.map((style) => {
          const output = style.transform(displayText);
          const copied = copiedId === style.id;
          return (
            <li
              key={style.id}
              className="flex min-w-0 items-center gap-1 rounded-2xl bg-[#FFF8FB] py-1 pr-1 pl-3 dark:bg-[#2b1621]"
            >
              <span className="min-w-0 flex-1">
                <span
                  title={style.name}
                  className="block truncate text-[10px] font-semibold tracking-[0.04em] text-[#9a8791] uppercase dark:text-[#b99aa8]"
                >
                  {style.name}
                </span>
                <span
                  data-testid={`hero-mini-output-${style.id}`}
                  title={output}
                  className="font-unicode-preview block truncate text-[15px] leading-snug text-[#24121D] dark:text-[#f6e9ef]"
                >
                  {output}
                </span>
              </span>
              <button
                type="button"
                data-testid={`hero-mini-copy-${style.id}`}
                aria-label={`Copy ${style.name} style`}
                onClick={() => void handleCopy(style.id, output)}
                className={cn(
                  "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors",
                  copied
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                    : "text-[#800F3A] hover:bg-[#FCEAF1] dark:text-[#f294b4] dark:hover:bg-[#331a27]",
                )}
              >
                {copied ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <span className="sr-only" role="status" aria-live="polite">
        {copiedId ? "Style copied to clipboard." : ""}
      </span>

      <Link
        href={seeAllHref}
        data-testid="hero-mini-see-all"
        className="mt-2 inline-flex min-h-11 items-center gap-1.5 px-1 text-sm font-semibold text-[#800F3A] underline-offset-4 hover:underline dark:text-[#f294b4]"
      >
        <span>See all styles</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
