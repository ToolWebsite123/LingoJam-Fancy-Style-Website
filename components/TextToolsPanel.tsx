"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Eraser,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  evaluatePlatformLimits,
  type TextCaseTransformMode,
} from "@/lib/unicode/utilities";
import { cn } from "@/lib/utils/cn";

interface TextToolsPanelProps {
  liveText: string;
  onTransformInput: (mode: TextCaseTransformMode) => void;
  onClose: () => void;
}

const CASE_ACTIONS: readonly {
  mode: TextCaseTransformMode;
  label: string;
  highlight?: boolean;
}[] = [
  { mode: "upper", label: "UPPERCASE" },
  { mode: "lower", label: "lowercase" },
  { mode: "title", label: "Title Case" },
  { mode: "alternating", label: "aLtErNaTiNg" },
  { mode: "trim", label: "Trim Spaces" },
  { mode: "clean-fancy", label: "Clean Fancy → Plain", highlight: true },
] as const;

/**
 * Compact Text Tools Panel combining:
 * - Quick Input Case & Space Cleanup helpers
 * - 1-click Fancy Unicode -> Normal Plain Text Cleaner
 * - Live Platform Character Limit badges (IG Bio 150, TikTok 80, X Name 50, Gaming ID 24)
 */
export function TextToolsPanel({
  liveText,
  onTransformInput,
  onClose,
}: TextToolsPanelProps) {
  const limits = evaluatePlatformLimits(liveText);

  return (
    <div
      data-testid="text-tools-panel"
      className="space-y-3.5 rounded-2xl border border-border-subtle bg-bg-card p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 text-brand-primary"
            aria-hidden="true"
          />
          <h3 className="font-heading text-xs font-bold tracking-wide text-text-main uppercase">
            Text Helpers, Unicode Cleaner &amp; Platform Limits
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close text tools"
          data-testid="close-text-tools"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Case & Fancy-to-Plain Cleaner Chips */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CASE_ACTIONS.map((action) => (
          <button
            key={action.mode}
            type="button"
            onClick={() => onTransformInput(action.mode)}
            data-testid={`text-tool-${action.mode}`}
            className={cn(
              "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors",
              action.highlight
                ? "border-brand-primary/35 bg-bg-subtle text-brand-primary hover:border-[#800F3A] hover:bg-[#800F3A] hover:text-white"
                : "border-border-subtle bg-[#FFF8FB] text-text-main hover:border-brand-primary/45 hover:bg-bg-subtle hover:text-brand-primary",
            )}
          >
            {action.highlight ? (
              <Eraser className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : null}
            <span>{action.label}</span>
          </button>
        ))}
      </div>

      {/* Live Platform Character Limit Badges */}
      <div
        data-testid="platform-limits-bar"
        className="flex flex-wrap items-center gap-2 border-t border-border-subtle/75 pt-3"
      >
        <span className="text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
          Fits Limits:
        </span>
        {limits.map((entry) => (
          <span
            key={entry.id}
            data-testid={`platform-limit-${entry.id}`}
            data-fits={entry.fits ? "true" : "false"}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums",
              entry.fits
                ? "bg-emerald-50 text-emerald-800"
                : "bg-rose-50 text-rose-800",
            )}
          >
            {entry.fits ? (
              <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>
              {entry.label}: {entry.count}/{entry.limit}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

