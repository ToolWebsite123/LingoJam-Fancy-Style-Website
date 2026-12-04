"use client";

import { memo } from "react";
import { CopyButton } from "@/components/CopyButton";
import type { TextStyle } from "@/types/style";

interface StyleCardProps {
  styleItem: TextStyle;
  output: string;
  isPreviewMode: boolean;
}

/**
 * PRD Section 3.2 & 4.4 — Individual Style Output Card.
 *
 * Security: Output is always rendered as a React text node (never dangerouslySetInnerHTML).
 * Performance: content-visibility: auto avoids unnecessary off-screen paint work.
 * Phase discipline: NO favorite button in MVP (added in Phase 3).
 */
export const StyleCard = memo(function StyleCard({
  styleItem,
  output,
  isPreviewMode,
}: StyleCardProps) {
  return (
    <article
      data-testid={`style-card-${styleItem.id}`}
      style={{
        contentVisibility: "auto",
        containIntrinsicSize: "auto 140px",
      }}
      className="group flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-bg-card p-4 transition-colors hover:border-brand-primary/60 hover:bg-bg-card-hover/70"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-sm font-semibold text-text-main">
              {styleItem.name}
            </h3>
            <span className="rounded-md border border-border-subtle bg-bg-secondary px-2 py-0.5 text-[11px] font-medium text-text-secondary capitalize">
              {styleItem.category.replace("-", " ")}
            </span>
            {styleItem.supportsNonLatinDecoration ? (
              <span className="rounded-md border border-accent-blue/30 bg-accent-blue/10 px-2 py-0.5 text-[11px] font-medium text-sky-200">
                Preserves all scripts
              </span>
            ) : null}
          </div>
        </div>

        <CopyButton
          text={output}
          label="Copy"
          copiedLabel="Copied"
          ariaLabel={`Copy ${styleItem.name} styled text`}
          variant="primary"
          size="sm"
          testId={`copy-style-${styleItem.id}`}
        />
      </div>

      {/* Emphasized generated Unicode preview */}
      <div
        data-testid={`style-output-${styleItem.id}`}
        className="font-unicode-preview min-h-[2.75rem] rounded-xl border border-border-subtle/70 bg-bg-main/70 px-3.5 py-2.5 text-lg leading-relaxed text-text-main sm:text-xl"
      >
        {output}
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px] text-text-secondary">
        <p className="truncate" title={styleItem.compatibilityNotes}>
          {styleItem.compatibilityNotes}
        </p>
        {isPreviewMode ? (
          <span className="shrink-0 rounded bg-bg-secondary px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-text-secondary uppercase">
            Sample
          </span>
        ) : null}
      </div>
    </article>
  );
});
