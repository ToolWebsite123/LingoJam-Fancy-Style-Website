"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, AlertTriangle, HelpCircle, XCircle } from "lucide-react";
import {
  COMPATIBILITY_TARGETS,
  evaluateTextCompatibility,
} from "@/lib/compatibility/matrix";
import { cn } from "@/lib/utils/cn";
import type {
  CompatibilityStatus,
  CompatibilityTargetId,
} from "@/types/compatibility";

interface CompatibilityCheckerProps {
  defaultTarget?: CompatibilityTargetId;
  initialText?: string;
}

const STATUS_STYLES: Record<
  CompatibilityStatus,
  { badge: string; icon: typeof CheckCircle2 }
> = {
  supported: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
  },
  "partially-supported": {
    badge: "border-amber-200 bg-amber-50 text-amber-900",
    icon: AlertTriangle,
  },
  "not-verified": {
    badge: "border-slate-200 bg-slate-100 text-slate-800",
    icon: HelpCircle,
  },
  "potentially-unsupported": {
    badge: "border-rose-200 bg-rose-50 text-rose-800",
    icon: XCircle,
  },
};

/**
 * PRD Section 5.2 — Honest Unicode Compatibility Checker.
 * Uses data separated from the transformation engine (`lib/compatibility/matrix.ts`)
 * and never fabricates universal support claims.
 */
export function CompatibilityChecker({
  defaultTarget = "instagram",
  initialText = "𝗟𝗶𝗻𝗴𝗼𝗝𝗮𝗺 𝟮𝟬𝟮𝟲",
}: CompatibilityCheckerProps) {
  const [targetId, setTargetId] =
    useState<CompatibilityTargetId>(defaultTarget);
  const [sampleText, setSampleText] = useState<string>(initialText);

  const result = useMemo(
    () => evaluateTextCompatibility(sampleText, targetId),
    [sampleText, targetId],
  );

  const statusMeta = STATUS_STYLES[result.status];
  const StatusIcon = statusMeta.icon;

  return (
    <section
      aria-labelledby="compatibility-checker-heading"
      data-testid="compatibility-checker"
      className="results-list-surface min-w-0 space-y-5 rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-5 sm:p-6"
    >
      <div className="space-y-1">
        <h2
          id="compatibility-checker-heading"
          className="font-heading text-lg font-bold tracking-tight text-text-main sm:text-xl"
        >
          Unicode Compatibility Checker
        </h2>
        <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
          Paste any fancy Unicode string and pick a device or platform to check
          for astral-plane characters, combining marks, or game-font caveats.
        </p>
      </div>

      {/* 7 Required Platform / Device Targets */}
      <div
        role="group"
        aria-label="Select device or platform to check"
        className="flex flex-wrap gap-1.5"
      >
        {COMPATIBILITY_TARGETS.map((target) => {
          const isSelected = target.id === targetId;
          return (
            <button
              key={target.id}
              type="button"
              aria-pressed={isSelected}
              data-testid={`compat-target-${target.id}`}
              onClick={() => setTargetId(target.id)}
              className={cn(
                "inline-flex min-h-10 cursor-pointer items-center rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                isSelected
                  ? "bg-brand-primary text-white"
                  : "border border-border-subtle bg-[#FAFAF7] text-text-main hover:border-brand-primary/45 hover:bg-[#F3F1FF] hover:text-brand-primary",
              )}
            >
              {target.label}
            </button>
          );
        })}
      </div>

      <div>
        <label
          htmlFor="compatibility-checker-input"
          className="mb-1 block text-xs font-semibold text-text-secondary"
        >
          Styled text to inspect
        </label>
        <input
          id="compatibility-checker-input"
          type="text"
          value={sampleText}
          maxLength={300}
          onChange={(e) => setSampleText(e.target.value)}
          data-testid="compat-input"
          placeholder="Paste fancy Unicode text here..."
          className="font-unicode-preview min-h-11 w-full rounded-xl border border-border-subtle bg-[#FAFAF7] px-3.5 text-sm text-text-main focus:border-brand-primary focus:bg-white focus:outline-none"
        />
      </div>

      {/* Transparent Evaluation Output */}
      <div
        data-testid="compat-result"
        className="space-y-3 rounded-xl border border-border-subtle bg-[#FAFAF7] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            data-testid="compat-status-badge"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
              statusMeta.badge,
            )}
          >
            <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{result.statusLabel}</span>
          </span>

          <span className="text-xs font-medium tabular-nums text-text-secondary">
            {result.characterCount} chars · {result.utf16Length} UTF-16 units
          </span>
        </div>

        <p className="text-sm font-medium text-text-main">{result.summary}</p>

        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-text-secondary">
          {result.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

