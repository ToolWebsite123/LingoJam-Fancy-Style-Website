"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ExternalLink,
  Link2,
  MessageCircle,
  Send,
  Share2,
} from "lucide-react";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { BRAND_NAME } from "@/lib/site-config";
import { cn } from "@/lib/utils/cn";
import {
  buildShareStyleUrl,
  buildTelegramShareUrl,
  buildTwitterShareUrl,
  buildWhatsAppShareUrl,
} from "@/lib/utils/share";

interface ShareStyleMenuProps {
  styleId: string;
  styleName: string;
  styledOutput: string;
  rawInput: string;
  toolPath: string;
  decoratorId?: string;
  onShareFeedback?: (message: string) => void;
  buttonClassName?: string;
  /** Optional text label next to the share icon (menu-row trigger) */
  triggerLabel?: string;
  placement?: "down" | "up";
  testIdPrefix?: string;
}

/**
 * Lightweight, zero-bloat Share popover for any generated fancy Unicode style.
 * Supports WhatsApp, X (Twitter), Telegram, direct Shareable URL copy,
 * and native Web Share API where supported by the device.
 */
export function ShareStyleMenu({
  styleId,
  styleName,
  styledOutput,
  rawInput,
  toolPath,
  decoratorId = "none",
  onShareFeedback,
  buttonClassName,
  triggerLabel,
  placement = "down",
  testIdPrefix = "",
}: ShareStyleMenuProps) {
  const [open, setOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  function getShareUrl(): string {
    const origin =
      typeof window !== "undefined" ? window.location.origin : undefined;
    return buildShareStyleUrl({
      origin,
      toolPath,
      inputText: rawInput,
      styleId,
      decoratorId,
    });
  }

  async function handleCopyShareLink() {
    const url = getShareUrl();
    const res = await copyTextToClipboard(url);
    if (res.ok) {
      setLinkCopied(true);
      onShareFeedback?.("Share link copied ✓");
      setTimeout(() => {
        setLinkCopied(false);
        setOpen(false);
      }, 900);
    } else {
      onShareFeedback?.("Copy blocked — copy URL manually");
    }
  }

  async function handleNativeShare() {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
      return;
    }
    try {
      await navigator.share({
        title: `${styleName} — ${BRAND_NAME}`,
        text: styledOutput,
        url: getShareUrl(),
      });
      setOpen(false);
    } catch {
      // User dismissed native share sheet cleanly
    }
  }

  const canNativeShare =
    open &&
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function";

  const shareUrl = open ? getShareUrl() : "";

  return (
    <div
      ref={containerRef}
      className={cn("relative shrink-0", triggerLabel ? "block w-full" : "inline-flex")}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Share ${styleName}`}
        aria-expanded={open}
        aria-haspopup="menu"
        data-testid={`${testIdPrefix}share-style-${styleId}`}
        className={cn(
          "inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors",
          open
            ? "bg-bg-subtle text-brand-primary"
            : "text-text-secondary/65 hover:bg-bg-subtle hover:text-brand-primary",
          buttonClassName,
        )}
      >
        <Share2
          className={triggerLabel ? "h-3.5 w-3.5 shrink-0 text-brand-primary" : "h-4 w-4"}
          aria-hidden="true"
        />
        {triggerLabel ? <span>{triggerLabel}</span> : null}
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={`Share options for ${styleName}`}
          data-testid={`${testIdPrefix}share-menu-${styleId}`}
          className={cn(
            "absolute right-0 z-40 w-52 max-w-[calc(100vw-2rem)] rounded-2xl border border-border-strong bg-bg-card p-1.5 shadow-lg",
            placement === "up" ? "bottom-full mb-1.5" : "top-full mt-1.5",
          )}
        >
          <p className="px-2.5 py-1 text-[10.5px] font-bold tracking-[0.06em] text-text-secondary uppercase">
            Share Style
          </p>

          <a
            role="menuitem"
            href={buildWhatsAppShareUrl(styledOutput)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            data-testid={`${testIdPrefix}share-whatsapp-${styleId}`}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium text-text-main transition-colors hover:bg-bg-subtle hover:text-brand-primary"
          >
            <MessageCircle
              className="h-3.5 w-3.5 shrink-0 text-brand-primary"
              aria-hidden="true"
            />
            <span>WhatsApp</span>
          </a>

          <a
            role="menuitem"
            href={buildTwitterShareUrl(styledOutput)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            data-testid={`${testIdPrefix}share-twitter-${styleId}`}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium text-text-main transition-colors hover:bg-bg-subtle hover:text-brand-primary"
          >
            <ExternalLink
              className="h-3.5 w-3.5 shrink-0 text-brand-primary"
              aria-hidden="true"
            />
            <span>Share on X</span>
          </a>

          <a
            role="menuitem"
            href={buildTelegramShareUrl(styledOutput, shareUrl)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            data-testid={`${testIdPrefix}share-telegram-${styleId}`}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium text-text-main transition-colors hover:bg-bg-subtle hover:text-brand-primary"
          >
            <Send
              className="h-3.5 w-3.5 shrink-0 text-brand-primary"
              aria-hidden="true"
            />
            <span>Telegram</span>
          </a>

          <div
            aria-hidden="true"
            className="my-1 border-t border-border-subtle"
          />

          <button
            type="button"
            role="menuitem"
            onClick={() => void handleCopyShareLink()}
            data-testid={`${testIdPrefix}share-copy-link-${styleId}`}
            className="flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-semibold text-brand-primary transition-colors hover:bg-bg-subtle"
          >
            {linkCopied ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Copy Share Link</span>
              </>
            )}
          </button>

          {canNativeShare ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => void handleNativeShare()}
              className="flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-medium text-text-main transition-colors hover:bg-bg-subtle hover:text-brand-primary"
            >
              <Share2
                className="h-3.5 w-3.5 shrink-0 text-brand-primary"
                aria-hidden="true"
              />
              <span>More apps…</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
