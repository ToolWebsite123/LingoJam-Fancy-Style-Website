"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Columns2,
  Copy,
  Heart,
  ImageDown,
  MoreHorizontal,
} from "lucide-react";
import { ShareStyleMenu } from "@/components/ShareStyleMenu";
import {
  clampedOutputFontSize,
  useExpandableOutput,
} from "@/components/useExpandableOutput";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { countUnicodeCharacters } from "@/lib/unicode/limits";
import { xWeightedLength, X_POST_LIMIT } from "@/lib/x/x";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { downloadStylePng } from "@/lib/utils/pngExport";
import { cn } from "@/lib/utils/cn";
import { computeMenuPosition, announceMenuOpen, MENU_OPEN_EVENT } from "@/lib/utils/menuPosition";
import type { TextStyle } from "@/types/style";

interface CompactStyleCardProps {
  styleItem: TextStyle;
  output: string;
  rawInput: string;
  toolPath: string;
  decoratorId?: string;
  /** User Aa slider size; long output clamps below this (item 8) */
  fontSize?: number;
  isFavorite: boolean;
  isCompared?: boolean;
  deferRender?: boolean;
  /** Show visible grapheme count under the style name (cursive page) */
  showCharCount?: boolean;
  /** Show X weighted count /280 instead of visible chars (X page) */
  xWeightedCount?: boolean;
  /** Free Fire budget: show visible/UTF-16 count + Fits/Too long badge */
  ffBudget?: number;
 /** Badge label after Fits (default FF; empty for plain Fits 14) */
 ffBudgetLabel?: string;
  onToggleFavorite: (styleId: string) => void;
  onToggleCompare?: (styleId: string) => void;
  onStyleCopied?: (styleItem: TextStyle) => void;
  onShareFeedback?: (message: string) => void;
}

/**
 * Short, wide compact style strip (Fancy Text Generator page).
 * Single horizontal row, min 76px tall: style name (left, 120px), preview
 * (center, single-line ellipsis, hover/long-press for full, no background
 * box), small copy icon button (right).
 * Click anywhere copies; border flashes green. Favorite / Share / Compare /
 * Download PNG live in a hover "⋯" menu. Risky styles get a ⚠️ after the
 * name with a hover tooltip. Copy/conversion logic is unchanged.
 */
