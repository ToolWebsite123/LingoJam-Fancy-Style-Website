"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Copy } from "lucide-react";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

interface CopyButtonProps {
  text?: string;
  getText?: () => string;
  label?: string;
  copiedLabel?: string;
  ariaLabel: string;
  disabled?: boolean;
  variant?: "outline" | "ghost" | "link" | "primary";
  size?: "sm" | "md";
  fullWidth?: boolean;
  className?: string;
  wrapperClassName?: string;
  onCopied?: (ok: boolean, errorMessage?: string) => void;
  testId?: string;
}

/**
 * PRD v1.3 Section 3.2 & 4.4 — Neutral Copy Button.
 * Neutral outline/ghost/link styling at rest; single accent color only on hover,
 * focus, and "Copied ✓" feedback state. Includes screen-reader status announcement.
 */
export function CopyButton({
  text,
  getText,
  label = "Copy",
  copiedLabel = "Copied ✓",
  ariaLabel,
  disabled = false,
  variant = "outline",
  size = "sm",
  fullWidth = false,
  className,
  wrapperClassName,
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

  const isEmpty = !getText && (!text || text.length === 0);

  async function handleCopy() {
    if (disabled || isEmpty) {
      return;
    }

    const payload = getText ? getText() : (text ?? "");
    if (payload.length === 0) {
      return;
    }

    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    const result = await copyTextToClipboard(payload);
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
    variant === "link"
      ? status === "copied"
        ? "text-brand-primary underline underline-offset-4"
        : "text-text-secondary underline underline-offset-4 hover:text-brand-primary"
      : variant === "primary"
        ? status === "copied"
          ? "border-[#52001F] bg-[#52001F] text-white"
          : status === "error"
            ? "border-border-strong bg-bg-card text-text-main"
            : "border-[#800F3A] bg-[#800F3A] text-white shadow-[0_10px_20px_-10px_rgba(128,15,58,0.55)] hover:border-[#52001F] hover:bg-[#52001F]"
        : status === "copied"
          ? "border-brand-primary/40 bg-bg-subtle text-brand-primary"
          : status === "error"
            ? "border-border-strong bg-bg-card text-text-main"
            : variant === "outline"
              ? "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/60 hover:bg-bg-subtle hover:text-brand-primary"
              : "border-transparent bg-transparent text-text-secondary hover:bg-bg-subtle hover:text-text-main";

  const sizeClasses =
    variant === "link"
      ? "min-h-11 px-1 text-xs font-medium"
      : size === "md"
        ? "min-h-11 px-3.5 py-2 text-sm gap-2 rounded-xl border font-medium"
        : "min-h-11 px-3.5 py-1.5 text-xs gap-1.5 rounded-xl border font-medium";

  return (
    <span className={cn("inline-flex items-center", fullWidth && "w-full", wrapperClassName)}>
      <button
        type="button"
        onClick={handleCopy}
        disabled={disabled || isEmpty}
        aria-label={ariaLabel}
        data-testid={testId}
        data-copy-state={status}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-45",
          fullWidth && "w-full",
          sizeClasses,
          variantClasses,
          className,
        )}
      >
        {variant === "link" ? (
          <span>
            {status === "copied"
              ? copiedLabel
              : status === "error"
                ? "Copy blocked"
                : label}
          </span>
        ) : status === "copied" ? (
          <span>{copiedLabel}</span>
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
