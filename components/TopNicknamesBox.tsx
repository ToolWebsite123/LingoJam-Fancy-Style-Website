"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Shuffle, Sparkles } from "lucide-react";
import {
  getTopNicknamesBatch,
  type GeneratedNickname,
} from "@/lib/unicode/nicknames";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface TopNicknamesBoxProps {
  previewText: string;
  onCopied: (message?: string) => void;
}

/**
 * "Top Nicknames for {Text}" showcase box.
 * Displays 5 decorated combinations of the user's live text, each clickable with
 * a Copy button, plus a "Generate another" button that shuffles 5 fresh combos.
 */
export function TopNicknamesBox({
  previewText,
  onCopied,
}: TopNicknamesBoxProps) {
  const [batchIndex, setBatchIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const nicknames: GeneratedNickname[] = useMemo(
    () => getTopNicknamesBatch(previewText, batchIndex),
    [previewText, batchIndex],
  );

  const headingName = useMemo(() => {
    const clean = previewText.replace(/\s+/g, " ").trim();
    if (clean.length <= 28) {
      return clean;
    }
    return `${clean.slice(0, 27)}…`;
  }, [previewText]);

  async function handleCopyNickname(item: GeneratedNickname) {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    const result = await copyTextToClipboard(item.output);
    if (result.ok) {
      setCopiedId(item.id);
      onCopied("Copied ✓");
      resetTimerRef.current = setTimeout(() => setCopiedId(null), 1600);
    }
  }

  return (
    <section
      aria-labelledby="top-nicknames-heading"
      data-testid="top-nicknames-box"
      className="results-list-surface rounded-2xl border border-[#E6E4EE] bg-white p-3.5 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3F1FF] text-brand-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <h2
            id="top-nicknames-heading"
            className="truncate font-heading text-sm font-bold tracking-tight text-text-main sm:text-[15px]"
          >
            Top Nicknames for {headingName}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setBatchIndex((prev) => prev + 1)}
          data-testid="shuffle-nicknames-button"
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-brand-primary/20 bg-[#F4F1FF] px-3.5 py-1.5 text-xs font-semibold text-[#4F37C8] transition-colors hover:border-brand-primary hover:bg-brand-primary hover:text-white"
        >
          <Shuffle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Generate another</span>
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {nicknames.map((item, index) => {
          const isCopied = copiedId === item.id;
          return (
            <div
              key={index}
              data-testid={`top-nickname-${index}`}
              data-nickname-id={item.id}
              data-copy-state={isCopied ? "copied" : "idle"}
              onClick={() => void handleCopyNickname(item)}
              className={cn(
                "group flex min-w-0 cursor-pointer items-center justify-between gap-1.5 rounded-xl border px-3 py-1.5 transition-all duration-150",
                isCopied
                  ? "border-brand-primary/55 bg-[#F3F1FF]"
                  : "border-[#E6E4EE] bg-[#F8F7FC] hover:border-brand-primary/45 hover:bg-[#F3F1FF]",
              )}
            >
              <span
                data-testid={`top-nickname-output-${index}`}
                title={item.output}
                className="font-unicode-preview min-w-0 flex-1 truncate text-sm font-medium text-text-main"
              >
                {item.output}
              </span>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  void handleCopyNickname(item);
                }}
                aria-label={`Copy ${item.label} nickname`}
                data-testid={`copy-nickname-${index}`}
                className={cn(
                  "-mr-1.5 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors",
                  isCopied
                    ? "text-brand-primary"
                    : "text-text-secondary/75 group-hover:text-brand-primary",
                )}
              >
                {isCopied ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
