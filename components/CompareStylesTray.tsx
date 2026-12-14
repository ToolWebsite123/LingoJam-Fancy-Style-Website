"use client";

import { Columns2, X } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { ShareStyleMenu } from "@/components/ShareStyleMenu";
import { getStyleCategoryLabel } from "@/lib/constants/categories";
import { applyQuickDecorator } from "@/lib/utils/share";
import type { TextStyle } from "@/types/style";

export const MAX_COMPARE_STYLES = 3;

interface CompareStylesTrayProps {
  styles: readonly TextStyle[];
  liveText: string;
  toolPath: string;
  decoratorId?: string;
  applyDecorator?: (styledText: string, decoratorId: string) => string;
  postProcessOutput?: (styledText: string) => string;
  fontSize: number;
  onRemove: (styleId: string) => void;
  onClearAll: () => void;
  onStyleCopied?: (styleItem: TextStyle) => void;
  onShareFeedback?: (message: string) => void;
}

/**
 * Side-by-Side Style Comparison Tray (up to 3 pinned styles).
 * Renders cleanly above the results grid only when 1+ styles are pinned.
 */
export function CompareStylesTray({
  styles,
  liveText,
  toolPath,
  decoratorId = "none",
  applyDecorator = applyQuickDecorator,
  postProcessOutput,
  fontSize,
  onRemove,
  onClearAll,
  onStyleCopied,
  onShareFeedback,
}: CompareStylesTrayProps) {
  if (styles.length === 0) {
    return null;
  }

  return (
    <div
      data-testid="compare-styles-tray"
      className="space-y-3 rounded-2xl border border-brand-primary/30 bg-[#FFF8FB] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Columns2
            className="h-4 w-4 text-brand-primary"
            aria-hidden="true"
          />
          <h3 className="font-heading text-xs font-bold tracking-wide text-text-main uppercase">
            Side-by-Side Compare
          </h3>
          <span className="rounded-full bg-bg-subtle px-2 py-0.5 text-[11px] font-bold text-brand-primary tabular-nums">
            {styles.length} / {MAX_COMPARE_STYLES}
          </span>
        </div>

        <button
          type="button"
          onClick={onClearAll}
          data-testid="compare-clear-all"
          className="cursor-pointer rounded-full border border-border-subtle bg-bg-card px-3 py-1 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/45 hover:text-brand-primary"
        >
          Clear compare
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {styles.map((styleItem) => {
          const output = applyDecorator(
            postProcessOutput
              ? postProcessOutput(styleItem.transform(liveText))
              : styleItem.transform(liveText),
            decoratorId,
          );
          return (
            <div
              key={styleItem.id}
              data-testid={`compare-item-${styleItem.id}`}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-bg-card p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-heading text-xs font-bold text-text-main">
                    {styleItem.name}
                  </p>
                  <span className="mt-0.5 inline-block rounded-full bg-bg-subtle/75 px-2 py-0.5 text-[10px] font-medium text-text-secondary">
                    {getStyleCategoryLabel(styleItem.category)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(styleItem.id)}
                  aria-label={`Remove ${styleItem.name} from compare`}
                  data-testid={`compare-remove-${styleItem.id}`}
                  className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-secondary hover:bg-bg-subtle hover:text-brand-primary"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex min-h-[4.25rem] items-center justify-center rounded-lg border border-border-subtle/70 bg-[#FFF8FB] px-3 py-2.5">
                <p
                  data-testid={`compare-output-${styleItem.id}`}
                  style={{ fontSize: `${fontSize}px` }}
                  className="font-unicode-preview line-clamp-3 w-full text-center leading-snug font-medium text-text-main"
                >
                  {output}
                </p>
              </div>

              <div className="flex items-center justify-between gap-1.5">
                <CopyButton
                  text={output}
                  label="Copy"
                  copiedLabel="Copied!"
                  ariaLabel={`Copy compared ${styleItem.name}`}
                  variant="primary"
                  size="sm"
                  fullWidth
                  onCopied={(ok) => {
                    if (ok) onStyleCopied?.(styleItem);
                  }}
                  testId={`compare-copy-${styleItem.id}`}
                  className="min-h-9 rounded-lg font-semibold"
                />
                <ShareStyleMenu
                  styleId={styleItem.id}
                  testIdPrefix="compare-"
                  styleName={styleItem.name}
                  styledOutput={output}
                  rawInput={liveText}
                  toolPath={toolPath}
                  decoratorId={decoratorId}
                  onShareFeedback={onShareFeedback}
                  buttonClassName="h-9 w-9"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

