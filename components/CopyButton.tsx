"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Copy } from "lucide-react";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel: string;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "subtle";
  size?: "sm" | "md";
  className?: string;
  onCopied?: (ok: boolean, errorMessage?: string) => void;
  testId?: string;
}

/**
 * PRD Section 4.4 — Accessible Copy Button with Clipboard API + fallback,
 * visual feedback, and screen-reader status announcement.
 */
export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  ariaLabel,
  disabled = false,
  variant = "primary",
  size = "sm",
  className,
  onCopied,
  testId,
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const [errorDetail, setErrorDetail] = useState<string>("");
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (disabled || text.length === 0) {
      return;
    }

    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    const result = await copyTextToClipboard(text);
    if (result.ok) {
      setStatus("copied");
      setErrorDetail("");
      onCopied?.(true);
      resetTimerRef.current = setTimeout(() => setStatus("idle"), 2000);
    } else {
      setStatus("error");
      setErrorDetail(
        result.errorMessage ?? "Unable to access clipboard automatically.",
      );
      onCopied?.(false, result.errorMessage);
      resetTimerRef.current = setTimeout(() => {
        setStatus("idle");
        setErrorDetail("");
      }, 4500);
    }
  }

  const variantClasses =
    status === "copied"
      ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
      : status === "error"
        ? "border-accent-pink/50 bg-accent-pink/15 text-pink-200"
        : variant === "primary"
          ? "border-brand-primary/60 bg-brand-primary-strong text-white hover:bg-brand-primary"
          : variant === "secondary"
            ? "border-border-strong bg-bg-secondary text-text-main hover:border-brand-primary/70 hover:bg-bg-card-hover"
            : "border-border-subtle bg-bg-card/80 text-text-secondary hover:border-border-strong hover:text-text-main";

  const sizeClasses =
    size === "md"
      ? "min-h-10 px-4 py-2 text-sm gap-2"
      : "min-h-9 px-3 py-1.5 text-xs gap-1.5";

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={handleCopy}
        disabled={disabled || text.length === 0}
        aria-label={ariaLabel}
        data-testid={testId}
        data-copy-state={status}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45",
          sizeClasses,
          variantClasses,
          className,
        )}
      >
        {status === "copied" ? (
          <>
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copiedLabel}</span>
          </>
        ) : status === "error" ? (
          <>
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Copy blocked</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </>
        )}
      </button>

      {/* Screen-reader live announcement for copy state changes */}
      <span className="sr-only" role="status" aria-live="polite">
        {status === "copied"
          ? `${copiedLabel} to clipboard.`
          : status === "error"
            ? errorDetail
            : ""}
      </span>
    </span>
  );
}
