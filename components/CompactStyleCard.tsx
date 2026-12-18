"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bug, Check, Columns2, Heart, ImageDown } from "lucide-react";
import { ShareStyleMenu } from "@/components/ShareStyleMenu";
import { StyleCardCounts } from "@/components/StyleCardCounts";
import {
  clampedOutputFontSize,
  useExpandableOutput,
} from "@/components/useExpandableOutput";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { downloadStylePng } from "@/lib/utils/pngExport";
import { cn } from "@/lib/utils/cn";
import { computeMenuPosition, announceMenuOpen, MENU_OPEN_EVENT } from "@/lib/utils/menuPosition";
import type { TextStyle } from "@/types/style";

interface CompactStyleCardProps {
  styleItem: TextStyle;
  output: string;
  rawInput: string;
  /** Plain (unstyled) text for the Copy plain text menu option */
  plainText?: string;
  toolPath: string;
  decoratorId?: string;
  /** User Aa slider size; long output clamps below this (item 8) */
  fontSize?: number;
  isFavorite: boolean;
  isCompared?: boolean;
  /** Shared-link target style: highlighted after opening ?style=<id> */
  isHighlighted?: boolean;
  deferRender?: boolean;
  /** Show visible grapheme count under the style name (cursive page) */
  showCharCount?: boolean;
  /** Show X weighted count /280 instead of visible chars (X page) */
  xWeightedCount?: boolean;
  /** Free Fire budget: show visible/UTF-16 count + Fits/Too long badge */
  ffBudget?: number;
 /** Badge label after Fits (default FF; empty for plain Fits 14) */
 ffBudgetLabel?: string;
  appLimit?: number;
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
  plainText,
  toolPath,
  decoratorId = "none",
  fontSize = 21,
  isFavorite,
  isCompared = false,
  isHighlighted = false,
  deferRender = false,
  xWeightedCount = false,
  ffBudget,
 ffBudgetLabel = "FF",
  appLimit,
  onToggleFavorite,
  onToggleCompare,
  onStyleCopied,
  onShareFeedback,
}: CompactStyleCardProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const [reportState, setReportState] = useState<"idle" | "sending" | "reported">(
    "idle",
  );
  const [localToast, setLocalToast] = useState<string | null>(null);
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
      rect, 208, onToggleCompare ? 286 : 246,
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

  async function triggerCopyPlain() {
    const plain = plainText ?? rawInput;
    if (!plain) return;
    setMenuOpen(false);
    const result = await copyTextToClipboard(plain);
    if (result.ok) {
      setCopyState("copied");
      resetTimerRef.current = setTimeout(() => setCopyState("idle"), 1600);
      onShareFeedback?.("Plain text copied ✓");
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

  /**
   * Part B item 5 — "Looks broken on my device": reports the style id (the
   * server attaches the user agent) and confirms via the page toast, or a
   * local toast when the parent provides no feedback callback.
   */
  async function handleReportBroken() {
    if (reportState !== "idle") return;
    setMenuOpen(false);
    setReportState("sending");
    const showToast = (message: string) => {
      if (onShareFeedback) {
        onShareFeedback(message);
      } else {
        setLocalToast(message);
        window.setTimeout(() => setLocalToast(null), 2600);
      }
    };
    try {
      const response = await fetch("/api/report-style", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          styleId: styleItem.id,
          pageUrl: window.location.href,
          website: "",
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
      } | null;
      if (response.ok && payload?.ok) {
        setReportState("reported");
        showToast("Thanks — broken-style report received ✓");
      } else {
        setReportState("idle");
        showToast(
          response.status === 429
            ? "Too many reports — please wait a few minutes"
            : "Report could not be sent — please try again",
        );
      }
    } catch {
      setReportState("idle");
      showToast("Report could not be sent — please try again");
    }
  }

  const menuItemClass = "menu-item";

  return (
    <article
      data-testid={`style-card-${styleItem.id}`}
      data-style-id={styleItem.id}
      data-highlighted={isHighlighted ? "true" : undefined}
      data-compact="true"
      data-copy-state={copyState}
      onClick={handleCardClick}
      className={cn(
        "cc-card group",
        deferRender && "compact-card-perf",
        copyState === "copied" && "border-emerald-500",
        isHighlighted && "ring-2 ring-brand-primary ring-inset",
      )}
    >
      {/* Left: style name (+ ⚠️ only for may-show-boxes styles) */}
      <div className="cc-label">
        <div className="cc-name-row">
        <p
          title={styleItem.name}
          className="cc-name"
        >
          {styleItem.name}
        </p>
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
        <StyleCardCounts
          styleId={styleItem.id}
          output={output}
          appLimit={appLimit}
          ffBudget={ffBudget}
          ffBudgetLabel={ffBudgetLabel}
          xWeightedCount={xWeightedCount}
        />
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
        className="cc-output font-unicode-preview style-output-single"
      >
        {output}
      </p>

      {/* Right: always-visible favorite heart + hover ⋯ menu + copy icon */}
      <div className="cc-actions" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          onClick={() => onToggleFavorite(styleItem.id)}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Remove ${styleItem.name} from favorites`
              : `Add ${styleItem.name} to favorites`
          }
          title={isFavorite ? "Remove from favorites" : "Add to favorites"}
          data-testid={`favorite-heart-${styleItem.id}`}
          data-favorited={isFavorite ? "true" : "false"}
          className={cn(
            "cc-icon-btn cc-fav-btn",
            isFavorite && "cc-fav-btn-active",
          )}
        >
          <Heart
            className={cn("h-[18px] w-[18px]", isFavorite && "fill-current")}
            aria-hidden="true"
          />
        </button>
        <div ref={menuRef} className="relative inline-flex shrink-0">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={toggleMenu}
            aria-label={`More actions for ${styleItem.name}`}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            data-testid={`style-menu-button-${styleItem.id}`}
            data-open={menuOpen ? "true" : "false"}
            className="cc-icon-btn cc-menu-btn"
          >
            <svg className="cc-icon-lg" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <use href="#lj-icon-more" />
            </svg>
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

              <button
                type="button"
                role="menuitem"
                onClick={() => void triggerCopyPlain()}
                data-testid={`copy-plain-${styleItem.id}`}
                className={menuItemClass}
              >
                <span aria-hidden="true" className="text-[11px] font-bold text-brand-primary">Aa</span>
                <span>Copy plain text</span>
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

              <div aria-hidden="true" className="my-1 border-t border-border-subtle" />

              <button
                type="button"
                role="menuitem"
                onClick={() => void handleReportBroken()}
                disabled={reportState !== "idle"}
                data-testid={`report-style-${styleItem.id}`}
                data-report-state={reportState}
                className={menuItemClass}
              >
                <Bug
                  className="h-3.5 w-3.5 shrink-0 text-brand-primary"
                  aria-hidden="true"
                />
                <span>
                  {reportState === "reported"
                    ? "Reported ✓"
                    : reportState === "sending"
                      ? "Sending report…"
                      : "Looks broken on my device"}
                </span>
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
            "cc-icon-btn cc-copy-btn",
            copyState === "copied" &&
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
          )}
        >
          {copyState === "copied" ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <svg className="cc-icon" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <use href="#lj-icon-copy" />
            </svg>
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

      {localToast ? (
        <div
          role="status"
          data-testid="report-style-toast"
          data-floating-toast="true"
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#52001F] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-lg"
        >
          <span>{localToast}</span>
        </div>
      ) : null}
    </article>
  );
});
