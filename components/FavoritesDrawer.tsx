"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Check, Copy, Heart, X } from "lucide-react";
import { BRAND_NAME } from "@/lib/site-config";
import { getStyleById } from "@/lib/unicode/registry";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";
import {
  getCurrentTextSnapshot,
  getServerCurrentTextSnapshot,
  subscribeCurrentText,
} from "@/lib/utils/currentText";
import {
  getPreferencesSnapshot,
  getServerPreferencesSnapshot,
  saveFavoriteStyleIds,
  subscribePreferences,
} from "@/lib/utils/preferences";

interface FavoritesDrawerProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Header Favorites drawer (Part B item 1): saved styles with a live preview
 * of the current generator input (shared current-text store, falling back
 * to the last persisted/recent text), one-click copy, and remove. Reads and
 * writes the same preferences store as the card heart buttons, so the two
 * stay in sync; storage is try/catch-safe via preferences/storage helpers.
 * Dynamically imported by the Header so the style registry stays out of the
 * header bundle until the drawer is first opened.
 */
export function FavoritesDrawer({ open, onClose }: FavoritesDrawerProps) {
  const { favoriteIds, recentInputs } = useSyncExternalStore(
    subscribePreferences,
    getPreferencesSnapshot,
    getServerPreferencesSnapshot,
  );
  const currentText = useSyncExternalStore(
    subscribeCurrentText,
    getCurrentTextSnapshot,
    getServerCurrentTextSnapshot,
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyFailedId, setCopyFailedId] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const previewText =
    currentText.trim().length > 0
      ? currentText
      : (recentInputs[0] ?? BRAND_NAME);

  const favoriteStyles = useMemo(
    () =>
      favoriteIds.flatMap((id) => {
        const style = getStyleById(id);
        return style ? [style] : [];
      }),
    [favoriteIds],
  );

  useEffect(() => {
    if (!open) {
      return;
    }
    closeButtonRef.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(
    () => () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    },
    [],
  );

  const handleCopy = useCallback(async (styleId: string, output: string) => {
    const result = await copyTextToClipboard(output);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    if (result.ok) {
      setCopiedId(styleId);
      setCopyFailedId(null);
    } else {
      setCopyFailedId(styleId);
      setCopiedId(null);
    }
    copyTimerRef.current = setTimeout(() => {
      setCopiedId(null);
      setCopyFailedId(null);
    }, 1800);
  }, []);

  const handleRemove = useCallback((styleId: string) => {
    const current = getPreferencesSnapshot().favoriteIds;
    saveFavoriteStyleIds(current.filter((id) => id !== styleId));
  }, []);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70]">
      <button
        type="button"
        aria-label="Close favorites"
        data-testid="favorites-drawer-backdrop"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-pointer bg-[#24121D]/40 backdrop-blur-[2px]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Favorites"
        data-testid="favorites-drawer"
        className="absolute inset-y-0 right-0 flex w-[min(92vw,380px)] flex-col border-l border-border-subtle bg-bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-3.5">
          <p className="flex items-center gap-2 font-heading text-base font-bold text-text-main">
            <Heart
              className="h-4.5 w-4.5 fill-current text-brand-primary"
              aria-hidden="true"
            />
            <span>Favorites</span>
            <span
              data-testid="favorites-drawer-count"
              className="rounded-full bg-bg-subtle px-2 py-0.5 text-[11px] font-bold text-brand-primary tabular-nums"
            >
              {favoriteStyles.length}
            </span>
          </p>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close favorites"
            data-testid="favorites-drawer-close"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {favoriteStyles.length === 0 ? (
            <div
              data-testid="favorites-drawer-empty"
              className="flex flex-col items-center gap-2 px-4 py-12 text-center"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-subtle text-brand-primary">
                <Heart className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="font-heading text-sm font-bold text-text-main">
                No favorite styles yet
              </p>
              <p className="max-w-[260px] text-sm leading-relaxed text-text-secondary">
                Tap the heart icon on any style to save it here.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {favoriteStyles.map((style) => {
                const output = style.transform(previewText);
                const copied = copiedId === style.id;
                const failed = copyFailedId === style.id;
                return (
                  <li
                    key={style.id}
                    data-testid={`favorite-drawer-item-${style.id}`}
                    className="rounded-2xl border border-border-subtle bg-bg-card px-3.5 py-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 truncate text-xs font-bold text-text-secondary">
                        {style.name}
                      </p>
                      <span className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleCopy(style.id, output)}
                          aria-label={`Copy ${style.name}`}
                          data-testid={`favorite-drawer-copy-${style.id}`}
                          className={cn(
                            "inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-semibold transition-colors",
                            copied
                              ? "bg-bg-subtle text-brand-primary"
                              : "bg-[#800F3A] text-white hover:bg-[#52001F]",
                          )}
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{copied ? "Copied ✓" : "Copy"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(style.id)}
                          aria-label={`Remove ${style.name} from favorites`}
                          data-testid={`favorite-drawer-remove-${style.id}`}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-brand-primary transition-colors hover:bg-bg-subtle"
                        >
                          <Heart
                            className="h-4 w-4 fill-current"
                            aria-hidden="true"
                          />
                        </button>
                      </span>
                    </div>
                    <p
                      data-testid={`favorite-drawer-preview-${style.id}`}
                      title={output}
                      className="font-unicode-preview mt-1 truncate text-lg leading-snug font-medium text-text-main"
                    >
                      {output}
                    </p>
                    {failed ? (
                      <p
                        role="status"
                        className="mt-1 text-xs font-medium text-brand-primary"
                      >
                        Copy blocked in this browser
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
