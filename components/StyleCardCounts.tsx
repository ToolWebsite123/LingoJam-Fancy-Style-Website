"use client";

import { countUnicodeCharacters } from "@/lib/unicode/limits";
import { cn } from "@/lib/utils/cn";
import { xWeightedLength, X_POST_LIMIT } from "@/lib/x/x";

/**
 * Per-card counts for the STYLED result (never the plain input):
 * visible graphemes + UTF-16 units on every style card, plus a
 * Fits / Too long verdict when an app/game limit is selected.
 * App limits judge the UTF-16 count; the legacy game budget badge
 * (ffBudget) judges visible characters and is shown only when no
 * app limit supersedes it.
 */
export function StyleCardCounts({
  styleId,
  output,
  appLimit,
  ffBudget,
  ffBudgetLabel = "FF",
  xWeightedCount = false,
  className,
}: {
  styleId: string;
  output: string;
  appLimit?: number;
  ffBudget?: number;
  ffBudgetLabel?: string;
  xWeightedCount?: boolean;
  className?: string;
}) {
  const visible = countUnicodeCharacters(output);
  const utf16 = output.length;
  return (
    <span className={cn("flex flex-wrap items-center gap-x-1.5 gap-y-0.5", className)}>
      <span data-testid={`char-count-${styleId}`} className="cc-count">
        {visible} vis · {utf16} UTF-16
        {xWeightedCount
          ? ` · ${xWeightedLength(output)}/${X_POST_LIMIT} weighted`
          : ""}
      </span>
      {appLimit ? (
        <span
          data-testid={`app-fits-${styleId}`}
          data-fits={utf16 <= appLimit ? "true" : "false"}
          className={cn(
            "text-[10px] leading-none font-bold",
            utf16 <= appLimit ? "text-emerald-600" : "text-[#DC2626]",
          )}
        >
          {utf16}/{appLimit} · {utf16 <= appLimit ? "Fits" : "Too long"}
        </span>
      ) : ffBudget ? (
        <span
          data-testid={`ff-fits-${styleId}`}
          data-fits={visible <= ffBudget ? "true" : "false"}
          className={cn(
            "text-[10px] leading-none font-bold",
            visible <= ffBudget ? "text-emerald-600" : "text-[#DC2626]",
          )}
        >
          {visible <= ffBudget
            ? ffBudgetLabel
              ? `✓ Fits ${ffBudgetLabel} ${ffBudget}`
              : `✓ Fits ${ffBudget}`
            : "Too long"}
        </span>
      ) : null}
    </span>
  );
}
