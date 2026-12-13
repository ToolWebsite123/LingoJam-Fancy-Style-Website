"use client";

import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { SYMBOL_PICKER_GROUPS } from "@/lib/unicode/utilities";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface SymbolsPickerPanelProps {
  onInsertSymbol: (symbol: string) => void;
  onFeedback?: (message: string) => void;
  onClose: () => void;
}

/**
 * Compact categorized Quick Symbols & Kaomoji Picker.
 * Supports 1-click Insert directly into live input OR 1-click Copy to clipboard.
 */
export function SymbolsPickerPanel({
  onInsertSymbol,
  onFeedback,
  onClose,
}: SymbolsPickerPanelProps) {
  const [activeGroupId, setActiveGroupId] = useState<string>(
    SYMBOL_PICKER_GROUPS[0]!.id,
  );
  const [actionMode, setActionMode] = useState<"insert" | "copy">("insert");

  const activeGroup =
    SYMBOL_PICKER_GROUPS.find((group) => group.id === activeGroupId) ??
    SYMBOL_PICKER_GROUPS[0]!;

  async function handleSymbolClick(symbol: string) {
    if (actionMode === "insert") {
      onInsertSymbol(symbol);
      onFeedback?.(`Inserted ${symbol}`);
    } else {
      const res = await copyTextToClipboard(symbol);
      onFeedback?.(res.ok ? `Copied ${symbol} ✓` : "Copy blocked");
    }
  }

  return (
    <div
      data-testid="symbols-picker-panel"
      className="space-y-3 rounded-2xl border border-border-subtle bg-bg-card p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles
            className="h-4 w-4 text-brand-primary"
            aria-hidden="true"
          />
          <h3 className="font-heading text-xs font-bold tracking-wide text-text-main uppercase">
            Quick Symbols &amp; Kaomoji
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Symbol click action"
            className="inline-flex rounded-full border border-border-subtle bg-bg-subtle/60 p-0.5 text-[11px] font-semibold"
          >
            <button
              type="button"
              onClick={() => setActionMode("insert")}
              aria-pressed={actionMode === "insert"}
              data-testid="symbols-mode-insert"
              className={cn(
                "cursor-pointer rounded-full px-2.5 py-1 transition-colors",
                actionMode === "insert"
                  ? "bg-[#800F3A] text-white"
                  : "text-text-secondary hover:text-brand-primary",
              )}
            >
              Insert
            </button>
            <button
              type="button"
              onClick={() => setActionMode("copy")}
              aria-pressed={actionMode === "copy"}
              data-testid="symbols-mode-copy"
              className={cn(
                "cursor-pointer rounded-full px-2.5 py-1 transition-colors",
                actionMode === "copy"
                  ? "bg-[#800F3A] text-white"
                  : "text-text-secondary hover:text-brand-primary",
              )}
            >
              Copy
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close symbols picker"
            data-testid="close-symbols-picker"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Symbol categories"
        className="tabs-scroll-hidden flex items-center gap-1.5 overflow-x-auto pb-0.5"
      >
        {SYMBOL_PICKER_GROUPS.map((group) => {
          const isSelected = group.id === activeGroup.id;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`symbol-group-${group.id}`}
              onClick={() => setActiveGroupId(group.id)}
              className={cn(
                "min-h-8 shrink-0 cursor-pointer rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors",
                isSelected
                  ? "border-brand-primary bg-bg-subtle font-semibold text-brand-primary"
                  : "border-border-subtle bg-[#FFF8FB] text-text-secondary hover:border-brand-primary/40 hover:text-brand-primary",
              )}
            >
              {group.label}
            </button>
          );
        })}
      </div>

      {/* Clickable Symbol Tiles */}
      <div className="flex flex-wrap gap-1.5">
        {activeGroup.items.map((symbol) => (
          <button
            key={symbol}
            type="button"
            onClick={() => void handleSymbolClick(symbol)}
            aria-label={`${actionMode === "insert" ? "Insert" : "Copy"} ${symbol}`}
            data-testid={`symbol-item-${symbol}`}
            className="font-unicode-preview inline-flex min-h-9 min-w-10 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-[#FFF8FB] px-2.5 text-sm text-text-main transition-colors hover:border-brand-primary/50 hover:bg-bg-subtle hover:text-brand-primary"
          >
            {symbol}
          </button>
        ))}
      </div>
    </div>
  );
}