export const CompactStyleCard = memo(function CompactStyleCard({
  styleItem,
  output,
  rawInput,
  toolPath,
  decoratorId = "none",
  fontSize = 21,
  isFavorite,
  isCompared = false,
  deferRender = false,
  showCharCount = false,
  xWeightedCount = false,
  ffBudget,
 ffBudgetLabel = "FF",
  onToggleFavorite,
  onToggleCompare,
  onStyleCopied,
  onShareFeedback,
}: CompactStyleCardProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    maxHeight: number;
    flipped: boolean;
  } | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const menuPanelRef = useRef<HTMLDivElement | null>(null);

  /**
   * The menu is portaled to <body> with fixed positioning: cards use
   * content-visibility (paint containment), which clips any absolutely
   * positioned descendant to the 68px card. Flip up when space below is
   * tight and clamp inside the viewport.
   */
  const positionMenu = useCallback(() => {
    const button = menuButtonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const pos = computeMenuPosition(
      rect, 208, onToggleCompare ? 190 : 150,
      window.innerWidth, window.innerHeight,
    );
    setMenuPos({ ...pos, flipped: pos.placement === "above" });
  }, [onToggleCompare]);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => {
      if (!prev) { announceMenuOpen(`card-${styleItem.id}`); positionMenu(); }
      return !prev;
    });
  }, [positionMenu, styleItem.id]);
  const { expanded, outputHandlers, shouldSuppressClick } =
    useExpandableOutput();
  const compatibility = getStyleCompatibility(styleItem);
  const isRisky = compatibility.level === "risky";

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    };
    const onOtherOpen = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== `card-${styleItem.id}`) setMenuOpen(false);
    };
    window.addEventListener(MENU_OPEN_EVENT, onOtherOpen);
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        !(menuPanelRef.current && menuPanelRef.current.contains(target))
      ) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("scroll", positionMenu, true);
    window.addEventListener("resize", positionMenu);
    return () => {
      window.removeEventListener(MENU_OPEN_EVENT, onOtherOpen);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("scroll", positionMenu, true);
      window.removeEventListener("resize", positionMenu);
    };
  }, [menuOpen, positionMenu, styleItem.id]);

  async function triggerCopy() {
    if (!output) {
      return;
    }
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }
    const result = await copyTextToClipboard(output);
    if (result.ok) {
      setCopyState("copied");
      onStyleCopied?.(styleItem);
      resetTimerRef.current = setTimeout(() => setCopyState("idle"), 1600);
    } else {
      setCopyState("error");
      resetTimerRef.current = setTimeout(() => setCopyState("idle"), 3200);
    }
  }

  function handleCardClick() {
    if (shouldSuppressClick()) {
      return;
    }
    const selection =
      typeof window !== "undefined" ? window.getSelection()?.toString() : "";
    if (selection && selection.length > 0) {
      return;
    }
    void triggerCopy();
  }

  const menuItemClass = "menu-item";

  return (
    <article
      data-testid={`style-card-${styleItem.id}`}
      data-compact="true"
      data-copy-state={copyState}
      onClick={handleCardClick}
      className={cn(
        "group relative flex min-h-[76px] min-w-0 cursor-pointer items-center gap-2 rounded-xl border bg-white px-3 py-3 sm:gap-3 sm:px-4 transition-colors duration-150 hover:bg-[#fafafa] dark:bg-bg-card dark:hover:bg-bg-subtle/60",
        deferRender && "style-card-perf",
        copyState === "copied"
          ? "border-emerald-500"
          : "border-[#eee] hover:border-[#ddd] dark:border-border-subtle dark:hover:border-border-strong",
      )}
    >
      {/* Left: style name (+ ⚠️ only for may-show-boxes styles) */}
      <div className="flex w-[88px] shrink-0 flex-col justify-center gap-0.5 min-[420px]:w-[104px] sm:w-[120px]">
        <div className="flex items-center gap-1">
        <h3
          title={styleItem.name}
          className="line-clamp-2 text-xs leading-snug font-medium break-words text-[#6b7280] sm:line-clamp-1 sm:text-[13px] dark:text-text-secondary"
        >
          {styleItem.name}
        </h3>
        {isRisky ? (
          <span
            role="img"
            aria-label="May show boxes on some devices"
            title="May show □ boxes on some devices/games — test before saving."
            data-testid={`risky-warning-${styleItem.id}`}
            className="shrink-0 cursor-help text-[11px] leading-none"
            onClick={(event) => event.stopPropagation()}
          >
            ⚠️
          </span>
        ) : null}
        </div>
        {showCharCount ? (
          <span
            data-testid={`char-count-${styleItem.id}`}
            className="text-[11px] leading-none text-[#6b7280] tabular-nums dark:text-text-secondary"
          >
            {ffBudget
              ? `${countUnicodeCharacters(output)} vis · ${output.length} UTF-16`
              : xWeightedCount
                ? `${xWeightedLength(output)} / ${X_POST_LIMIT} weighted`
                : `${countUnicodeCharacters(output)} chars`}
          </span>
        ) : null}
        {ffBudget ? (
          <span
            data-testid={`ff-fits-${styleItem.id}`}
            className={cn(
              "text-[10px] leading-none font-bold",
              countUnicodeCharacters(output) <= ffBudget
                ? "text-emerald-600"
                : "text-[#DC2626]",
            )}
          >
            {countUnicodeCharacters(output) <= ffBudget
              ? ffBudgetLabel? `✓ Fits ${ffBudgetLabel} ${ffBudget}`: `✓ Fits ${ffBudget}`
              : "Too long"}
          </span>
        ) : null}
      </div>

      {/* Center: single-line ellipsis (clamped font); hover/long-press
          reveals the full output, title tooltip as fallback */}
      <p
        data-testid={`style-output-${styleItem.id}`}
        data-expanded={expanded ? "true" : "false"}
        title={output}
        {...outputHandlers}
        style={{
          fontSize: `${clampedOutputFontSize(output, fontSize)}px`,
        }}
        className="font-unicode-preview style-output-single min-w-0 flex-1 leading-snug font-medium text-text-main"
      >
        {output}
      </p>

      {/* Right: hover ⋯ menu + small copy icon button */}
      <div
        className="flex shrink-0 items-center gap-1"
        onClick={(event) => event.stopPropagation()}
      >
        <div ref={menuRef} className="relative inline-flex shrink-0">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={toggleMenu}
            aria-label={`More actions for ${styleItem.name}`}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            data-testid={`style-menu-button-${styleItem.id}`}
            className={cn(
              "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-opacity hover:bg-bg-subtle hover:text-brand-primary focus-visible:opacity-100",
              menuOpen
                ? "bg-bg-subtle text-brand-primary opacity-100"
                : "opacity-0 group-hover:opacity-100 max-sm:opacity-60",
            )}
          >
            <MoreHorizontal className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          {menuOpen && menuPos
            ? createPortal(
                <div
                  ref={menuPanelRef}
                  role="menu"
                  aria-label={`Actions for ${styleItem.name}`}
                  data-testid={`style-menu-${styleItem.id}`}
                  data-flipped={menuPos.flipped ? "true" : "false"}
                  style={{ top: menuPos.top, left: menuPos.left, maxHeight: menuPos.maxHeight }}
                  onClick={(event) => event.stopPropagation()}
                  className="menu-panel fixed z-[100] w-52"
                >
              <button
                type="button"
                role="menuitemcheckbox"
                onClick={() => {
                  onToggleFavorite(styleItem.id);
                  setMenuOpen(false);
                }}
                aria-checked={isFavorite}
                data-testid={`favorite-style-${styleItem.id}`}
                data-favorited={isFavorite ? "true" : "false"}
                className={menuItemClass}
              >
                <Heart
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 text-brand-primary",
                    isFavorite ? "fill-current" : "",
                  )}
                  aria-hidden="true"
                />
                <span>{isFavorite ? "Favorited ✓" : "Favorite"}</span>
              </button>

              <ShareStyleMenu
                styleId={styleItem.id}
                styleName={styleItem.name}
                styledOutput={output}
                rawInput={rawInput}
                toolPath={toolPath}
                decoratorId={decoratorId}
                onShareFeedback={onShareFeedback}
                triggerLabel="Share"
                placement={menuPos?.flipped ? "up" : "down"}
                buttonClassName={cn(menuItemClass, "h-auto w-full justify-start")}
              />

              {onToggleCompare ? (
                <button
                  type="button"
                  role="menuitemcheckbox"
                  onClick={() => {
                    onToggleCompare(styleItem.id);
                    setMenuOpen(false);
                  }}
                  aria-checked={isCompared}
                  data-testid={`compare-style-${styleItem.id}`}
                  data-compared={isCompared ? "true" : "false"}
                  className={menuItemClass}
                >
                  <Columns2
                    className="h-3.5 w-3.5 shrink-0 text-brand-primary"
                    aria-hidden="true"
                  />
                  <span>{isCompared ? "In compare ✓" : "Compare"}</span>
                </button>
              ) : null}

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  downloadStylePng(output, styleItem.name);
                  setMenuOpen(false);
                }}
                data-testid={`download-png-${styleItem.id}`}
                className={menuItemClass}
              >
                <ImageDown
                  className="h-3.5 w-3.5 shrink-0 text-brand-primary"
                  aria-hidden="true"
                />
                <span>Download PNG</span>
              </button>
                </div>,
                document.body,
              )
            : null}
        </div>

        <button
          type="button"
          onClick={() => void triggerCopy()}
          aria-label={
            copyState === "copied"
              ? `Copied ${styleItem.name}`
              : `Copy ${styleItem.name}`
          }
          title="Copy"
          data-testid={`copy-style-${styleItem.id}`}
          data-copy-state={copyState}
          className={cn(
            "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors",
            copyState === "copied"
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
              : "bg-[#f3f4f6] text-[#6b7280] hover:bg-[#e5e7eb] hover:text-text-main dark:bg-bg-subtle dark:text-text-secondary dark:hover:text-text-main",
          )}
        >
          {copyState === "copied" ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <span className="sr-only" role="status" aria-live="polite">
          {copyState === "copied"
            ? `${styleItem.name} copied to clipboard.`
            : copyState === "error"
              ? "Automatic copy is blocked in this browser. Select the text and press Ctrl+C."
              : ""}
        </span>
      </div>
    </article>
  );
});
